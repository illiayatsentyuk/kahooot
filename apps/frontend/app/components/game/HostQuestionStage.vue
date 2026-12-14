<script setup lang="ts">
import { ANSWER_COLORS, type QuizQuestion } from "~/types/game";

/** Middle and bottom of the host's question screen: timer, question, answer counter and options. */
defineProps<{
  question: QuizQuestion;
  remaining: number;
  answered: number;
  playerCount: number;
  paused?: boolean;
}>();
</script>

<template>
  <div class="host-question">
    <div class="host-question__middle">
      <div class="host-question__side host-question__side--start">
        <GameTimer :remaining="remaining" :total="question.timeLimit" :paused="paused" />
      </div>
      <GameQuestionCard class="host-question__card">{{ question.text }}</GameQuestionCard>
      <div class="host-question__side host-question__side--end">
        <GameAnswerCounter :answered="answered" :total="playerCount" />
      </div>
    </div>

    <GameHostAnswerGrid>
      <template v-for="(option, index) in question.options" :key="index">
        <GameAnswerTile v-if="option.trim()" :color="ANSWER_COLORS[index]!" :text="option" static />
      </template>
    </GameHostAnswerGrid>
  </div>
</template>

<style lang="scss" scoped>
.host-question {
  display: flex;
  flex: 1;
  flex-direction: column;

  &__middle {
    display: grid;
    flex: 1;
    grid-template-columns: 140px minmax(0, 1fr) 140px;
    align-items: center;
    gap: var(--s-6);
    width: 100%;
    max-width: 1440px;
    margin: 0 auto;
    padding: var(--s-4) var(--gutter);
  }

  &__side {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  @include media-down($lg) {
    &__middle {
      flex: none;
      grid-template-columns: 112px minmax(0, 1fr) 112px;
      gap: var(--s-4);
      padding-block: var(--s-6);
    }
  }

  @include media-down($md) {
    &__middle {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-content: start;
      gap: var(--s-3);
      padding: var(--s-3) var(--gutter);
    }

    &__card {
      grid-column: 1 / -1;
      grid-row: 1;
    }

    &__side--start {
      justify-self: start;
    }

    &__side--end {
      justify-self: end;
    }
  }
}
</style>
