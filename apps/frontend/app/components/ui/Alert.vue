<script setup lang="ts">
import type { IconName, StatusVariant } from "~/types/ui";

const props = withDefaults(
  defineProps<{
    variant?: StatusVariant;
  }>(),
  { variant: "info" },
);

const ICON_BY_VARIANT: Record<StatusVariant, IconName> = {
  info: "info",
  success: "check",
  warning: "warning",
  error: "alert-circle",
};

const icon = computed(() => ICON_BY_VARIANT[props.variant]);
</script>

<template>
  <div :class="['alert', `alert--${variant}`]" :role="variant === 'error' ? 'alert' : 'status'">
    <UiIcon :name="icon" class="alert__icon" />
    <div class="alert__content">
      <slot />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.alert {
  display: flex;
  align-items: flex-start;
  gap: var(--s-3);
  padding: 14px var(--s-4);
  border-radius: var(--r-md);
  background: var(--c-info-bg);
  color: #0e3f8a;
  font: var(--fw-semi) 15px / 1.4 var(--font);

  &__icon {
    margin-top: 1px;
  }

  &__content {
    min-width: 0;
  }

  &--success {
    background: var(--c-success-bg);
    color: var(--c-success-text);
  }

  &--error {
    background: var(--c-error-bg);
    color: #8e0f2a;
  }

  &--warning {
    background: var(--c-warning-bg);
    color: #6b4600;
  }
}
</style>
