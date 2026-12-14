<script setup lang="ts">
const props = defineProps<{
  correct: number;
  wrong: number;
  missed: number;
}>();

const stats = computed(() => [
  { key: "correct", value: props.correct, label: "правильно" },
  { key: "wrong", value: props.wrong, label: "помилились" },
  { key: "missed", value: props.missed, label: "не встиг" },
]);
</script>

<template>
  <dl class="round-summary">
    <div
      v-for="stat in stats"
      :key="stat.key"
      :class="['round-summary__item', `round-summary__item--${stat.key}`]"
    >
      <dt class="round-summary__label">{{ stat.label }}</dt>
      <dd class="round-summary__value">{{ stat.value }}</dd>
    </div>
  </dl>
</template>

<style lang="scss" scoped>
.round-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  text-align: center;

  &__item {
    display: flex;
    flex-direction: column-reverse;
    gap: 4px;
    padding: 12px;
    border-radius: 12px;

    &--correct {
      background: var(--c-success-bg);
      color: var(--c-success-text);
    }

    &--wrong {
      background: var(--c-error-bg);
      color: var(--c-error-text);
    }

    &--missed {
      background: var(--c-n-100);
      color: var(--c-n-800);

      .round-summary__label {
        color: var(--c-n-600);
      }
    }
  }

  &__value {
    font: var(--fw-black) 26px / 1 var(--font);
  }

  &__label {
    font: var(--fw-semi) 13px / 1.3 var(--font);
  }
}
</style>
