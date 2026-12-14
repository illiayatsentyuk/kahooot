<script setup lang="ts">
import { ANSWER_COLORS } from "~/types/game";

definePageMeta({ middleware: "player-session" });
useSeoMeta({ title: "Питання · Kvizo" });

const player = usePlayerGame();
const { view, state, me, fullName, color, currentQuestion, questionNumber, questionCount } = player;
const action = useGameAction();
const remaining = useDeadlineCountdown(
  () => view.value?.deadline ?? null,
  () => state.value.clockOffset,
);

function selectAnswer(optionIndex: number) {
  return action.run(() => player.answer(optionIndex));
}
</script>

<template>
  <GamePlayerScreen flush>
    <template #top>
      <UiBadge variant="on-dark">{{ questionNumber }} / {{ questionCount }}</UiBadge>
      <GameTimer
        v-if="currentQuestion"
        :remaining="remaining"
        :total="currentQuestion.timeLimit"
        size="sm"
        class="player-question__timer"
      />
      <span>Обери відповідь</span>
    </template>

    <div class="player-question__card-wrap">
      <UiAlert v-if="action.error.value" variant="error" class="player-question__error">
        {{ action.error.value }}
      </UiAlert>
      <UiCard as="h1" flat class="player-question__card">{{ currentQuestion?.text }}</UiCard>
    </div>

    <GamePlayerAnswerGrid v-if="currentQuestion">
      <template v-for="(option, index) in currentQuestion.options" :key="index">
        <GameAnswerTile
          v-if="option.trim()"
          :color="ANSWER_COLORS[index]!"
          :text="option"
          layout="tile"
          :disabled="action.pending.value || remaining === 0"
          @select="selectAnswer(index)"
        />
      </template>
    </GamePlayerAnswerGrid>

    <template #bottom>
      <GamePlayerIdentity :name="fullName" :color="color" />
      <GameScore :value="me?.score ?? 0" />
    </template>
  </GamePlayerScreen>
</template>

<style lang="scss" scoped>
.player-question {
  &__timer {
    width: 44px;
    height: 44px;

    :deep(.timer__value) {
      font-size: 18px;
    }
  }

  &__card-wrap {
    width: 100%;
    max-width: 900px;
    margin: 0 auto;
    padding: 12px 12px 0;
  }

  &__error {
    margin-bottom: 12px;
  }

  &__card {
    padding: 14px var(--s-4);
    font: var(--fw-xbold) var(--fs-lg) / 1.3 var(--font);
    text-align: center;

    @include media-down($lg) {
      font-size: var(--fs-h4);
    }

    @include media-down($md) {
      font-size: var(--fs-lg);
    }
  }
}
</style>
