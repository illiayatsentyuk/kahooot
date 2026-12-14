<script setup lang="ts">
withDefaults(defineProps<{ as?: string }>(), { as: "h1" });
</script>

<template>
  <component :is="as" class="question-card">
    <slot />
  </component>
</template>

<style lang="scss" scoped>
.question-card {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--s-6) var(--s-8);
  border-radius: var(--r-lg);
  background: #fff;
  color: var(--c-text);
  font: var(--fw-xbold) var(--fs-question) / 1.25 var(--font);
  text-align: center;
  box-shadow: var(--sh-2);

  @include media-down($md) {
    padding: var(--s-5) var(--s-4);
  }
}
</style>
