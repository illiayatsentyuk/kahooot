<script setup lang="ts">
import type { BadgeVariant } from "~/types/ui";

withDefaults(
  defineProps<{
    variant?: BadgeVariant;
    size?: "md" | "lg";
  }>(),
  { variant: "neutral", size: "md" },
);
</script>

<template>
  <span :class="['badge', `badge--${variant}`, `badge--${size}`]">
    <slot />
  </span>
</template>

<style lang="scss" scoped>
.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 10px;
  border-radius: var(--r-pill);
  background: var(--c-n-100);
  color: var(--c-n-800);
  font: var(--fw-bold) 13px / 1 var(--font);
  white-space: nowrap;

  :deep(svg) {
    width: 14px;
    height: 14px;
  }

  &--brand {
    background: var(--c-brand-100);
    color: var(--c-brand-700);
  }

  &--success {
    background: var(--c-success-bg);
    color: var(--c-success-text);
  }

  &--error {
    background: var(--c-error-bg);
    color: var(--c-error-text);
  }

  &--warning {
    background: var(--c-warning-bg);
    color: var(--c-warning);
  }

  &--on-dark {
    background: rgb(255 255 255 / 16%);
    color: #fff;
  }

  &--lg {
    height: 36px;
    padding: 0 14px;
    font-size: 15px;
  }
}
</style>
