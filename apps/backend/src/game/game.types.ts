import type { TIME_LIMITS } from "./game.constants";

export type TimeLimit = (typeof TIME_LIMITS)[number];

export type RoomPhase = "lobby" | "question" | "results" | "final";

export type AnswerResult = "correct" | "wrong" | "timeout";

export interface QuizQuestion {
  text: string;
  /** Always four slots matching the answer colors; empty strings are unused slots. */
  options: string[];
  correctIndex: number;
  timeLimit: TimeLimit;
}

export interface QuizInput {
  title: string;
  className: string;
  questions: QuizQuestion[];
}

export interface PlayerProfile {
  firstName: string;
  lastName: string;
  className: string;
}

export interface PlayerRecord extends PlayerProfile {
  id: string;
  token: string;
  colorIndex: number;
  connected: boolean;
  score: number;
  correctCount: number;
  streak: number;
  /** A streak of two or more correct answers ended on the last closed question. */
  brokenStreak: boolean;
  /** Points earned on the last closed question. */
  roundScore: number;
  lastResult: AnswerResult | null;
  /** Place before the last closed question was scored; 0 before the first question. */
  previousPlace: number;
}

export interface SubmittedAnswer {
  optionIndex: number;
  /** Points the answer will earn; revealed only when the question closes. */
  points: number;
}

export interface RankedPlayer {
  player: PlayerRecord;
  place: number;
}
