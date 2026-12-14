<script setup lang="ts">
import type { AnswerColor } from "~/types/game";

/** Editor row for one answer option: color shape, text input and a "correct" toggle. */
withDefaults(
  defineProps<{
    color: AnswerColor;
    label: string;
    placeholder?: string;
    invalid?: boolean;
    disabled?: boolean;
  }>(),
  { placeholder: undefined },
);

const text = defineModel<string>("text", { default: "" });
const correct = defineModel<boolean>("correct", { default: false });
</script>

<template>
  <div
    :class="[
      'answer-option',
      `answer-option--${color}`,
      {
        'answer-option--correct': correct,
        'answer-option--invalid': invalid,
        'answer-option--disabled': disabled,
      },
    ]"
  >
    <span class="answer-option__shape">
      <GameAnswerShape :color="color" />
    </span>
    <input
      v-model="text"
      type="text"
      class="answer-option__input"
      :placeholder="placeholder ?? label"
      :aria-label="label"
      :aria-invalid="invalid || undefined"
      :disabled="disabled"
    />
    <button
      type="button"
      class="answer-option__check"
      :aria-label="correct ? 'Правильна відповідь' : 'Позначити правильним'"
      :aria-pressed="correct"
      :disabled="disabled"
      @click="correct = !correct"
    >
      <UiIcon name="check" :stroke-width="3" />
    </button>
  </div>
</template>

<style lang="scss" scoped>
.answer-option {
  --option-color: var(--c-a-red);

  display: flex;
  align-items: stretch;
  min-height: 64px;
  overflow: hidden;
  border: 2px solid var(--c-n-200);
  border-radius: var(--r-md);
  background: #fff;
  transition:
    border-color var(--dur-1) var(--ease),
    box-shadow var(--dur-1) var(--ease);

  &--blue {
    --option-color: var(--c-a-blue);
  }

  &--amber {
    --option-color: var(--c-a-amber);
  }

  &--green {
    --option-color: var(--c-a-green);
  }

  &__shape {
    display: grid;
    flex: none;
    place-items: center;
    width: 56px;
    background: var(--option-color);
    color: #fff;

    :deep(svg) {
      width: 26px;
      height: 26px;
    }
  }

  &__input {
    flex: 1;
    min-width: 0;
    padding: 0 var(--s-4);
    border: 0;
    outline: none;
    background: transparent;
    color: var(--c-text);
    font: var(--fw-semi) var(--fs-md) / 1 var(--font);

    &::placeholder {
      color: var(--c-n-500);
      font-weight: var(--fw-med);
    }
  }

  &__check {
    display: grid;
    flex: none;
    place-items: center;
    align-self: center;
    width: 36px;
    height: 36px;
    margin-right: var(--s-3);
    padding: 0;
    border: 2px solid var(--c-n-300);
    border-radius: 50%;
    background: #fff;
    color: transparent;
    cursor: pointer;

    &:hover {
      border-color: var(--c-success);
      color: var(--c-n-300);
    }

    &:focus-visible {
      outline: none;
      box-shadow: var(--focus-ring);
    }

    &:disabled {
      cursor: not-allowed;
    }
  }

  &:hover {
    border-color: var(--c-n-300);
  }

  &:focus-within {
    border-color: var(--c-brand-600);
    box-shadow: 0 0 0 4px var(--c-brand-100);
  }

  &--correct,
  &--correct:hover {
    border-color: var(--c-success);
    background: var(--c-success-bg);

    .answer-option__check {
      border-color: var(--c-success);
      background: var(--c-success);
      color: #fff;
    }
  }

  &--invalid,
  &--invalid:hover {
    border-color: var(--c-error);
  }

  &--disabled,
  &--disabled:hover {
    border-color: var(--c-n-100);
    background: var(--c-n-100);

    .answer-option__shape {
      background: var(--c-n-300);
    }
  }
}
</style>
