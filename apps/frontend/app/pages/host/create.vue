<script setup lang="ts">
import { ANSWER_COLORS, TIME_LIMITS, type TimeLimit } from "~/types/game";
import type { SegmentedOption } from "~/types/ui";

useSeoMeta({ title: "Новий квіз · Kvizo" });

const QUESTION_MAX_LENGTH = 120;
const TIME_OPTIONS: SegmentedOption<TimeLimit>[] = TIME_LIMITS.map((seconds) => ({
  value: seconds,
  label: `${seconds} с`,
}));

const {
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
} = useQuiz();
const host = useHostGame();
const launch = useGameAction();

const titleError = computed(() => (quiz.value.title.trim() ? undefined : "Введи назву квізу"));
const canLaunch = computed(() => !titleError.value && playableQuestions.value.length > 0);
const invalidSummary = computed(() =>
  invalidQuestions.value.map((question) => questionNumber(question.id)).join(", "),
);

function isPlayable(id: string) {
  return !invalidQuestions.value.some((question) => question.id === id);
}

async function launchRoom() {
  if (!canLaunch.value) return;
  await launch.run(async () => {
    await host.createRoom(quiz.value, playableQuestions.value);
    await host.goToPhase();
  });
}
</script>

<template>
  <div class="create-page">
    <UiTopbar solid>
      <template #start>
        <UiLogo to="/" />
        <UiBadge variant="on-dark">Новий квіз · чернетка збережена</UiBadge>
      </template>
      <template #end>
        <UiButton variant="on-dark" size="sm" to="/host/preview">Попередній перегляд</UiButton>
        <UiButton
          variant="success"
          :disabled="!canLaunch"
          :loading="launch.pending.value"
          @click="launchRoom"
        >
          <UiIcon name="play" />
          Запустити кімнату
        </UiButton>
      </template>
    </UiTopbar>

    <main class="create-page__main">
      <h1 class="sr-only">Редактор квізу</h1>
      <aside class="create-page__sidebar">
        <div class="create-page__sidebar-head">
          <h2 class="create-page__sidebar-title">Питання · {{ quiz.questions.length }}</h2>
          <UiBadge v-if="invalidQuestions.length" variant="error">
            {{ invalidQuestions.length }} не заповнено
          </UiBadge>
        </div>
        <nav class="create-page__list" aria-label="Список питань">
          <GameQuestionListItem
            v-for="(question, index) in quiz.questions"
            :key="question.id"
            :index="index + 1"
            :text="question.text || 'Нове питання'"
            :active="question.id === activeQuestion?.id"
            :invalid="!isPlayable(question.id)"
            @select="selectQuestion(question.id)"
          />
        </nav>
        <UiButton
          variant="ghost"
          class="create-page__add"
          :disabled="!canAddQuestion"
          @click="addQuestion"
        >
          <UiIcon name="plus" :stroke-width="2.5" />
          Додати питання
        </UiButton>
      </aside>

      <section class="create-page__editor">
        <UiAlert v-if="launch.error.value" variant="error">{{ launch.error.value }}</UiAlert>
        <UiCard flat class="create-page__meta">
          <UiField v-slot="{ id, describedBy }" label="Назва квізу" :error="titleError">
            <UiInput
              :id="id"
              v-model="quiz.title"
              :state="titleError ? 'error' : 'default'"
              :aria-describedby="describedBy"
              maxlength="80"
            />
          </UiField>
          <UiField v-slot="{ id }" label="Клас" note="· необов'язково">
            <UiInput
              :id="id"
              v-model="quiz.className"
              placeholder="Наприклад, 5-Б"
              maxlength="20"
            />
          </UiField>
        </UiCard>

        <UiCard v-if="activeQuestion" class="create-page__question">
          <div class="create-page__question-head">
            <UiBadge variant="brand" size="lg">
              Питання {{ activeIndex + 1 }} з {{ quiz.questions.length }}
            </UiBadge>
            <div class="create-page__question-actions">
              <UiButton
                variant="secondary"
                size="sm"
                icon-only
                class="create-page__icon-button"
                aria-label="Дублювати питання"
                :disabled="!canAddQuestion"
                @click="duplicateQuestion(activeQuestion.id)"
              >
                <UiIcon name="copy" :stroke-width="2.2" />
              </UiButton>
              <UiButton
                variant="secondary"
                size="sm"
                icon-only
                class="create-page__icon-button create-page__icon-button--danger"
                aria-label="Видалити питання"
                :disabled="quiz.questions.length <= 1"
                @click="removeQuestion(activeQuestion.id)"
              >
                <UiIcon name="trash" :stroke-width="2.2" />
              </UiButton>
            </div>
          </div>

          <UiField
            v-slot="{ id, describedBy }"
            label="Текст питання"
            :hint="`${activeQuestion.text.length} / ${QUESTION_MAX_LENGTH} символів`"
          >
            <UiTextarea
              :id="id"
              v-model="activeQuestion.text"
              class="create-page__question-text"
              :maxlength="QUESTION_MAX_LENGTH"
              :aria-describedby="describedBy"
              placeholder="Наприклад, яка планета найбільша?"
            />
          </UiField>

          <fieldset class="create-page__options">
            <legend class="create-page__label">Варіанти відповіді · позначте правильний</legend>
            <div class="create-page__options-grid">
              <GameAnswerOptionInput
                v-for="(color, index) in ANSWER_COLORS"
                :key="color"
                v-model:text="activeQuestion.options[index]"
                :correct="activeQuestion.correctIndex === index"
                :color="color"
                :label="`Варіант ${index + 1}`"
                :placeholder="index < 2 ? `Варіант ${index + 1}` : 'Необов\'язковий варіант'"
                @update:correct="setCorrectOption(activeQuestion, index, $event)"
              />
            </div>
          </fieldset>

          <div class="create-page__time">
            <span class="create-page__label">Час на відповідь</span>
            <UiSegmented
              v-model="activeQuestion.timeLimit"
              label="Час на відповідь"
              :options="TIME_OPTIONS"
            />
          </div>
        </UiCard>

        <UiAlert v-if="invalidQuestions.length" variant="warning">
          Питання {{ invalidSummary }} ще не готові: потрібні текст, щонайменше два варіанти і
          позначена правильна відповідь. Кімнату можна запустити, але ці питання буде пропущено.
        </UiAlert>
      </section>
    </main>
  </div>
