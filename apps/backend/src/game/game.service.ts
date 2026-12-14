import { randomInt } from "node:crypto";
import { EventEmitter } from "node:events";
import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { CustomLoggerService } from "../logger/custom-logger.service";
import {
  FINISHED_ROOM_TTL_MS,
  MAX_ROOMS,
  MIN_FILLED_OPTIONS,
  PIN_LENGTH,
  ROOM_IDLE_TTL_MS,
  ROOM_SWEEP_INTERVAL_MS,
} from "./game.constants";
import { GameError } from "./game.errors";
import type { PlayerProfile, PlayerRecord, QuizInput } from "./game.types";
import { GameRoom } from "./game-room";

export interface GameServiceEvents {
  /** Room state changed; clients need a fresh snapshot. */
  updated: [room: GameRoom];
  /** Room was removed; its clients should leave. */
  closed: [pin: string];
}

/**
 * In-memory registry of running games. Nothing is persisted: a server restart
 * ends every game. Owns the question deadline timers and room expiry.
 */
@Injectable()
export class GameService implements OnModuleDestroy {
  readonly events = new EventEmitter<GameServiceEvents>();

  private readonly rooms = new Map<string, GameRoom>();
  private readonly deadlineTimers = new Map<string, NodeJS.Timeout>();
  private readonly sweepTimer: NodeJS.Timeout;

  constructor(private readonly logger: CustomLoggerService) {
    this.sweepTimer = setInterval(
      () => this.removeExpiredRooms(),
      ROOM_SWEEP_INTERVAL_MS,
    );
    this.sweepTimer.unref();
  }

  onModuleDestroy(): void {
    clearInterval(this.sweepTimer);
    for (const timer of this.deadlineTimers.values()) clearTimeout(timer);
    this.deadlineTimers.clear();
  }

  createRoom(quiz: QuizInput): GameRoom {
    if (this.rooms.size >= MAX_ROOMS) {
      throw new GameError("ROOM_LIMIT_REACHED", "Too many active rooms");
    }
    assertPlayableQuiz(quiz);

    const room = new GameRoom(this.generatePin(), quiz, Date.now());
    this.rooms.set(room.pin, room);
    this.logger.log(
      `Room ${room.pin} created with ${quiz.questions.length} questions`,
      GameService.name,
    );
    return room;
  }

  getRoom(pin: string): GameRoom {
    const room = this.rooms.get(pin);
    if (!room) throw new GameError("ROOM_NOT_FOUND", "Room not found");
    return room;
  }

  authenticateHost(pin: string, hostToken: string): GameRoom {
    const room = this.getRoom(pin);
    if (room.hostToken !== hostToken) {
      throw new GameError("NOT_AUTHORIZED", "Invalid host token");
    }
    return room;
  }

  joinRoom(pin: string, profile: PlayerProfile): PlayerRecord {
    return this.mutate(pin, (room) => room.addPlayer(profile));
  }

  renamePlayer(pin: string, playerId: string, profile: PlayerProfile): void {
    this.mutate(pin, (room) => room.renamePlayer(playerId, profile));
  }

  setPlayerConnected(pin: string, playerId: string, connected: boolean): void {
    const room = this.rooms.get(pin);
    if (!room) return;
    room.setConnected(playerId, connected);
    // A disconnect can leave everyone else answered; don't wait for the timer.
    if (!connected) this.closeQuestionIfEveryoneAnswered(room);
    this.events.emit("updated", room);
  }

  kickPlayer(pin: string, playerId: string): void {
    this.mutate(pin, (room) => {
      room.removePlayer(playerId);
      this.closeQuestionIfEveryoneAnswered(room);
    });
  }

  setJoinClosed(pin: string, isClosed: boolean): void {
    this.mutate(pin, (room) => room.setJoinClosed(isClosed));
  }

  startGame(pin: string): void {
    this.mutate(pin, (room) => {
      room.start(Date.now());
      this.scheduleDeadline(room);
    });
  }

  submitAnswer(pin: string, playerId: string, optionIndex: number): void {
    this.mutate(pin, (room) => {
      room.submitAnswer(playerId, optionIndex, Date.now());
      this.closeQuestionIfEveryoneAnswered(room);
    });
  }

  closeQuestion(pin: string): void {
    this.mutate(pin, (room) => {
      this.clearDeadline(room.pin);
      room.closeQuestion();
    });
  }

  nextQuestion(pin: string): void {
    this.mutate(pin, (room) => {
      room.advance(Date.now());
      if (room.phase === "question") this.scheduleDeadline(room);
    });
  }

  endGame(pin: string): void {
    this.mutate(pin, (room) => {
      this.clearDeadline(room.pin);
      room.finish(Date.now());
    });
  }

  /** Applies a change, refreshes the room's activity time and notifies clients. */
  private mutate<T>(pin: string, change: (room: GameRoom) => T): T {
    const room = this.getRoom(pin);
    const result = change(room);
    room.touch(Date.now());
    this.events.emit("updated", room);
    return result;
  }

  private closeQuestionIfEveryoneAnswered(room: GameRoom): void {
    if (room.phase !== "question" || !room.hasEveryoneAnswered()) return;
    this.clearDeadline(room.pin);
    room.closeQuestion();
  }

  private scheduleDeadline(room: GameRoom): void {
    this.clearDeadline(room.pin);
    const questionIndex = room.questionIndex;
    const delay = Math.max(0, room.deadline - Date.now());

    const timer = setTimeout(() => {
      this.deadlineTimers.delete(room.pin);
      // The host may have skipped or moved on while the timer was pending.
      if (room.phase !== "question" || room.questionIndex !== questionIndex) {
        return;
      }
      room.closeQuestion();
      room.touch(Date.now());
      this.events.emit("updated", room);
    }, delay);
    this.deadlineTimers.set(room.pin, timer);
  }

  private clearDeadline(pin: string): void {
    const timer = this.deadlineTimers.get(pin);
    if (timer) clearTimeout(timer);
    this.deadlineTimers.delete(pin);
  }

  private removeExpiredRooms(): void {
    const now = Date.now();
    for (const room of this.rooms.values()) {
      const isIdle = now - room.lastActivityAt > ROOM_IDLE_TTL_MS;
      const isFinishedLongAgo =
        room.phase === "final" && now - room.finishedAt > FINISHED_ROOM_TTL_MS;
      if (!isIdle && !isFinishedLongAgo) continue;

      this.clearDeadline(room.pin);
      this.rooms.delete(room.pin);
      this.events.emit("closed", room.pin);
      this.logger.log(`Room ${room.pin} expired`, GameService.name);
    }
  }

  private generatePin(): string {
    const min = 10 ** (PIN_LENGTH - 1);
    let pin: string;
    do {
      pin = String(randomInt(min, min * 10));
    } while (this.rooms.has(pin));
    return pin;
  }
}

/** Rejects questions the players couldn't answer: too few options or an empty correct one. */
function assertPlayableQuiz(quiz: QuizInput): void {
  quiz.questions.forEach((question, index) => {
    const filled = question.options.filter((option) => option.trim()).length;
    const correctOption = question.options[question.correctIndex]?.trim();
    if (filled >= MIN_FILLED_OPTIONS && correctOption) return;

    throw new GameError(
      "INVALID_QUIZ",
      `Question ${index + 1} needs ${MIN_FILLED_OPTIONS} options and a filled correct option`,
    );
  });
}
