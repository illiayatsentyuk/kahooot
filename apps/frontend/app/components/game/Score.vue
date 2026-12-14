<script setup lang="ts">
withDefaults(
  defineProps<{
    value: number;
    /** `pill` for the player's bottom bar, `hero` for result screens. */
    variant?: "pill" | "hero";
    /** Prefix shown before the number, e.g. "+" for points just earned. */
    prefix?: string;
  }>(),
  { variant: "pill", prefix: "" },
);
</script>

<template>
  <span :class="['score', `score--${variant}`]">{{ prefix }}{{ formatScore(value) }}</span>
</template>

<style lang="scss" scoped>
.score {
  font-variant-numeric: tabular-nums;

  &--pill {
    padding: 8px 14px;
    border-radius: var(--r-sm);
    background: var(--c-n-900);
    color: #fff;
    font: var(--fw-xbold) var(--fs-md) / 1 var(--font);
  }

  &--hero {
    padding: var(--s-3) var(--s-6);
    border-radius: var(--r-md);
    background: rgb(0 0 0 / 18%);
    font: var(--fw-black) 40px / 1 var(--font);
  }
}
</style>
