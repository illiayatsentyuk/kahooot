<script setup lang="ts">
/**
 * Phone screen shell for a player: optional top bar, body and bottom bar.
 * `success` and `error` tint the whole screen after an answer is revealed.
 */
withDefaults(
  defineProps<{
    tone?: "default" | "stage" | "success" | "error";
    /** Centers the body content, for status screens. */
    centered?: boolean;
    /** Removes body padding and width limit, e.g. for the full-screen answer grid. */
    flush?: boolean;
  }>(),
  { tone: "default" },
);
</script>

<template>
  <div :class="['player-screen', `player-screen--${tone}`]">
    <header v-if="$slots.top" class="player-screen__top">
      <slot name="top" />
    </header>
    <slot name="hero" />
    <main
      :class="[
        'player-screen__body',
        { 'player-screen__body--centered': centered, 'player-screen__body--flush': flush },
      ]"
    >
      <slot />
    </main>
    <footer v-if="$slots.bottom" class="player-screen__bottom">
      <slot name="bottom" />
    </footer>
  </div>
</template>

<style lang="scss" scoped>
.player-screen {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--c-bg-app);
  color: var(--c-text);

  &--stage {
    background: var(--c-bg-stage);
    color: #fff;
  }

  &--success {
    background: var(--c-success);
    color: #fff;
  }

  &--error {
    background: var(--c-error);
    color: #fff;
  }

  &__top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-3);
    padding: var(--s-3) var(--s-4);
    background: rgb(0 0 0 / 14%);
    color: #fff;
    font: var(--fw-bold) var(--fs-sm) / 1.2 var(--font);
  }

  &--default &__top {
    background: var(--c-brand-800);
  }

  &__body {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--s-5);
    width: 100%;
    max-width: 480px;
    margin: 0 auto;
    padding: var(--s-6) var(--s-4);

    &--centered {
      align-items: center;
      justify-content: center;
      text-align: center;
    }

    &--flush {
      gap: 0;
      max-width: none;
      padding: 0;
    }

    @include media-down($lg) {
      &:not(.player-screen__body--flush) {
        max-width: 640px;
      }
    }
  }

  &__bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s-3);
    padding: var(--s-3) var(--s-4);
    background: #fff;
    color: var(--c-text);
    font: var(--fw-bold) var(--fs-md) / 1.2 var(--font);
    box-shadow: 0 -1px 0 var(--c-n-200);
  }
}
</style>
