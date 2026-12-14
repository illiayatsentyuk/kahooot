<script setup lang="ts">
withDefaults(
  defineProps<{
    /** Purple bar for screens on a light background; transparent on the stage. */
    solid?: boolean;
  }>(),
  { solid: false },
);
</script>

<template>
  <header :class="['topbar', { 'topbar--solid': solid }]">
    <div class="topbar__group">
      <slot name="start" />
    </div>
    <div class="topbar__group">
      <slot name="end" />
    </div>
  </header>
</template>

<style lang="scss" scoped>
.topbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--s-4);
  padding: var(--s-4) var(--gutter);

  &--solid {
    background: var(--c-brand-800);
    color: #fff;
  }

  &__group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s-3);
  }

  @include media-down($md) {
    padding: var(--s-3) var(--gutter);
  }
}
</style>