</template>

<style lang="scss" scoped>
.create-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--c-bg-app);

  &__main {
    display: grid;
    grid-template-columns: 300px minmax(0, 1fr);
    gap: var(--s-6);
    width: 100%;
    max-width: 1280px;
    margin: 0 auto;
    padding: var(--s-6) var(--gutter) var(--s-12);
  }

  &__sidebar {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }

  &__sidebar-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-2);
  }

  &__sidebar-title {
    font: var(--fw-xbold) 18px / 1.3 var(--font);
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
  }

  &__add {
    justify-content: flex-start;
    border: 2px dashed var(--c-n-300);
  }

  &__editor {
    display: flex;
    flex-direction: column;
    gap: var(--s-5);
    min-width: 0;
  }

  &__meta {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: var(--s-4);
  }

  &__question {
    display: flex;
    flex-direction: column;
    gap: var(--s-5);
  }

  &__question-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  &__question-actions {
    display: flex;
    gap: var(--s-2);
  }

  &__icon-button {
    box-shadow:
      var(--sh-press),
      0 0 0 1px var(--c-n-200);

    &--danger {
      --button-fg: var(--c-a-red-hover);
    }
  }

  &__question-text {
    min-height: 96px;
    font-size: 22px;
    font-weight: var(--fw-xbold);
  }

  &__options {
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
    min-width: 0;
    border: 0;
  }

  &__label {
    padding: 0;
    color: var(--c-n-800);
    font: var(--fw-bold) var(--fs-sm) / 1.3 var(--font);
  }

  &__options-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--s-3);
  }

  &__time {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s-4);
  }

  @include media-down($lg) {
    &__main {
      grid-template-columns: 1fr;
    }

    &__list {
      flex-direction: row;
      padding-bottom: var(--s-2);
      overflow-x: auto;

      > * {
        min-width: 220px;
      }
    }
  }

  @include media-down($md) {
    &__options-grid {
      grid-template-columns: 1fr;
    }

    &__question-text {
      font-size: var(--fs-lg);
    }
  }
}
</style>
