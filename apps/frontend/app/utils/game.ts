import type { QuizQuestion } from "~/types/game";

/** A question can be played when it has text, at least two options and a filled correct option. */
export function isQuestionPlayable(question: QuizQuestion): boolean {
  if (!question.text.trim()) return false;
  if (question.options.filter((option) => option.trim()).length < 2) return false;
  if (question.correctIndex === null) return false;
  return Boolean(question.options[question.correctIndex]?.trim());
}

export function createId(): string {
  return Math.random().toString(36).slice(2, 10);
}

/** Pads options to the four answer color slots with empty strings. */
export function padOptions(options: string[]): string[] {
  return [...options, "", "", "", ""].slice(0, 4);
}
