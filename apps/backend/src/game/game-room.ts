import { randomUUID } from "node:crypto";
import {
  AVATAR_COLOR_COUNT,
  MAX_PLAYERS_PER_ROOM,
  MAX_POINTS,
} from "./game.constants";
import { GameError } from "./game.errors";
import type {
  PlayerProfile,
  PlayerRecord,
  QuizInput,
  QuizQuestion,
  RankedPlayer,
  RoomPhase,
  SubmittedAnswer,
} from "./game.types";

/** Points for a correct answer: MAX_POINTS when instant, half of it at the deadline. */
export function calculatePoints(
  elapsedMs: number,
  timeLimitSeconds: number,
): number {
  const ratio = Math.min(1, Math.max(0, elapsedMs / (timeLimitSeconds * 1000)));
  return Math.round(MAX_POINTS * (1 - ratio / 2));
}

/**
 * State and rules of one game. Holds no timers and does no I/O: the caller
 * passes the current time and decides when a question's deadline has passed.
 */
export class GameRoom {
  readonly hostToken = randomUUID();
  readonly createdAt: number;
  readonly title: string;
  readonly className: string;
  readonly questions: readonly QuizQuestion[];

  phase: RoomPhase = "lobby";
  isJoinClosed = false;
  questionIndex = -1;
  questionStartedAt = 0;
  deadline = 0;
  finishedAt = 0;
  lastActivityAt: number;

  private readonly players = new Map<string, PlayerRecord>();
  private readonly answers = new Map<string, SubmittedAnswer>();
  private joinedCount = 0;

  constructor(
    readonly pin: string,
    quiz: QuizInput,
    now: number,
  ) {
    this.title = quiz.title;
    this.className = quiz.className;
    this.questions = quiz.questions;
    this.createdAt = now;
    this.lastActivityAt = now;
  }

  get currentQuestion(): QuizQuestion | undefined {
    return this.questions[this.questionIndex];
  }

  get isLastQuestion(): boolean {
    return this.questionIndex >= this.questions.length - 1;
  }

  get playerList(): PlayerRecord[] {
    return [...this.players.values()];
  }

  get connectedPlayers(): PlayerRecord[] {
    return this.playerList.filter((player) => player.connected);
  }

  get answeredCount(): number {
    return this.answers.size;
  }

  touch(now: number): void {
    this.lastActivityAt = now;
  }

  getPlayer(playerId: string): PlayerRecord {
    const player = this.players.get(playerId);
    if (!player)
      throw new GameError("PLAYER_NOT_FOUND", "Player is not in this room");
    return player;
  }

  getAnswer(playerId: string): SubmittedAnswer | undefined {
    return this.answers.get(playerId);
  }

  addPlayer(profile: PlayerProfile): PlayerRecord {
    if (this.phase !== "lobby" || this.isJoinClosed) {
      throw new GameError(
        "JOIN_CLOSED",
        "The room is not accepting new players",
      );
    }
    if (this.players.size >= MAX_PLAYERS_PER_ROOM) {
      throw new GameError("ROOM_FULL", "The room has reached its player limit");
    }

    const player: PlayerRecord = {
      ...profile,
      id: randomUUID(),
      token: randomUUID(),
      colorIndex: this.joinedCount % AVATAR_COLOR_COUNT,
      connected: true,
      score: 0,
      correctCount: 0,
      streak: 0,
      brokenStreak: false,
      roundScore: 0,
      lastResult: null,
      previousPlace: 0,
    };
    this.joinedCount += 1;
    this.players.set(player.id, player);
    return player;
  }

  authenticatePlayer(playerId: string, token: string): PlayerRecord {
    const player = this.players.get(playerId);
    if (!player || player.token !== token) {
      throw new GameError("NOT_AUTHORIZED", "Unknown player credentials");
    }
    return player;
  }

  renamePlayer(playerId: string, profile: PlayerProfile): void {
    Object.assign(this.getPlayer(playerId), profile);
  }

  removePlayer(playerId: string): void {
    this.getPlayer(playerId);
    this.players.delete(playerId);
    this.answers.delete(playerId);
  }

  setConnected(playerId: string, connected: boolean): void {
    const player = this.players.get(playerId);
    if (player) player.connected = connected;
  }

