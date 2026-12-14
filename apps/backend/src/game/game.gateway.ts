import {
  ConnectedSocket,
  MessageBody,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import type { DefaultEventsMap, Namespace, Socket } from "socket.io";
import { CustomLoggerService } from "../logger/custom-logger.service";
import {
  CreateRoomDto,
  JoinRoomDto,
  KickPlayerDto,
  PlayerProfileDto,
  ResumeHostDto,
  ResumePlayerDto,
  RoomPinDto,
  SetJoinClosedDto,
  SubmitAnswerDto,
} from "./dto/game.dto";
import { GAME_NAMESPACE } from "./game.constants";
import { GameError, type GameErrorCode } from "./game.errors";
import { GameService } from "./game.service";
import {
  type HostView,
  type PlayerView,
  toHostView,
  toPlayerView,
} from "./game.views";
import type { GameRoom } from "./game-room";
import { validatePayload } from "./validate-payload";

/** Every client request is answered through the socket.io acknowledgement. */
export type Ack<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: GameErrorCode; message: string } };

interface SocketSession {
  pin?: string;
  role?: "host" | "player";
  playerId?: string;
}

type GameSocket = Socket<
  DefaultEventsMap,
  DefaultEventsMap,
  DefaultEventsMap,
  SocketSession
>;

const hostChannel = (pin: string) => `host:${pin}`;
const roomChannel = (pin: string) => `room:${pin}`;

/**
 * Socket.io protocol for games. Clients send requests and get an `Ack`;
 * the server pushes `host:state` / `player:state` snapshots after every change,
 * plus `player:kicked` and `room:closed`.
 */
@WebSocketGateway({
  namespace: GAME_NAMESPACE,
  cors: { origin: true, credentials: true },
})
export class GameGateway implements OnGatewayInit, OnGatewayDisconnect {
  @WebSocketServer()
  private readonly server!: Namespace;

  /** Player id → id of the socket currently representing that player. */
  private readonly playerSockets = new Map<string, string>();

  constructor(
    private readonly gameService: GameService,
    private readonly logger: CustomLoggerService,
  ) {}

  afterInit(): void {
    this.gameService.events.on("updated", (room) => this.broadcast(room));
    this.gameService.events.on("closed", (pin) => this.closeRoom(pin));
  }

  handleDisconnect(client: GameSocket): void {
    const { pin, role, playerId } = client.data;
    if (role !== "player" || !pin || !playerId) return;
    // A reconnect may already have replaced this socket.
    if (this.playerSockets.get(playerId) !== client.id) return;

    this.playerSockets.delete(playerId);
    this.gameService.setPlayerConnected(pin, playerId, false);
  }

  @SubscribeMessage("room:check")
  checkRoom(@MessageBody() body: unknown) {
    return this.respond(async () => {
      const { pin } = await validatePayload(RoomPinDto, body);
      const room = this.gameService.getRoom(pin);
      return {
        pin: room.pin,
        title: room.title,
        className: room.className,
        phase: room.phase,
        isJoinClosed: room.isJoinClosed,
      };
    });
  }

  @SubscribeMessage("host:create")
  createRoom(
    @ConnectedSocket() client: GameSocket,
    @MessageBody() body: unknown,
  ) {
    return this.respond(async () => {
      const quiz = await validatePayload(CreateRoomDto, body);
      const room = this.gameService.createRoom(quiz);
      this.attachHost(client, room.pin);
      return {
        pin: room.pin,
        hostToken: room.hostToken,
        state: toHostView(room, Date.now()),
      };
    });
  }

  @SubscribeMessage("host:resume")
  resumeHost(
    @ConnectedSocket() client: GameSocket,
    @MessageBody() body: unknown,
  ) {
    return this.respond(async () => {
      const { pin, hostToken } = await validatePayload(ResumeHostDto, body);
      const room = this.gameService.authenticateHost(pin, hostToken);
      this.attachHost(client, pin);
      return { state: toHostView(room, Date.now()) };
    });
  }

  @SubscribeMessage("host:set-join-closed")
  setJoinClosed(
    @ConnectedSocket() client: GameSocket,
    @MessageBody() body: unknown,
  ) {
    return this.respond(async () => {
      const pin = this.requireHost(client);
      const { isClosed } = await validatePayload(SetJoinClosedDto, body);
      this.gameService.setJoinClosed(pin, isClosed);
    });
  }

  @SubscribeMessage("host:kick")
  kickPlayer(
    @ConnectedSocket() client: GameSocket,
    @MessageBody() body: unknown,
  ) {
    return this.respond(async () => {
      const pin = this.requireHost(client);
      const { playerId } = await validatePayload(KickPlayerDto, body);
      this.gameService.kickPlayer(pin, playerId);
      this.detachPlayer(pin, playerId);
    });
  }

  @SubscribeMessage("host:start")
  startGame(@ConnectedSocket() client: GameSocket) {
    return this.respond(() =>
      this.gameService.startGame(this.requireHost(client)),
    );
  }

  @SubscribeMessage("host:skip")
  skipQuestion(@ConnectedSocket() client: GameSocket) {
    return this.respond(() =>
      this.gameService.closeQuestion(this.requireHost(client)),
    );
  }

  @SubscribeMessage("host:next")
  nextQuestion(@ConnectedSocket() client: GameSocket) {
    return this.respond(() =>
      this.gameService.nextQuestion(this.requireHost(client)),
    );
  }

  @SubscribeMessage("host:end")
  endGame(@ConnectedSocket() client: GameSocket) {
    return this.respond(() =>
      this.gameService.endGame(this.requireHost(client)),
    );
  }

