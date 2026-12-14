<script setup lang="ts" generic="T extends string | number">
import type { SegmentedOption } from "~/types/ui";

defineProps<{
  options: SegmentedOption<T>[];
  label: string;
}>();

const model = defineModel<T>({ required: true });
</script>

<template>
  <div class="segmented" role="group" :aria-label="label">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="segmented__option"
      :aria-pressed="option.value === model"
      :disabled="option.disabled"
      @click="model = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style lang="scss" scoped>
.segmented {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px;
  border-radius: var(--r-md);
  background: var(--c-n-100);

  &__option {
    min-width: 56px;
    min-height: 40px;
    padding: 0 var(--s-3);
    border: 0;
    border-radius: var(--r-sm);
    background: transparent;
    color: var(--c-n-800);
    font: var(--fw-bold) var(--fs-sm) / 1 var(--font);
    cursor: pointer;
    transition: background var(--dur-1) var(--ease);

    &:hover {
      background: rgb(255 255 255 / 70%);
    }

    &:focus-visible {
      outline: none;
      box-shadow: var(--focus-ring);
    }

    &[aria-pressed="true"] {
      background: #fff;
      color: var(--c-brand-700);
      box-shadow: var(--sh-1);
    }

    &:disabled {
      background: transparent;
      color: var(--c-n-300);
      cursor: not-allowed;
    }
  }
}
</style>
