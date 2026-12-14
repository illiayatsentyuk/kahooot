<script setup lang="ts">
withDefaults(
  defineProps<{
    state?: "default" | "error" | "success";
  }>(),
  { state: "default" },
);

const model = defineModel<string>({ default: "" });
</script>

<template>
  <textarea
    v-model="model"
    :class="['textarea', `textarea--${state}`]"
    :aria-invalid="state === 'error' || undefined"
  />
</template>

<style lang="scss" scoped>
.textarea {
  width: 100%;
  min-height: 112px;
  padding: var(--s-4);
  border: 2px solid var(--c-n-200);
  border-radius: var(--r-sm);
  outline: none;
  background: #fff;
  color: var(--c-text);
  font: var(--fw-semi) var(--fs-lg) / 1.4 var(--font);
  resize: vertical;
  transition:
    border-color var(--dur-1) var(--ease),
    box-shadow var(--dur-1) var(--ease);

  &::placeholder {
    color: var(--c-n-500);
    font-weight: var(--fw-med);
  }

  &:hover {
    border-color: var(--c-n-300);
  }

  &:focus {
    border-color: var(--c-brand-600);
    box-shadow: 0 0 0 4px var(--c-brand-100);
  }

  &--error,
  &--error:hover,
  &--error:focus {
    border-color: var(--c-error);
    box-shadow: 0 0 0 4px var(--c-error-bg);
  }

  &--success,
  &--success:hover {
    border-color: var(--c-success);
  }

  &:disabled {
    border-color: var(--c-n-100);
    background: var(--c-n-100);
    color: var(--c-n-500);
    cursor: not-allowed;
  }
}
</style>
