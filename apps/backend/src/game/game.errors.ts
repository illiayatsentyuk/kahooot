export type GameErrorCode =
  | "VALIDATION_FAILED"
  | "ROOM_NOT_FOUND"
  | "ROOM_LIMIT_REACHED"
  | "ROOM_FULL"
  | "JOIN_CLOSED"
  | "NOT_AUTHORIZED"
  | "PLAYER_NOT_FOUND"
  | "INVALID_QUIZ"
  | "INVALID_PHASE"
  | "NO_PLAYERS"
  | "ANSWER_NOT_ACCEPTED"
  | "ALREADY_ANSWERED"
  | "INVALID_OPTION"
  | "INTERNAL_ERROR";

/** Expected, client-caused failure. The gateway returns it to the client as an error ack. */
export class GameError extends Error {
  constructor(
    readonly code: GameErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "GameError";
  }
}
