import { requestGame } from "~/services/realtime/game-socket";
import {
  ANSWER_COLORS,
  AVATAR_COLORS,
  type DistributionItem,
  type LeaderboardRow,
  type PodiumEntry,
  type Quiz,
  type QuizQuestion,
} from "~/types/game";
import type { CreateRoomPayload, HostCredentials, HostView } from "~/types/realtime";

export type HostPhase = "idle" | "lobby" | "question" | "results" | "final";

export const HOST_PHASE_ROUTES: Record<HostPhase, string> = {
  idle: "/host/create",
  lobby: "/host/lobby",
  question: "/host/question",
  results: "/host/results",
  final: "/host/final",
};

const CREDENTIALS_KEY = "kvizo:host";

interface HostGameState {
  view: HostView | null;
  credentials: HostCredentials | null;
  /** Server time minus local time, from the latest snapshot. */
  clockOffset: number;
}

export function avatarColor(colorIndex: number): string {
  return AVATAR_COLORS[colorIndex % AVATAR_COLORS.length]!;
}

function isHostCredentials(value: unknown): value is HostCredentials {
  return hasStringFields(value, ["pin", "hostToken"]);
}

function toCreatePayload(quiz: Quiz, questions: QuizQuestion[]): CreateRoomPayload {
  return {
    title: quiz.title.trim(),
    className: quiz.className.trim(),
    questions: questions.map((question) => ({
      text: question.text.trim(),
      options: padOptions(question.options.map((option) => option.trim())),
      correctIndex: question.correctIndex ?? 0,
      timeLimit: question.timeLimit,
    })),
  };
}

function buildResultsCsv(rows: LeaderboardRow[]): string {
  const header = ["Місце", "Учень", "Правильних", "Бали"];
  const lines = rows.map((row) => [
    row.place,
    row.name,
    `${row.correctCount}/${row.questionCount}`,
    row.totalScore,
  ]);
  return [header, ...lines]
    .map((cells) => cells.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
    .join("\n");
}

/** Host side of a game. The server owns the game; this mirrors its latest snapshot. */
export function useHostGame() {
  const state = useState<HostGameState>("host-game", () => ({
    view: null,
    credentials: null,
    clockOffset: 0,
  }));

  const view = computed(() => state.value.view);
  const phase = computed<HostPhase>(() => state.value.view?.phase ?? "idle");
  const currentQuestion = computed(() => state.value.view?.question ?? null);
  const questionCount = computed(() => state.value.view?.questionCount ?? 0);
  const questionNumber = computed(() => state.value.view?.questionNumber ?? 0);
  const isLastQuestion = computed(() => questionNumber.value >= questionCount.value);
  const players = computed(() =>
    (state.value.view?.players ?? []).map((player) => ({
      ...player,
      color: avatarColor(player.colorIndex),
    })),
  );
  const connectedCount = computed(() => players.value.filter((player) => player.connected).length);
  const answeredCount = computed(() => state.value.view?.answeredCount ?? 0);

  const joinUrl = computed(
    () => `${getPublicOrigin()}/play/join?pin=${state.value.view?.pin ?? ""}`,
  );

  const distribution = computed<DistributionItem[]>(() => {
    const question = currentQuestion.value;
    const counts = state.value.view?.distribution;
    if (!question || !counts) return [];
    return question.options.flatMap((label, index) =>
      label.trim() ? [{ color: ANSWER_COLORS[index]!, label, count: counts[index] ?? 0 }] : [],
    );
  });

  const correctDistributionIndex = computed(() => {
    const question = currentQuestion.value;
    const correctIndex = state.value.view?.correctIndex;
    if (!question || correctIndex === null || correctIndex === undefined) return undefined;
    return distribution.value.findIndex((item) => item.label === question.options[correctIndex]);
  });

  const roundSummary = computed(() => {
    const counts = state.value.view?.distribution ?? [];
    const correctIndex = state.value.view?.correctIndex ?? -1;
    const answered = counts.reduce((sum, count) => sum + count, 0);
    const correct = counts[correctIndex] ?? 0;
    return {
      correct,
      wrong: answered - correct,
      missed: Math.max(0, (state.value.view?.playerCount ?? 0) - answered),
    };
  });

  const leaderboard = computed<LeaderboardRow[]>(() =>
    (state.value.view?.leaderboard ?? []).map((entry) => ({
      id: entry.id,
      name: entry.name,
      color: avatarColor(entry.colorIndex),
      place: entry.place,
      totalScore: entry.totalScore,
      roundScore: entry.roundScore,
      delta: entry.delta,
      correctCount: entry.correctCount,
      questionCount: questionCount.value,
    })),
  );

  const podium = computed<PodiumEntry[]>(() =>
    leaderboard.value.slice(0, 3).map((row) => ({
      name: row.name,
      score: row.totalScore,
      correctCount: row.correctCount ?? 0,
      questionCount: questionCount.value,
    })),
  );

  function applyView(next: HostView) {
    state.value.view = next;
    state.value.clockOffset = next.serverTime - Date.now();
  }

  function saveCredentials(credentials: HostCredentials | null) {
    state.value.credentials = credentials;
    writeSession(CREDENTIALS_KEY, credentials);
  }

  async function createRoom(quiz: Quiz, playableQuestions: QuizQuestion[]) {
    const result = await requestGame<HostCredentials & { state: HostView }>(
      "host:create",
      toCreatePayload(quiz, playableQuestions),
    );
    saveCredentials({ pin: result.pin, hostToken: result.hostToken });
    applyView(result.state);
  }

  /** Restores the host session after a reload or reconnect; false when there is none. */
  async function resume(): Promise<boolean> {
    const credentials = state.value.credentials ?? readSession(CREDENTIALS_KEY, isHostCredentials);
    if (!credentials) return false;
    try {
      const result = await requestGame<{ state: HostView }>("host:resume", credentials);
      state.value.credentials = credentials;
      applyView(result.state);
      return true;
    } catch (error) {
      console.warn("Could not resume the host session.", error);
      reset();
      return false;
    }
  }

  function reset() {
    state.value.view = null;
    saveCredentials(null);
  }

  return {
    state: readonly(state),
    view,
    phase,
    currentQuestion,
    questionCount,
    questionNumber,
    isLastQuestion,
    players,
    connectedCount,
    answeredCount,
    joinUrl,
    distribution,
    correctDistributionIndex,
    roundSummary,
    leaderboard,
    podium,
    applyView,
    createRoom,
    resume,
    reset,
    setJoinClosed: (isClosed: boolean) => requestGame("host:set-join-closed", { isClosed }),
    kickPlayer: (playerId: string) => requestGame("host:kick", { playerId }),
    startGame: () => requestGame("host:start"),
    skipQuestion: () => requestGame("host:skip"),
    nextQuestion: () => requestGame("host:next"),
    endGame: () => requestGame("host:end"),
    goToPhase: () => navigateTo(HOST_PHASE_ROUTES[phase.value]),
    buildResultsCsv: () => buildResultsCsv(leaderboard.value),
  };
}
