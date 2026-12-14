<script setup lang="ts">
import { ANSWER_COLORS } from "~/types/game";
import type { IconName } from "~/types/ui";

definePageMeta({ middleware: "player-session" });
useSeoMeta({ title: "Результат · Kvizo" });

/** How long the result stays before the leaderboard; the host decides when to move on. */
const RESULT_SCREEN_MS = 4000;

const RESULT_VIEW = {
  correct: { tone: "success", icon: "check", title: "Правильно!" },
  wrong: { tone: "error", icon: "close", title: "Неправильно" },
  timeout: { tone: "error", icon: "clock", title: "Час вийшов" },
} as const satisfies Record<string, { tone: string; icon: IconName; title: string }>;

const player = usePlayerGame();
const {
  me,
  fullName,
  color,
  currentQuestion,
  correctIndex,
  questionNumber,
  questionCount,
  place,
  pointsToNextPlace,
} = player;
const timers = useTimers();

const view = computed(() => RESULT_VIEW[me.value?.lastResult ?? "timeout"]);
const isCorrect = computed(() => me.value?.lastResult === "correct");
const correctColor = computed(() => ANSWER_COLORS[correctIndex.value ?? 0]!);
const correctText = computed(() =>
  correctIndex.value === null ? "" : (currentQuestion.value?.options[correctIndex.value] ?? ""),
);

onMounted(() => timers.after(RESULT_SCREEN_MS, () => player.showLeaderboard()));
</script>

<template>
  <GamePlayerScreen :tone="view.tone" centered>
    <template #top>
      <UiBadge variant="on-dark">{{ questionNumber }} / {{ questionCount }}</UiBadge>
      <span>Результат</span>
    </template>

    <GameResultIcon
      :name="view.icon"
      :class="['player-result__icon', `player-result__icon--${view.tone}`]"
    />
    <h1 class="player-result__title">{{ view.title }}</h1>

    <template v-if="isCorrect">
      <GameScore :value="me?.roundScore ?? 0" prefix="+" variant="hero" />
      <UiBadge v-if="(me?.streak ?? 0) >= 2" variant="on-dark" size="lg">
        Серія відповідей: {{ me?.streak }}
      </UiBadge>
    </template>
    <template v-else>
      <div class="player-result__correct">
        <span class="player-result__correct-label">Правильна відповідь</span>
        <span :class="['player-result__answer', `player-result__answer--${correctColor}`]">
          <GameAnswerShape :color="correctColor" class="player-result__answer-shape" />
          {{ correctText }}
        </span>
      </div>
      <UiBadge v-if="me?.brokenStreak" variant="on-dark" size="lg">Серію перервано</UiBadge>
    </template>

    <p class="player-result__place">
      Ти на <b>{{ place }} місці</b>
      <template v-if="!isCorrect && pointsToNextPlace > 0">
        · {{ formatScore(pointsToNextPlace) }} балів до {{ place - 1 }}-го
      </template>
    </p>

    <template #bottom>
      <GamePlayerIdentity :name="fullName" :color="color" />
      <GameScore :value="me?.score ?? 0" />
    </template>
  </GamePlayerScreen>
</template>

<style lang="scss" scoped>
.player-result {
  &__icon {
    background: #fff;

    &--success {
      color: var(--c-success);
    }

    &--error {
      color: var(--c-error);
    }
  }

  &__title {
    font: var(--fw-black) 34px / 1.1 var(--font);
  }

  &__correct {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--s-2);
  }

  &__correct-label {
    color: rgb(255 255 255 / 88%);
    font: var(--fw-semi) var(--fs-sm) / 1.3 var(--font);
  }

  &__answer {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 10px var(--s-4);
    border-radius: var(--r-sm);
    background: var(--c-a-red);
    font: var(--fw-xbold) var(--fs-lg) / 1 var(--font);
    box-shadow: var(--sh-press);

    &--blue {
      background: var(--c-a-blue);
    }

    &--amber {
      background: var(--c-a-amber);
    }

    &--green {
      background: var(--c-a-green);
    }
  }

  &__answer-shape {
    width: 22px;
    height: 22px;
  }

  &__place {
    font: var(--fw-bold) 17px / 1.4 var(--font);

    b {
      font-weight: var(--fw-black);
    }
  }
}
</style>
