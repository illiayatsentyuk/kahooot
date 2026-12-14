import { GameRequestError } from "~/services/realtime/game-socket";
import type { GameErrorCode } from "~/types/realtime";

const MESSAGES: Partial<Record<GameErrorCode, string>> = {
  ROOM_NOT_FOUND: "Кімнату не знайдено. Перевір PIN.",
  JOIN_CLOSED: "Вхід у цю кімнату закрито або гра вже почалась.",
  ROOM_FULL: "У кімнаті вже максимум учнів.",
  ROOM_LIMIT_REACHED: "Сервер зараз перевантажений. Спробуй за хвилину.",
  NO_PLAYERS: "Дочекайся, поки зайде хоча б один учень.",
  INVALID_QUIZ: "У квізі є питання без правильної відповіді або варіантів.",
  VALIDATION_FAILED: "Перевір введені дані.",
  ANSWER_NOT_ACCEPTED: "Час на відповідь вийшов.",
  ALREADY_ANSWERED: "Відповідь уже прийнято.",
  NOT_AUTHORIZED: "Сесію втрачено. Почни заново.",
  CONNECTION_FAILED: "Немає зв'язку з сервером гри. Перевір інтернет.",
};

/** User-facing Ukrainian message for a failed game request. */
export function describeGameError(error: unknown): string {
  if (error instanceof GameRequestError) {
    return MESSAGES[error.code] ?? "Щось пішло не так. Спробуй ще раз.";
  }
  console.error("Unexpected game error.", error);
  return "Щось пішло не так. Спробуй ще раз.";
}

export function isGameError(error: unknown, code: GameErrorCode): boolean {
  return error instanceof GameRequestError && error.code === code;
}
