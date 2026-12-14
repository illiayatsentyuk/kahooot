/** Answer slot color. Each color is paired with a fixed shape so it is not told apart by hue alone. */
export type AnswerColor = "red" | "blue" | "amber" | "green";

/** Answer colors in slot order: the first option is red, the second blue, and so on. */
export const ANSWER_COLORS: readonly AnswerColor[] = ["red", "blue", "amber", "green"];

export type AnswerTileState = "idle" | "selected" | "correct" | "wrong" | "dimmed";

/** Avatar background colors, cycled by player. */
export const AVATAR_COLORS: readonly string[] = [
  "var(--c-a-red)",
  "var(--c-a-blue)",
  "var(--c-a-green)",
  "var(--c-brand-600)",
  "var(--c-a-amber)",
];

/** Seconds a player has to answer; the options offered in the quiz editor. */
export const TIME_LIMITS = [10, 20, 30, 60] as const;
export type TimeLimit = (typeof TIME_LIMITS)[number];

export interface QuizQuestion {
  id: string;
  text: string;
  /** Always four slots, matching ANSWER_COLORS; empty strings are unused options. */
  options: string[];
  correctIndex: number | null;
  timeLimit: TimeLimit;
}

export interface Quiz {
  title: string;
  className: string;
  questions: QuizQuestion[];
}

export type PlayerStatus = "online" | "new" | "offline";

export interface Player {
  id: string;
  name: string;
  color: string;
  status: PlayerStatus;
  score: number;
  correctCount: number;
}

export interface PlayerAnswer {
  optionIndex: number;
  /** Seconds from the question start to the answer. */
  elapsed: number;
}

export type AnswerResult = "correct" | "wrong" | "timeout";

export type LeaderboardColumn = "round" | "total" | "delta" | "correct";

export interface LeaderboardRow {
  id: string;
  name: string;
  place: number;
  totalScore: number;
  /** Avatar background; any CSS color. */
  color?: string;
  roundScore?: number;
  /** Rank change since the previous round: positive moved up, negative moved down. */
  delta?: number;
  correctCount?: number;
  questionCount?: number;
  isMe?: boolean;
}

export interface DistributionItem {
  color: AnswerColor;
  label: string;
  count: number;
}

export interface PodiumEntry {
  name: string;
  score: number;
  correctCount: number;
  questionCount: number;
}
