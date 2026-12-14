<script setup lang="ts">
definePageMeta({ middleware: "host-session" });
useSeoMeta({ title: "Лобі · Kvizo" });

const COPIED_RESET_MS = 2000;
const NEW_PLAYER_HIGHLIGHT_MS = 2500;

const host = useHostGame();
const { view, players, joinUrl } = host;
const timers = useTimers();
const action = useGameAction();
const isLinkCopied = ref(false);
const newPlayerIds = ref(new Set<string>());

const isJoinClosed = computed(() => view.value?.isJoinClosed ?? false);
const subtitle = computed(() =>
  [view.value?.title, view.value?.className, `${view.value?.questionCount ?? 0} питань`]
    .filter(Boolean)
    .join(" · "),
);
const playerChips = computed(() =>
  [...players.value].reverse().map((player) => ({
    ...player,
    status: !player.connected
      ? ("offline" as const)
      : newPlayerIds.value.has(player.id)
        ? ("new" as const)
        : ("online" as const),
  })),
);

// Highlight players who join while the lobby is open, not the ones already there.
watch(
  () => players.value.map((player) => player.id),
  (ids, previousIds) => {
    if (!previousIds) return;
    const known = new Set(previousIds);
    for (const id of ids.filter((candidate) => !known.has(candidate))) {
      newPlayerIds.value = new Set(newPlayerIds.value).add(id);
      timers.after(NEW_PLAYER_HIGHLIGHT_MS, () => {
        const next = new Set(newPlayerIds.value);
        next.delete(id);
        newPlayerIds.value = next;
      });
    }
  },
  { immediate: true },
);

async function copyLink() {
  try {
    await navigator.clipboard.writeText(joinUrl.value);
    isLinkCopied.value = true;
    timers.after(COPIED_RESET_MS, () => (isLinkCopied.value = false));
  } catch (error) {
    console.error("Could not copy the join link to the clipboard.", error);
  }
}

function toggleJoin() {
  return action.run(() => host.setJoinClosed(!isJoinClosed.value));
}

function kickPlayer(playerId: string) {
  return action.run(() => host.kickPlayer(playerId));
}

function startGame() {
  return action.run(() => host.startGame());
}
</script>

<template>
  <UiStage>
    <UiTopbar>
      <template #start>
        <UiLogo />
        <UiBadge variant="on-dark">{{ subtitle }}</UiBadge>
      </template>
      <template #end>
        <UiButton variant="on-dark" size="sm" @click="toggleJoin">
          <UiIcon name="lock" :stroke-width="2.2" />
          {{ isJoinClosed ? "Відкрити вхід" : "Закрити вхід" }}
        </UiButton>
        <UiButton
          variant="secondary"
          :disabled="players.length === 0"
          :loading="action.pending.value"
          @click="startGame"
        >
          Почати гру
          <UiIcon name="arrow-right" :stroke-width="2.5" />
        </UiButton>
      </template>
    </UiTopbar>

    <main class="lobby-page">
      <GameJoinCode
        :pin="view?.pin ?? ''"
        :join-url="joinUrl"
        :copied="isLinkCopied"
        @copy-link="copyLink"
      />

      <section class="lobby-page__players" aria-labelledby="lobby-players-title">
        <div class="lobby-page__head">
          <div class="lobby-page__heading">
            <h2 id="lobby-players-title" class="lobby-page__title">
              {{ isJoinClosed ? "Вхід закрито" : "Чекаємо на учнів…" }}
            </h2>
            <span class="lobby-page__hint">Натисніть на ім'я, щоб видалити учня з кімнати.</span>
          </div>
          <div class="lobby-page__count">
            <UiIcon name="users" :size="24" :stroke-width="2.2" />
            <span class="lobby-page__count-value">{{ players.length }}</span>
            <span class="lobby-page__count-label">учнів</span>
          </div>
        </div>

        <UiAlert v-if="action.error.value" variant="error">{{ action.error.value }}</UiAlert>
        <ul v-if="playerChips.length" class="lobby-page__list" aria-live="polite">
          <li v-for="player in playerChips" :key="player.id">
            <GamePlayerChip
              :name="player.name"
              :color="player.color"
              :status="player.status"
              @remove="kickPlayer(player.id)"
            />
          </li>
        </ul>
        <p v-else class="lobby-page__empty">Поки що нікого немає. Покажіть класу QR-код або PIN.</p>
      </section>
    </main>
  </UiStage>
</template>

<style lang="scss" scoped>
.lobby-page {
  display: grid;
  flex: 1;
  grid-template-columns: minmax(0, 400px) minmax(0, 1fr);
  align-items: start;
  gap: var(--s-8);
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: var(--s-4) var(--gutter) var(--s-8);

  &__players {
    display: flex;
    flex-direction: column;
    gap: var(--s-5);
    min-width: 0;
  }

  &__head {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--s-4);
  }

  &__heading {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  &__title {
    font: var(--fw-black) var(--fs-h2) / 1.1 var(--font);
  }

  &__hint,
  &__empty {
    color: var(--c-text-on-dark-muted);
    font: var(--fw-med) 15px / 1.4 var(--font);
  }

  &__count {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 18px;
    border-radius: var(--r-pill);
    background: rgb(0 0 0 / 20%);
  }

  &__count-value {
    font: var(--fw-black) 28px / 1 var(--font);
    font-variant-numeric: tabular-nums;
  }

  &__count-label {
    font: var(--fw-semi) 14px / 1 var(--font);
    opacity: 0.82;
  }

  &__list {
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    gap: var(--s-3);
  }

  @include media-down($lg) {
    grid-template-columns: 1fr;
    align-content: start;
  }
}
</style>
