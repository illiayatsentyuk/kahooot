<template>
  <div class="player-answer-grid" role="group" aria-label="Варіанти відповіді">
    <slot />
  </div>
</template>

<style lang="scss" scoped>
.player-answer-grid {
  display: grid;
  flex: 1;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: 1fr;
  gap: 10px;
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
  padding: 10px;

  @include media-down($lg) {
    gap: var(--s-4);
    padding: var(--s-4);
  }

  @include media-down($phone) {
    gap: 8px;
    padding: 8px;
  }
}
</style>
