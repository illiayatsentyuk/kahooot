<script setup lang="ts">
import { ANSWER_COLORS } from "~/types/game";

definePageMeta({ middleware: "player-session" });
useSeoMeta({ title: "Відповідь прийнято · Kvizo" });

const player = usePlayerGame();
const {
  me,
  fullName,
  color,
  currentQuestion,
  questionNumber,
  questionCount,
  playerCount,
  answeredCount,
} = player;

const selectedIndex = computed(() => me.value?.selectedIndex ?? null);
const selectedColor = computed(() => ANSWER_COLORS[selectedIndex.value ?? 0]!);
const selectedText = computed(() =>
  selectedIndex.value === null ? "" : (currentQuestion.value?.options[selectedIndex.value] ?? ""),
);
</script>

<template>
  <GamePlayerScreen tone="stage" centered>
    <template #top>
      <UiBadge variant="on-dark">{{ questionNumber }} / {{ questionCount }}</UiBadge>
      <span>Відповідь прийнято</span>
    </template>

    <span :class="['player-waiting__choice', `player-waiting__choice--${selectedColor}`]">
      <GameAnswerShape :color="selectedColor" class="player-waiting__shape" />
    </span>
    <span class="player-waiting__answer">{{ selectedText }}</span>
    <h1 class="player-waiting__title">Відповідь прийнято!</h1>
    <p class="player-waiting__text">Чекаємо на інших учнів…</p>
    <div class="player-waiting__progress">
      <UiProgress :value="answeredCount" :max="playerCount" label="Скільки учнів відповіли" />
      <span class="player-waiting__progress-label"
        >Відповіли {{ answeredCount }} з {{ playerCount }}</span
      >
    </div>

    <template #bottom>
      <GamePlayerIdentity :name="fullName" :color="color" />
      <GameScore :value="me?.score ?? 0" />
    </template>
  </GamePlayerScreen>
</template>

<style lang="scss" scoped>
.player-waiting {
  &__choice {
    display: grid;
    place-items: center;
    width: 128px;
    height: 128px;
    border-radius: var(--r-xl);
    background: var(--c-a-red);
    color: #fff;
    box-shadow: inset 0 -6px 0 rgb(0 0 0 / 24%);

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

  &__shape {
    width: 64px;
    height: 64px;
  }

  &__answer {
    font: var(--fw-xbold) var(--fs-lg) / 1.2 var(--font);
  }

  &__title {
    font: var(--fw-black) 28px / 1.2 var(--font);
  }

  &__text {
    color: var(--c-text-on-dark-muted);
    font: var(--fw-semi) var(--fs-md) / 1.5 var(--font);
  }

  &__progress {
    display: flex;
    flex-direction: column;
    gap: var(--s-2);
    width: 100%;
    max-width: 260px;
  }

  &__progress-label {
    color: var(--c-text-on-dark-muted);
    font: var(--fw-bold) 13px / 1.2 var(--font);
  }
}
</style>
