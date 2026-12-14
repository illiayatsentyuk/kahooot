<template>
  <div class="host-answer-grid" role="group" aria-label="Варіанти відповіді">
    <slot />
  </div>
</template>

<style lang="scss" scoped>
.host-answer-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--s-3);
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 var(--gutter) var(--gutter);

  > :deep(*) {
    min-height: 120px;
  }

  @include media-down($lg) {
    flex: 1;
    grid-auto-rows: 1fr;

    > :deep(*) {
      min-height: 104px;
    }
  }

  @include media-down($md) {
    grid-template-columns: 1fr;
    gap: var(--s-2);

    > :deep(*) {
      min-height: 64px;
      font-size: var(--fs-lg);
    }
  }
}
</style>