  @SubscribeMessage("player:join")
  joinRoom(
    @ConnectedSocket() client: GameSocket,
    @MessageBody() body: unknown,
  ) {
    return this.respond(async () => {
      const { pin, ...profile } = await validatePayload(JoinRoomDto, body);
      // The join broadcast runs before the socket is registered, so the ack
      // carries the new player's first snapshot.
      const player = this.gameService.joinRoom(pin, profile);
      this.attachPlayer(client, pin, player.id);
      const room = this.gameService.getRoom(pin);
      return {
        playerId: player.id,
        playerToken: player.token,
        state: toPlayerView(room, player, Date.now()),
      };
    });
  }

  @SubscribeMessage("player:resume")
  resumePlayer(
    @ConnectedSocket() client: GameSocket,
    @MessageBody() body: unknown,
  ) {
    return this.respond(async () => {
      const { pin, playerId, playerToken } = await validatePayload(
        ResumePlayerDto,
        body,
      );
      const room = this.gameService.getRoom(pin);
      const player = room.authenticatePlayer(playerId, playerToken);
      this.attachPlayer(client, pin, playerId);
      this.gameService.setPlayerConnected(pin, playerId, true);
      return { state: toPlayerView(room, player, Date.now()) };
    });
  }

  @SubscribeMessage("player:rename")
  renamePlayer(
    @ConnectedSocket() client: GameSocket,
    @MessageBody() body: unknown,
  ) {
    return this.respond(async () => {
      const { pin, playerId } = this.requirePlayer(client);
      const profile = await validatePayload(PlayerProfileDto, body);
      this.gameService.renamePlayer(pin, playerId, profile);
    });
  }

  @SubscribeMessage("player:answer")
  submitAnswer(
    @ConnectedSocket() client: GameSocket,
    @MessageBody() body: unknown,
  ) {
    return this.respond(async () => {
      const { pin, playerId } = this.requirePlayer(client);
      const { optionIndex } = await validatePayload(SubmitAnswerDto, body);
      this.gameService.submitAnswer(pin, playerId, optionIndex);
    });
  }

  @SubscribeMessage("player:leave")
  leaveRoom(@ConnectedSocket() client: GameSocket) {
    return this.respond(() => {
      const { pin, playerId } = this.requirePlayer(client);
      this.playerSockets.delete(playerId);
      void client.leave(roomChannel(pin));
      client.data = {};
      this.gameService.setPlayerConnected(pin, playerId, false);
    });
  }

  private broadcast(room: GameRoom): void {
    const now = Date.now();
    const hostView: HostView = toHostView(room, now);
    this.server.to(hostChannel(room.pin)).emit("host:state", hostView);

    for (const player of room.playerList) {
      const socketId = this.playerSockets.get(player.id);
      if (!socketId) continue;
      const view: PlayerView = toPlayerView(room, player, now);
      this.server.to(socketId).emit("player:state", view);
    }
  }

  private closeRoom(pin: string): void {
    this.server.to(roomChannel(pin)).emit("room:closed");
    this.server.in(roomChannel(pin)).socketsLeave(roomChannel(pin));
    this.server.in(hostChannel(pin)).socketsLeave(hostChannel(pin));
  }

  private attachHost(client: GameSocket, pin: string): void {
    this.leaveCurrentRoom(client);
    client.data = { pin, role: "host" };
    void client.join([hostChannel(pin), roomChannel(pin)]);
  }

  private attachPlayer(
    client: GameSocket,
    pin: string,
    playerId: string,
  ): void {
    this.leaveCurrentRoom(client);
    client.data = { pin, role: "player", playerId };
    this.playerSockets.set(playerId, client.id);
    void client.join(roomChannel(pin));
  }

  /** Disconnects a kicked player's socket from the room and tells the client. */
  private detachPlayer(pin: string, playerId: string): void {
    const socketId = this.playerSockets.get(playerId);
    this.playerSockets.delete(playerId);
    if (!socketId) return;

    const socket = this.server.sockets.get(socketId) as GameSocket | undefined;
    if (!socket) return;
    socket.emit("player:kicked");
    void socket.leave(roomChannel(pin));
    socket.data = {};
  }

  private leaveCurrentRoom(client: GameSocket): void {
    const { pin, role, playerId } = client.data;
    if (!pin) return;
    if (role === "player" && playerId) {
      this.playerSockets.delete(playerId);
      this.gameService.setPlayerConnected(pin, playerId, false);
    }
    void client.leave(roomChannel(pin));
    void client.leave(hostChannel(pin));
    client.data = {};
  }

  private requireHost(client: GameSocket): string {
    const { pin, role } = client.data;
    if (role !== "host" || !pin) {
      throw new GameError("NOT_AUTHORIZED", "Only the host can do this");
    }
    return pin;
  }

  private requirePlayer(client: GameSocket): { pin: string; playerId: string } {
    const { pin, role, playerId } = client.data;
    if (role !== "player" || !pin || !playerId) {
      throw new GameError("NOT_AUTHORIZED", "Join a room first");
    }
    return { pin, playerId };
  }

  private async respond<T>(
    handler: () => T | Promise<T>,
  ): Promise<Ack<Awaited<T> | null>> {
    try {
      const data = await handler();
      return { ok: true, data: data ?? null };
    } catch (error) {
      if (error instanceof GameError) {
        return {
          ok: false,
          error: { code: error.code, message: error.message },
        };
      }
      this.logger.error(
        "Unexpected error in game gateway",
        error instanceof Error ? error.stack : String(error),
        GameGateway.name,
      );
      return {
        ok: false,
        error: { code: "INTERNAL_ERROR", message: "Unexpected server error" },
      };
    }
  }
}
