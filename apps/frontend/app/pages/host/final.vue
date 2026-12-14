<script setup lang="ts">
definePageMeta({ middleware: "host-session" });
useSeoMeta({ title: "Підсумки гри · Kvizo" });

const COLLAPSED_ROWS = 10;

const host = useHostGame();
const { view, questionCount, leaderboard, podium } = host;

const showAllPlayers = ref(false);
const visibleRows = computed(() =>
  showAllPlayers.value ? leaderboard.value : leaderboard.value.slice(0, COLLAPSED_ROWS),
);
const subtitle = computed(() =>
  [
    view.value?.title,
    view.value?.className,
    `${view.value?.playerCount ?? 0} учнів`,
    `${questionCount.value} питань`,
  ]
    .filter(Boolean)
    .join(" · "),
);

function downloadCsv() {
  // The BOM makes Excel read the Cyrillic names as UTF-8.
  const blob = new Blob(["\uFEFF", host.buildResultsCsv()], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${view.value?.title || "kvizo"}-результати.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function startNewGame() {
  host.reset();
  return navigateTo("/host/create");
}
</script>

<template>
  <UiStage>
    <UiTopbar>
      <template #start>
        <UiLogo />
        <UiBadge variant="on-dark" size="lg">Гру завершено</UiBadge>
      </template>
      <template #end>
        <UiButton variant="on-dark" size="sm" @click="downloadCsv">
          <UiIcon name="download" />
          Завантажити CSV
        </UiButton>
        <UiButton variant="secondary" @click="startNewGame">Нова гра</UiButton>
      </template>
    </UiTopbar>

    <main class="final-page">
      <div class="final-page__head">
        <h1 class="final-page__title">Підсумки гри</h1>
        <span class="final-page__subtitle">{{ subtitle }}</span>
      </div>

      <GamePodium :entries="podium" />

      <GameLeaderboard
        :rows="visibleRows"
        :columns="['correct', 'total']"
        :labels="{ total: 'Бали' }"
        size="lg"
        caption="Фінальна таблиця"
      />
      <UiButton
        v-if="leaderboard.length > COLLAPSED_ROWS"
        variant="on-dark"
        size="sm"
        class="final-page__toggle"
        @click="showAllPlayers = !showAllPlayers"
      >
        {{ showAllPlayers ? "Згорнути" : `Показати всіх ${leaderboard.length} учнів` }}
      </UiButton>
    </main>
  </UiStage>
</template>

<style lang="scss" scoped>
.final-page {
  display: flex;
  flex-direction: column;
  gap: var(--s-6);
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
  padding: var(--s-4) var(--gutter) var(--s-10);

  &__head {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    text-align: center;
  }

  &__title {
    font: var(--fw-black) var(--fs-h1) / 1.1 var(--font);
  }

  &__subtitle {
    font: var(--fw-semi) 16px / 1.4 var(--font);
    opacity: 0.85;
  }

  &__toggle {
    align-self: center;
  }
}
</style>
