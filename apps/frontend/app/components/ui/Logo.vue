<script setup lang="ts">
withDefaults(
  defineProps<{
    to?: string;
  }>(),
  { to: undefined },
);
</script>

<template>
  <NuxtLink v-if="to" :to="to" class="logo" aria-label="Kvizo">Kvizo<b>!</b></NuxtLink>
  <span v-else class="logo">Kvizo<b>!</b></span>
</template>

<style lang="scss" scoped>
.logo {
  display: inline-flex;
  align-items: baseline;
  color: inherit;
  font: var(--fw-black) 28px / 1 var(--font);
  letter-spacing: -0.03em;
  text-decoration: none;

  b {
    color: var(--c-gold);
    font-weight: inherit;
  }

  @include media-down($md) {
    font-size: 22px;
  }
}
</style>
