/**
 * Socket protocol shared with the backend game gateway
 * (`apps/backend/src/game/game.views.ts` and `game.gateway.ts`).
 */

export type RoomPhase = "lobby" | "question" | "results" | "final";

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
  | "INTERNAL_ERROR"
  | "CONNECTION_FAILED";

export type Ack<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: GameErrorCode; message: string } };

export interface LeaderboardEntryView {
  id: string;
  name: string;
  colorIndex: number;
  place: number;
  totalScore: number;
  roundScore: number;
  delta: number;
  correctCount: number;
}

export interface QuestionView {
  text: string;
  options: string[];
  timeLimit: number;
}

interface RoomViewBase {
  pin: string;
  phase: RoomPhase;
  title: string;
  className: string;
  questionNumber: number;
  questionCount: number;
  question: QuestionView | null;
  correctIndex: number | null;
  deadline: number | null;
  serverTime: number;
  answeredCount: number;
  playerCount: number;
}

export interface HostPlayerView {
  id: string;
  name: string;
  colorIndex: number;
  connected: boolean;
}

export interface HostView extends RoomViewBase {
  isJoinClosed: boolean;
  players: HostPlayerView[];
  distribution: number[] | null;
  leaderboard: LeaderboardEntryView[];
}

export interface PlayerSelfView {
  id: string;
  firstName: string;
  lastName: string;
  className: string;
  colorIndex: number;
  score: number;
  correctCount: number;
  streak: number;
  brokenStreak: boolean;
  roundScore: number;
  lastResult: "correct" | "wrong" | "timeout" | null;
  selectedIndex: number | null;
  place: number;
  previousPlace: number;
  pointsToNextPlace: number;
}

export interface PlayerView extends RoomViewBase {
  me: PlayerSelfView;
  leaderboard: LeaderboardEntryView[];
}

export interface RoomSummary {
  pin: string;
  title: string;
  className: string;
  phase: RoomPhase;
  isJoinClosed: boolean;
}

export interface CreateRoomPayload {
  title: string;
  className: string;
  questions: {
    text: string;
    options: string[];
    correctIndex: number;
    timeLimit: number;
  }[];
}

export interface PlayerProfilePayload {
  firstName: string;
  lastName: string;
  className: string;
}

export interface HostCredentials {
  pin: string;
  hostToken: string;
}

export interface PlayerCredentials {
  pin: string;
  playerId: string;
  playerToken: string;
}
