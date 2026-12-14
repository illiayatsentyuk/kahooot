import { requestGame } from "~/services/realtime/game-socket";
import type { LeaderboardRow } from "~/types/game";
import type {
  PlayerCredentials,
  PlayerProfilePayload,
  PlayerView,
  RoomSummary,
} from "~/types/realtime";

export type PlayerPhase =
  | "idle"
  | "lobby"
  | "question"
  | "waiting"
  | "result"
  | "leaderboard"
  | "final";

export const PLAYER_PHASE_ROUTES: Record<PlayerPhase, string> = {
  idle: "/",
  lobby: "/play/lobby",
  question: "/play/question",
  waiting: "/play/waiting",
  result: "/play/result",
  leaderboard: "/play/leaderboard",
  final: "/play/final",
};

const CREDENTIALS_KEY = "kvizo:player";

interface PlayerGameState {
  view: PlayerView | null;
  credentials: PlayerCredentials | null;
  /** Server time minus local time, from the latest snapshot. */
  clockOffset: number;
  /** Question number whose result screen gave way to the leaderboard. */
  leaderboardShownFor: number;
}

function isPlayerCredentials(value: unknown): value is PlayerCredentials {
  return hasStringFields(value, ["pin", "playerId", "playerToken"]);
}

function shortName(name: string): string {
  const [first, last] = name.trim().split(/\s+/);
  return last ? `${first} ${last.charAt(0)}.` : (first ?? "");
}

/** Player side of a game. The server owns the game; this mirrors its latest snapshot. */
export function usePlayerGame() {
  const state = useState<PlayerGameState>("player-game", () => ({
    view: null,
    credentials: null,
    clockOffset: 0,
    leaderboardShownFor: 0,
  }));

  const view = computed(() => state.value.view);
  const me = computed(() => state.value.view?.me ?? null);

  const phase = computed<PlayerPhase>(() => {
    const current = state.value.view;
    if (!current) return "idle";
    switch (current.phase) {
      case "lobby":
        return "lobby";
      case "question":
        return current.me.selectedIndex === null ? "question" : "waiting";
      case "results":
        return state.value.leaderboardShownFor === current.questionNumber
          ? "leaderboard"
          : "result";
      default:
        return "final";
    }
  });

  const fullName = computed(() =>
    me.value ? `${me.value.firstName} ${me.value.lastName}`.trim() : "",
  );
  const color = computed(() => avatarColor(me.value?.colorIndex ?? 0));
  const currentQuestion = computed(() => state.value.view?.question ?? null);
  const questionCount = computed(() => state.value.view?.questionCount ?? 0);
  const questionNumber = computed(() => state.value.view?.questionNumber ?? 0);
  const isLastQuestion = computed(() => questionNumber.value >= questionCount.value);
  const playerCount = computed(() => state.value.view?.playerCount ?? 0);
  const answeredCount = computed(() => state.value.view?.answeredCount ?? 0);
  const correctIndex = computed(() => state.value.view?.correctIndex ?? null);
  const place = computed(() => me.value?.place ?? 0);
  const placeDelta = computed(() =>
    me.value?.previousPlace ? me.value.previousPlace - me.value.place : 0,
  );
  const pointsToNextPlace = computed(() => me.value?.pointsToNextPlace ?? 0);

  const leaderboard = computed<LeaderboardRow[]>(() =>
    (state.value.view?.leaderboard ?? []).map((entry) => ({
      id: entry.id,
      name: shortName(entry.name),
      color: avatarColor(entry.colorIndex),
      place: entry.place,
      totalScore: entry.totalScore,
      roundScore: entry.roundScore,
      isMe: entry.id === me.value?.id,
    })),
  );

  function applyView(next: PlayerView) {
    state.value.view = next;
    state.value.clockOffset = next.serverTime - Date.now();
  }

  function saveCredentials(credentials: PlayerCredentials | null) {
    state.value.credentials = credentials;
    writeSession(CREDENTIALS_KEY, credentials);
  }

  function checkRoom(pin: string) {
    return requestGame<RoomSummary>("room:check", { pin });
  }

  async function join(pin: string, profile: PlayerProfilePayload) {
    const result = await requestGame<{
      playerId: string;
      playerToken: string;
      state: PlayerView;
    }>("player:join", { pin, ...profile });
    saveCredentials({ pin, playerId: result.playerId, playerToken: result.playerToken });
    state.value.leaderboardShownFor = 0;
    applyView(result.state);
  }

  /** Restores the player session after a reload or reconnect; false when there is none. */
  async function resume(): Promise<boolean> {
    const credentials =
      state.value.credentials ?? readSession(CREDENTIALS_KEY, isPlayerCredentials);
    if (!credentials) return false;
    try {
      const result = await requestGame<{ state: PlayerView }>("player:resume", credentials);
      state.value.credentials = credentials;
      applyView(result.state);
      return true;
    } catch (error) {
      console.warn("Could not resume the player session.", error);
      reset();
      return false;
    }
  }

  function showLeaderboard() {
    state.value.leaderboardShownFor = questionNumber.value;
  }

  function reset() {
    state.value.view = null;
    state.value.leaderboardShownFor = 0;
    saveCredentials(null);
  }

  async function leave() {
    try {
      await requestGame("player:leave");
    } catch (error) {
      console.warn("Could not notify the server that the player left.", error);
    }
    reset();
  }

  return {
    state: readonly(state),
    view,
    me,
    phase,
    fullName,
    color,
    currentQuestion,
    questionCount,
    questionNumber,
    isLastQuestion,
    playerCount,
    answeredCount,
    correctIndex,
    place,
    placeDelta,
    pointsToNextPlace,
    leaderboard,
    applyView,
    checkRoom,
    join,
    resume,
    reset,
    leave,
    showLeaderboard,
    rename: (profile: PlayerProfilePayload) => requestGame("player:rename", profile),
    answer: (optionIndex: number) => requestGame("player:answer", { optionIndex }),
    goToPhase: () => navigateTo(PLAYER_PHASE_ROUTES[phase.value]),
  };
}
