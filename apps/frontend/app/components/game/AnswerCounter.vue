<script setup lang="ts">
/** "15 з 18 відповіли" counter beside the question on the host screen. */
defineProps<{
  answered: number;
  total: number;
}>();
</script>

<template>
  <div class="answer-counter" role="status">
    <span class="answer-counter__value">{{ answered }}</span>
    <span class="answer-counter__label">з {{ total }}<br />відповіли</span>
  </div>
</template>

<style lang="scss" scoped>
.answer-counter {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s-2);
  text-align: center;

  &__value {
    font: var(--fw-black) 48px / 1 var(--font);
    font-variant-numeric: tabular-nums;
  }

  &__label {
    font: var(--fw-bold) 14px / 1.2 var(--font);
    opacity: 0.85;
  }

  @include media-down($md) {
    flex-direction: row;
    gap: var(--s-3);
    text-align: left;

    &__value {
      font-size: 32px;
    }
  }
}
</style>
