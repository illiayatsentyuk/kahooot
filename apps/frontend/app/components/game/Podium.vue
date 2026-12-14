<script setup lang="ts">
import type { PodiumEntry } from "~/types/game";

/** Top three players, shown in 2 · 1 · 3 order with the winner in the middle. */
const props = defineProps<{ entries: PodiumEntry[] }>();

const DISPLAY_ORDER = [1, 0, 2];

const places = computed(() =>
  DISPLAY_ORDER.flatMap((index) => {
    const entry = props.entries[index];
    return entry ? [{ ...entry, place: index + 1 }] : [];
  }),
);
</script>

<template>
  <ol class="podium">
    <li
      v-for="entry in places"
      :key="entry.place"
      :class="['podium__item', { 'podium__item--winner': entry.place === 1 }]"
    >
      <GamePlaceBadge :place="entry.place" :size="entry.place === 1 ? 'xl' : 'lg'" />
      <b class="podium__name">{{ entry.name }}</b>
      <span class="podium__score">{{ formatScore(entry.score) }}</span>
      <span class="podium__correct">
        {{ entry.correctCount }} з {{ entry.questionCount }} правильно
      </span>
    </li>
  </ol>
</template>

<style lang="scss" scoped>
.podium {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--s-4);

  &__item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--s-2);
    padding: var(--s-5) var(--s-4);
    border-radius: var(--r-lg);
    background: rgb(255 255 255 / 10%);
    text-align: center;

    &--winner {
      background: rgb(242 183 5 / 20%);
      outline: 2px solid var(--c-gold);
      outline-offset: -2px;

      .podium__name {
        font-size: 20px;
      }

      .podium__score {
        font-size: 30px;
      }
    }
  }

  &__name {
    font: var(--fw-xbold) 18px / 1.25 var(--font);
  }

  &__score {
    font: var(--fw-black) 24px / 1 var(--font);
  }

  &__correct {
    font: var(--fw-semi) 13px / 1.2 var(--font);
    opacity: 0.8;
  }

  @include media-down($md) {
    gap: var(--s-2);

    &__item {
      padding: var(--s-4) var(--s-2);
    }
  }
}
</style>
