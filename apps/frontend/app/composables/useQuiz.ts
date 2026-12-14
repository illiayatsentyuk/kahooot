import { DEMO_QUIZ } from "~/mocks/demo-quiz";
import type { Quiz, QuizQuestion, TimeLimit } from "~/types/game";

const MAX_QUESTIONS = 50;

function cloneQuiz(quiz: Quiz): Quiz {
  return JSON.parse(JSON.stringify(quiz)) as Quiz;
}

function createEmptyQuestion(timeLimit: TimeLimit = 20): QuizQuestion {
  return { id: createId(), text: "", options: padOptions([]), correctIndex: null, timeLimit };
}

/** Quiz draft edited by the host. Persisted to localStorage by the quiz-draft plugin. */
export function useQuiz() {
  const quiz = useState<Quiz>("quiz", () => cloneQuiz(DEMO_QUIZ));
  const activeQuestionId = useState<string>("quiz-active-question", () => {
    return quiz.value.questions[0]?.id ?? "";
  });

  const activeIndex = computed(() =>
    Math.max(
      0,
      quiz.value.questions.findIndex((question) => question.id === activeQuestionId.value),
    ),
  );
  const activeQuestion = computed(() => quiz.value.questions[activeIndex.value]);
  const playableQuestions = computed(() => quiz.value.questions.filter(isQuestionPlayable));
  const invalidQuestions = computed(() =>
    quiz.value.questions.filter((question) => !isQuestionPlayable(question)),
  );
  const canAddQuestion = computed(() => quiz.value.questions.length < MAX_QUESTIONS);

  function selectQuestion(id: string) {
    activeQuestionId.value = id;
  }

  function addQuestion() {
    if (!canAddQuestion.value) return;
    const question = createEmptyQuestion(activeQuestion.value?.timeLimit);
    quiz.value.questions.push(question);
    activeQuestionId.value = question.id;
  }

  function duplicateQuestion(id: string) {
    const index = quiz.value.questions.findIndex((question) => question.id === id);
    const source = quiz.value.questions[index];
    if (!source || !canAddQuestion.value) return;

    const copy: QuizQuestion = { ...source, id: createId(), options: [...source.options] };
    quiz.value.questions.splice(index + 1, 0, copy);
    activeQuestionId.value = copy.id;
  }

  function removeQuestion(id: string) {
    if (quiz.value.questions.length <= 1) return;
    const index = quiz.value.questions.findIndex((question) => question.id === id);
    if (index === -1) return;

    quiz.value.questions.splice(index, 1);
    const next = quiz.value.questions[Math.min(index, quiz.value.questions.length - 1)];
    activeQuestionId.value = next?.id ?? "";
  }

  function setCorrectOption(question: QuizQuestion, optionIndex: number, isCorrect: boolean) {
    if (isCorrect) {
      question.correctIndex = optionIndex;
      return;
    }
    if (question.correctIndex === optionIndex) question.correctIndex = null;
  }

  function questionNumber(id: string): number {
    return quiz.value.questions.findIndex((question) => question.id === id) + 1;
  }

  return {
    quiz,
    activeQuestion,
    activeIndex,
    playableQuestions,
    invalidQuestions,
    canAddQuestion,
    selectQuestion,
    addQuestion,
    duplicateQuestion,
    removeQuestion,
    setCorrectOption,
    questionNumber,
  };
}
