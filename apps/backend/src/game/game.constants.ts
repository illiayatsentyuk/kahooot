/** Seconds a player may get to answer; mirrors the options in the quiz editor. */
export const TIME_LIMITS = [10, 20, 30, 60] as const;

export const ANSWER_SLOT_COUNT = 4;
export const MIN_FILLED_OPTIONS = 2;
export const MAX_QUESTIONS = 50;
export const MAX_PLAYERS_PER_ROOM = 200;
export const MAX_ROOMS = 1000;
export const PIN_LENGTH = 6;

/** Number of avatar colors the client cycles through. */
export const AVATAR_COLOR_COUNT = 5;

/** Points for an instant correct answer; a correct answer at the deadline earns half. */
export const MAX_POINTS = 1000;

/** Rows of the leaderboard sent to players, on top of their own row. */
export const PLAYER_LEADERBOARD_SIZE = 10;

/** Rooms nobody touched for this long are removed. */
export const ROOM_IDLE_TTL_MS = 2 * 60 * 60 * 1000;
/** Finished rooms stay around this long so players can still see the final screen. */
export const FINISHED_ROOM_TTL_MS = 30 * 60 * 1000;
export const ROOM_SWEEP_INTERVAL_MS = 60 * 1000;

export const GAME_NAMESPACE = "/game";
