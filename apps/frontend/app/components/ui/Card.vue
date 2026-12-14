<script setup lang="ts">
withDefaults(
  defineProps<{
    as?: string;
    /** Lighter shadow for cards that sit on a light background. */
    flat?: boolean;
  }>(),
  { as: "div" },
);
</script>

<template>
  <component :is="as" :class="['card', { 'card--flat': flat }]">
    <slot />
  </component>
</template>

<style lang="scss" scoped>
.card {
  padding: var(--s-6);
  border-radius: var(--r-lg);
  background: var(--c-surface);
  color: var(--c-text);
  box-shadow: var(--sh-2);

  &--flat {
    box-shadow: var(--sh-1);
  }

  @include media-down($md) {
    padding: var(--s-5);
  }
}
</style>
