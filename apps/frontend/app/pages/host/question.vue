<script setup lang="ts">
definePageMeta({ middleware: "host-session" });
useSeoMeta({ title: "Питання · Kvizo" });

const host = useHostGame();
const { view, state, currentQuestion, questionNumber, questionCount, answeredCount, players } =
  host;
const action = useGameAction();
const remaining = useDeadlineCountdown(
  () => view.value?.deadline ?? null,
  () => state.value.clockOffset,
);

function skipQuestion() {
  return action.run(() => host.skipQuestion());
}
</script>

<template>
  <UiStage>
    <UiTopbar>
      <template #start>
        <UiLogo />
        <UiBadge variant="on-dark" size="lg"
          >Питання {{ questionNumber }} / {{ questionCount }}</UiBadge
        >
      </template>
      <template #end>
        <UiBadge variant="on-dark">PIN {{ formatPin(view?.pin ?? "") }}</UiBadge>
        <UiButton variant="on-dark" size="sm" @click="skipQuestion">
          Пропустити
          <UiIcon name="skip" :stroke-width="2.5" />
        </UiButton>
      </template>
    </UiTopbar>

    <UiProgress
      class="question-page__progress"
      :value="questionNumber"
      :max="questionCount"
      label="Прогрес гри"
    />

    <GameHostQuestionStage
      v-if="currentQuestion"
      :question="currentQuestion"
      :remaining="remaining"
      :answered="answeredCount"
      :player-count="players.length"
    />
  </UiStage>
</template>

<style lang="scss" scoped>
.question-page__progress {
  height: 6px;
  margin: 0 var(--gutter);
}
</style>
