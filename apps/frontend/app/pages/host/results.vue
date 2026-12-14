<script setup lang="ts">
import { ANSWER_COLORS } from "~/types/game";

definePageMeta({ middleware: "host-session" });
useSeoMeta({ title: "Результати раунду · Kvizo" });

const COLLAPSED_ROWS = 8;

const host = useHostGame();
const {
  currentQuestion,
  questionNumber,
  questionCount,
  isLastQuestion,
  distribution,
  correctDistributionIndex,
  roundSummary,
  leaderboard,
} = host;

const action = useGameAction();
const showAllPlayers = ref(false);
const visibleRows = computed(() =>
  showAllPlayers.value ? leaderboard.value : leaderboard.value.slice(0, COLLAPSED_ROWS),
);
const correctColor = computed(() => {
  const index = host.view.value?.correctIndex;
  return index === null || index === undefined ? undefined : ANSWER_COLORS[index];
});
const correctText = computed(() => {
  const index = host.view.value?.correctIndex;
  if (index === null || index === undefined) return "";
  return currentQuestion.value?.options[index] ?? "";
});

function nextQuestion() {
  return action.run(() => host.nextQuestion());
}

function endGame() {
  return action.run(() => host.endGame());
}
</script>

<template>
  <UiStage>
    <UiTopbar>
      <template #start>
        <UiLogo />
        <UiBadge variant="on-dark" size="lg">
          Питання {{ questionNumber }} / {{ questionCount }} · результати
        </UiBadge>
      </template>
      <template #end>
        <UiButton v-if="!isLastQuestion" variant="on-dark" size="sm" @click="endGame">
          Завершити гру
        </UiButton>
        <UiButton variant="secondary" :loading="action.pending.value" @click="nextQuestion">
          {{ isLastQuestion ? "Підсумки гри" : "Наступне питання" }}
          <UiIcon name="arrow-right" :stroke-width="2.5" />
        </UiButton>
      </template>
    </UiTopbar>

    <UiAlert v-if="action.error.value" variant="error" class="results-page__error">
      {{ action.error.value }}
    </UiAlert>
    <main class="results-page">
      <UiCard as="section" class="results-page__answers">
        <div class="results-page__question">
          <UiBadge variant="brand" class="results-page__badge">Як відповів клас</UiBadge>
          <h1 class="results-page__question-text">{{ currentQuestion?.text }}</h1>
        </div>
        <GameAnswerDistribution :items="distribution" :correct-index="correctDistributionIndex" />
        <GameAnswerTile
          v-if="correctColor"
          :color="correctColor"
          :text="correctText"
          state="correct"
          static
          class="results-page__correct"
        />
        <GameRoundSummary v-bind="roundSummary" />
      </UiCard>

      <section class="results-page__board" aria-labelledby="results-board-title">
        <div class="results-page__board-head">
          <h2 id="results-board-title" class="results-page__board-title">Таблиця результатів</h2>
          <span class="results-page__board-note">
            Після {{ questionNumber }} з {{ questionCount }} питань
          </span>
        </div>
        <GameLeaderboard :rows="visibleRows" />
        <UiButton
          v-if="leaderboard.length > COLLAPSED_ROWS"
          variant="on-dark"
          size="sm"
          class="results-page__toggle"
          @click="showAllPlayers = !showAllPlayers"
        >
          {{ showAllPlayers ? "Згорнути" : `Показати всіх ${leaderboard.length} учнів` }}
        </UiButton>
      </section>
    </main>
  </UiStage>
</template>

<style lang="scss" scoped>
.results-page__error {
  margin: 0 var(--gutter);
}

.results-page {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  align-items: start;
  gap: var(--s-6);
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: var(--s-4) var(--gutter) var(--s-8);

  &__answers {
    display: flex;
    flex-direction: column;
    gap: var(--s-5);
  }

  &__question {
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
  }

  &__badge {
    align-self: flex-start;
  }

  &__question-text {
    font: var(--fw-xbold) 24px / 1.3 var(--font);
  }

  &__correct {
    min-height: 72px;
  }

  &__board {
    display: flex;
    flex-direction: column;
    gap: var(--s-4);
    min-width: 0;
  }

  &__board-head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px;
  }

  &__board-title {
    font: var(--fw-black) var(--fs-h2) / 1.1 var(--font);
  }

  &__board-note {
    font: var(--fw-semi) 14px / 1.3 var(--font);
    opacity: 0.85;
  }

  &__toggle {
    align-self: center;
  }

  @include media-down($lg) {
    grid-template-columns: 1fr;
  }
}
</style>
