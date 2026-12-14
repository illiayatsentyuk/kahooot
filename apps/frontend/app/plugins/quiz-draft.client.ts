import type { Quiz } from "~/types/game";

const STORAGE_KEY = "kvizo:quiz-draft";

function isQuiz(value: unknown): value is Quiz {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<Quiz>;
  return (
    typeof candidate.title === "string" &&
    typeof candidate.className === "string" &&
    Array.isArray(candidate.questions) &&
    candidate.questions.length > 0
  );
}

/**
 * Restores the host's quiz draft from localStorage and saves every change.
 * Restoring waits for hydration so the server-rendered markup still matches.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const { quiz, selectQuestion } = useQuiz();

  nuxtApp.hook("app:mounted", () => {
    restoreDraft();
    watchDraft();
  });

  function restoreDraft() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed: unknown = saved ? JSON.parse(saved) : null;
      if (!isQuiz(parsed)) return;
      quiz.value = parsed;
      selectQuestion(parsed.questions[0]!.id);
    } catch (error) {
      console.warn("Could not restore the quiz draft; starting from the demo quiz.", error);
    }
  }

  function watchDraft() {
    watch(
      quiz,
      (value) => {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
        } catch (error) {
          console.warn("Could not save the quiz draft.", error);
        }
      },
      { deep: true },
    );
  }
});