  setJoinClosed(isClosed: boolean): void {
    this.assertPhase("lobby");
    this.isJoinClosed = isClosed;
  }

  start(now: number): void {
    this.assertPhase("lobby");
    if (this.players.size === 0) {
      throw new GameError("NO_PLAYERS", "At least one player must join first");
    }
    this.isJoinClosed = true;
    this.openQuestion(0, now);
  }

  submitAnswer(playerId: string, optionIndex: number, now: number): void {
    const question = this.currentQuestion;
    if (this.phase !== "question" || !question || now > this.deadline) {
      throw new GameError(
        "ANSWER_NOT_ACCEPTED",
        "No question is open for answers",
      );
    }
    this.getPlayer(playerId);
    if (this.answers.has(playerId)) {
      throw new GameError(
        "ALREADY_ANSWERED",
        "The player has already answered",
      );
    }
    if (!question.options[optionIndex]?.trim()) {
      throw new GameError("INVALID_OPTION", "The chosen option does not exist");
    }

    const isCorrect = optionIndex === question.correctIndex;
    const points = isCorrect
      ? calculatePoints(now - this.questionStartedAt, question.timeLimit)
      : 0;
    this.answers.set(playerId, { optionIndex, points });
  }

  /** True when every connected player has answered, so the question can close early. */
  hasEveryoneAnswered(): boolean {
    const connected = this.connectedPlayers;
    return (
      connected.length > 0 &&
      connected.every((player) => this.answers.has(player.id))
    );
  }

  closeQuestion(): void {
    this.assertPhase("question");
    const question = this.currentQuestion;
    if (!question) return;

    const placesBefore = this.placesById();
    const isFirstQuestion = this.questionIndex === 0;
    for (const player of this.players.values()) {
      const answer = this.answers.get(player.id);
      const isCorrect = answer?.optionIndex === question.correctIndex;

      // Before the first question everyone shares first place; no movement yet.

      player.previousPlace = isFirstQuestion
        ? 0
        : (placesBefore.get(player.id) ?? 0);
      player.roundScore = answer?.points ?? 0;
      player.score += player.roundScore;
      player.lastResult = !answer ? "timeout" : isCorrect ? "correct" : "wrong";
      player.brokenStreak = !isCorrect && player.streak >= 2;
      player.streak = isCorrect ? player.streak + 1 : 0;
      if (isCorrect) player.correctCount += 1;
    }
    this.phase = "results";
  }

  advance(now: number): void {
    this.assertPhase("results");
    if (this.isLastQuestion) {
      this.finish(now);
      return;
    }
    this.openQuestion(this.questionIndex + 1, now);
  }

  finish(now: number): void {
    if (this.phase === "final") return;
    if (this.phase === "question") this.closeQuestion();
    this.phase = "final";
    this.finishedAt = now;
  }

  /** Players by score, highest first; equal scores share a place. */
  ranking(): RankedPlayer[] {
    const sorted = this.playerList.sort(
      (a, b) => b.score - a.score || a.lastName.localeCompare(b.lastName, "uk"),
    );
    let place = 0;
    let previousScore = Number.NaN;
    return sorted.map((player, index) => {
      if (player.score !== previousScore) place = index + 1;
      previousScore = player.score;
      return { player, place };
    });
  }

  /** How many players picked each option of the current question. */
  distribution(): number[] {
    const counts = this.currentQuestion?.options.map(() => 0) ?? [];
    for (const answer of this.answers.values()) {
      counts[answer.optionIndex] = (counts[answer.optionIndex] ?? 0) + 1;
    }
    return counts;
  }

  private openQuestion(index: number, now: number): void {
    const question = this.questions[index];
    if (!question)
      throw new GameError("INVALID_PHASE", "There is no such question");

    this.questionIndex = index;
    this.answers.clear();
    this.questionStartedAt = now;
    this.deadline = now + question.timeLimit * 1000;
    this.phase = "question";
  }

  private placesById(): Map<string, number> {
    return new Map(
      this.ranking().map(({ player, place }) => [player.id, place]),
    );
  }

  private assertPhase(expected: RoomPhase): void {
    if (this.phase !== expected) {
      throw new GameError(
        "INVALID_PHASE",
        `Expected phase "${expected}", got "${this.phase}"`,
      );
    }
  }
}
