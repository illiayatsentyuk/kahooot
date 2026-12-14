<script setup lang="ts">
/** Full-height purple backdrop with soft geometric shapes, used for host screens. */
withDefaults(
  defineProps<{
    as?: string;
    /** Sizes to its content instead of filling the viewport, e.g. as a page header. */
    compact?: boolean;
  }>(),
  { as: "div" },
);
</script>

<template>
  <component :is="as" :class="['stage', { 'stage--compact': compact }]">
    <slot />
  </component>
</template>

<style lang="scss" scoped>
.stage {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  overflow: hidden;
  isolation: isolate;
  background: var(--c-bg-stage);
  color: var(--c-text-on-dark);

  &--compact {
    min-height: 0;
  }

  &::before,
  &::after {
    content: "";
    position: absolute;
    z-index: -1;
    pointer-events: none;
  }

  &::before {
    top: -18vw;
    right: -12vw;
    width: 46vw;
    max-width: 720px;
    height: 46vw;
    max-height: 720px;
    border-radius: 50%;
    background: rgb(255 255 255 / 5%);
  }

  &::after {
    bottom: -14vw;
    left: -10vw;
    width: 34vw;
    max-width: 520px;
    height: 34vw;
    max-height: 520px;
    border-radius: 48px;
    background: rgb(0 0 0 / 12%);
    transform: rotate(18deg);
  }
}
</style>
