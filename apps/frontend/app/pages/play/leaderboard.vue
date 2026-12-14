<script setup lang="ts">
definePageMeta({ middleware: "player-session" });
useSeoMeta({ title: "Таблиця результатів · Kvizo" });

const VISIBLE_ROWS = 6;

const player = usePlayerGame();
const { questionNumber, questionCount, isLastQuestion, playerCount, place, placeDelta } = player;
const { leaderboard, pointsToNextPlace } = player;

/** Top rows plus the current player's row when they are below the cut. */
const visibleRows = computed(() => {
  const top = leaderboard.value.slice(0, VISIBLE_ROWS);
  if (top.some((row) => row.isMe)) return top;
  const me = leaderboard.value.find((row) => row.isMe);
  return me ? [...top.slice(0, VISIBLE_ROWS - 1), me] : top;
});

const deltaText = computed(() => {
  const positions = Math.abs(placeDelta.value);
  if (placeDelta.value === 0) return `без змін · з ${playerCount.value} учнів`;
  return `на ${positions} ${positions === 1 ? "позицію" : "позиції"} · з ${playerCount.value} учнів`;
});
</script>

<template>
  <GamePlayerScreen>
    <template #hero>
      <UiStage compact class="player-board__hero">
        <div class="player-board__hero-top">
          <UiLogo class="player-board__logo" />
          <UiBadge variant="on-dark"
            >Після питання {{ questionNumber }} / {{ questionCount }}</UiBadge
          >
        </div>
        <span class="player-board__label">Твоє місце</span>
        <span class="player-board__place">{{ place }}</span>
        <span
          :class="[
            'player-board__delta',
            {
              'player-board__delta--up': placeDelta > 0,
              'player-board__delta--down': placeDelta < 0,
            },
          ]"
        >
          <UiIcon v-if="placeDelta > 0" name="caret-up" :size="16" />
          <UiIcon v-else-if="placeDelta < 0" name="caret-down" :size="16" />
          {{ deltaText }}
        </span>
      </UiStage>
    </template>

    <h2 class="player-board__title">Таблиця результатів</h2>
    <GameLeaderboard
      :rows="visibleRows"
      :columns="['round', 'total']"
      :labels="{ place: '#', round: 'Раунд', total: 'Бали' }"
      class="player-board__table"
    />
    <p class="player-board__note">
      <template v-if="pointsToNextPlace > 0">
        До {{ place - 1 }} місця — {{ formatScore(pointsToNextPlace) }} балів.
      </template>
      {{ isLastQuestion ? "Зараз будуть підсумки!" : "Чекаємо на наступне питання…" }}
    </p>
  </GamePlayerScreen>
</template>

<style lang="scss" scoped>
.player-board {
  &__hero {
    align-items: center;
    gap: 14px;
    padding: var(--s-4) var(--s-4) var(--s-6);
    text-align: center;
  }

  &__hero-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    max-width: 640px;
  }

  &__logo {
    font-size: 20px;
  }

  &__label {
    color: var(--c-text-on-dark-muted);
    font: var(--fw-semi) var(--fs-sm) / 1.3 var(--font);
  }

  &__place {
    font: var(--fw-black) 64px / 1 var(--font);
    font-variant-numeric: tabular-nums;
  }

  &__delta {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    color: var(--c-text-on-dark-muted);
    font: var(--fw-bold) 15px / 1 var(--font);

    &--up {
      color: #9be7b0;
    }

    &--down {
      color: #ffb3c2;
    }
  }

  &__title {
    font: var(--fw-xbold) var(--fs-lg) / 1.3 var(--font);
  }

  &__table {
    box-shadow: var(--sh-1);
  }

  &__note {
    color: var(--c-text-muted);
    font: var(--fw-semi) var(--fs-sm) / 1.4 var(--font);
    text-align: center;
  }
}
</style>
