<script setup lang="ts">
definePageMeta({ middleware: "player-session" });
useSeoMeta({ title: "Фінал · Kvizo" });

const PODIUM_SIZE = 3;

const player = usePlayerGame();
const { me, questionCount, playerCount, place, leaderboard } = player;

/** Top three plus the current player's row. */
const visibleRows = computed(() => {
  const top = leaderboard.value.slice(0, PODIUM_SIZE);
  const ownRow = leaderboard.value.find((row) => row.isMe);
  return ownRow && !top.includes(ownRow) ? [...top, ownRow] : top;
});

async function playAgain() {
  await player.leave();
  await navigateTo("/");
}
</script>

<template>
  <GamePlayerScreen tone="stage">
    <template #top>
      <UiLogo class="player-final__logo" />
      <span>Гру завершено</span>
    </template>

    <div class="player-final">
      <span class="player-final__label">Твій результат</span>
      <span class="player-final__place">{{ place }}</span>
      <h1 class="player-final__title">{{ place }} місце з {{ playerCount }}</h1>

      <dl class="player-final__stats">
        <div class="player-final__stat">
          <dt class="player-final__stat-label">правильних</dt>
          <dd class="player-final__stat-value">
            {{ me?.correctCount ?? 0 }} / {{ questionCount }}
          </dd>
        </div>
        <div class="player-final__stat">
          <dt class="player-final__stat-label">балів</dt>
          <dd class="player-final__stat-value">{{ formatScore(me?.score ?? 0) }}</dd>
        </div>
      </dl>

      <GameLeaderboard
        :rows="visibleRows"
        :columns="['total']"
        :labels="{ place: '#', total: 'Бали' }"
        caption="Фінальна таблиця"
        class="player-final__table"
      />

      <p class="player-final__text">Дякуємо за гру! Нову гру запустить учитель.</p>
      <UiButton variant="on-dark" size="sm" @click="playAgain">Приєднатися до іншої гри</UiButton>
    </div>
  </GamePlayerScreen>
</template>

<style lang="scss" scoped>
.player-final {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s-4);
  text-align: center;

  &__logo {
    font-size: 20px;
  }

  &__label,
  &__text {
    color: var(--c-text-on-dark-muted);
    font: var(--fw-semi) var(--fs-sm) / 1.45 var(--font);
  }

  &__place {
    display: grid;
    place-items: center;
    width: 120px;
    height: 120px;
    border-radius: 50%;
    background: rgb(255 255 255 / 14%);
    font: var(--fw-black) 48px / 1 var(--font);
  }

  &__title {
    font: var(--fw-black) 26px / 1.2 var(--font);
  }

  &__stats {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    width: 100%;
  }

  &__stat {
    display: flex;
    flex-direction: column-reverse;
    gap: 6px;
    padding: 14px;
    border-radius: var(--r-md);
    background: rgb(255 255 255 / 12%);
  }

  &__stat-value {
    font: var(--fw-black) 26px / 1 var(--font);
  }

  &__stat-label {
    color: var(--c-text-on-dark-muted);
    font: var(--fw-semi) 13px / 1.3 var(--font);
  }

  &__table {
    text-align: left;
  }
}
</style>
