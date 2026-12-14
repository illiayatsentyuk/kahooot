import { io, type Socket } from "socket.io-client";
import type { Ack, GameErrorCode } from "~/types/realtime";

const GAME_NAMESPACE = "/game";
const REQUEST_TIMEOUT_MS = 8000;

/** A request the server rejected, or that never reached it. */
export class GameRequestError extends Error {
  constructor(
    readonly code: GameErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "GameRequestError";
  }
}

let socket: Socket | undefined;

/**
 * The backend runs on its own port. Without an explicit URL, use the page's
 * host so phones on the same network reach the backend through the LAN address.
 */
function resolveSocketUrl(): string {
  const { gameSocketUrl, gameSocketPort } = useRuntimeConfig().public;
  if (gameSocketUrl) return String(gameSocketUrl);
  const { protocol, hostname } = window.location;
  return `${protocol}//${hostname}:${gameSocketPort}`;
}

/** Shared socket for the game namespace. Client-only. */
export function getGameSocket(): Socket {
  if (!socket) {
    socket = io(`${resolveSocketUrl()}${GAME_NAMESPACE}`, {
      transports: ["websocket"],
      withCredentials: true,
    });
  }
  return socket;
}

/** Sends a request and resolves with the ack data, or throws GameRequestError. */
export async function requestGame<T = null>(event: string, payload?: unknown): Promise<T> {
  const client = getGameSocket();
  let ack: Ack<T>;
  try {
    ack =
      payload === undefined
        ? await client.timeout(REQUEST_TIMEOUT_MS).emitWithAck(event)
        : await client.timeout(REQUEST_TIMEOUT_MS).emitWithAck(event, payload);
  } catch (error) {
    console.error(`Game request "${event}" got no response.`, error);
    throw new GameRequestError("CONNECTION_FAILED", "The game server did not respond");
  }

  if (!ack.ok) throw new GameRequestError(ack.error.code, ack.error.message);
  return ack.data;
}
