<script setup lang="ts">
withDefaults(
  defineProps<{
    type?: "text" | "email" | "password" | "search" | "tel" | "url";
    state?: "default" | "error" | "success";
    /** Large centered digits for a room PIN. */
    pin?: boolean;
  }>(),
  { type: "text", state: "default" },
);

const model = defineModel<string>({ default: "" });
</script>

<template>
  <input
    v-model="model"
    :type="type"
    :class="['input', `input--${state}`, { 'input--pin': pin }]"
    :aria-invalid="state === 'error' || undefined"
    :inputmode="pin ? 'numeric' : undefined"
  />
</template>

<style lang="scss" scoped>
.input {
  width: 100%;
  height: 56px;
  padding: 0 var(--s-4);
  border: 2px solid var(--c-n-200);
  border-radius: var(--r-sm);
  outline: none;
  background: #fff;
  color: var(--c-text);
  font: var(--fw-semi) var(--fs-lg) / 1 var(--font);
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

  &--pin {
    font-size: 28px;
    font-weight: var(--fw-black);
    text-align: center;
    letter-spacing: 0.18em;
  }
}
</style>
