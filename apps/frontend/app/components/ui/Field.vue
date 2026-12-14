<script setup lang="ts">
/**
 * Label, hint and error around a form control. The control goes in the default
 * slot and receives `id`, `invalid` and `describedBy` to wire up accessibility.
 */
const props = defineProps<{
  label: string;
  /** Muted note after the label, e.g. "· до 120 символів". */
  note?: string;
  hint?: string;
  error?: string;
  /** Overrides the hint color when the value is confirmed valid. */
  success?: boolean;
}>();

const id = useId();
const messageId = `${id}-message`;
const hasMessage = computed(() => Boolean(props.error || props.hint));
</script>

<template>
  <div class="field">
    <label class="field__label" :for="id">
      {{ label }}
      <span v-if="note" class="field__note">{{ note }}</span>
    </label>
    <slot :id="id" :invalid="Boolean(error)" :described-by="hasMessage ? messageId : undefined" />
    <span v-if="error" :id="messageId" class="field__error">
      <UiIcon name="alert-circle" :size="16" />
      {{ error }}
    </span>
    <span
      v-else-if="hint"
      :id="messageId"
      :class="['field__hint', { 'field__hint--success': success }]"
    >
      {{ hint }}
    </span>
  </div>
</template>

<style lang="scss" scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;

  &__label {
    font: var(--fw-bold) var(--fs-sm) / 1.3 var(--font);
    color: var(--c-n-800);
  }

  &__note {
    font-weight: var(--fw-med);
    color: var(--c-text-muted);
  }

  &__hint {
    font: var(--fw-med) 13px / 1.4 var(--font);
    color: var(--c-text-muted);

    &--success {
      font-weight: var(--fw-semi);
      color: var(--c-success-text);
    }
  }

  &__error {
    display: flex;
    align-items: center;
    gap: 6px;
    font: var(--fw-semi) 13px / 1.4 var(--font);
    color: var(--c-error);
  }
}
</style>
