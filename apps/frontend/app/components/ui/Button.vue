<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";
import type { ButtonVariant, ControlSize } from "~/types/ui";

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariant;
    size?: ControlSize;
    block?: boolean;
    /** Square button holding only an icon; pass `aria-label`. */
    iconOnly?: boolean;
    loading?: boolean;
    disabled?: boolean;
    type?: "button" | "submit" | "reset";
    /** Renders a NuxtLink instead of a button. */
    to?: RouteLocationRaw;
  }>(),
  {
    variant: "primary",
    size: "md",
    type: "button",
    to: undefined,
  },
);

const classes = computed(() => [
  "button",
  `button--${props.variant}`,
  `button--${props.size}`,
  {
    "button--block": props.block,
    "button--icon": props.iconOnly,
    "button--loading": props.loading,
  },
]);
</script>

<template>
  <NuxtLink v-if="to && !disabled" :to="to" :class="classes" :aria-busy="loading || undefined">
    <slot />
  </NuxtLink>
  <button
    v-else
    :type="type"
    :class="classes"
    :disabled="disabled"
    :aria-busy="loading || undefined"
  >
    <slot />
  </button>
</template>

<style lang="scss" scoped>
.button {
  --button-bg: var(--c-brand-700);
  --button-bg-hover: var(--c-brand-800);
  --button-bg-active: var(--c-brand-900);
  --button-fg: #fff;

  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--s-2);
  min-height: var(--ctrl-md);
  padding: 0 var(--s-6) 4px;
  border: 0;
  border-radius: var(--r-sm);
  background: var(--button-bg);
  color: var(--button-fg);
  font: var(--fw-xbold) var(--fs-md) / 1 var(--font);
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: var(--sh-press);
  transition:
    background var(--dur-1) var(--ease),
    transform var(--dur-1) var(--ease),
    box-shadow var(--dur-1) var(--ease);

  :deep(svg) {
    width: 20px;
    height: 20px;
  }

  &:hover {
    background: var(--button-bg-hover);
  }

  &:active {
    background: var(--button-bg-active);
    transform: translateY(2px);
    box-shadow: var(--sh-press-sm);
  }

  &:focus-visible {
    outline: none;
    box-shadow: var(--sh-press), var(--focus-ring);
  }

  &:disabled {
    background: var(--c-n-200);
    color: var(--c-n-500);
    box-shadow: none;
    transform: none;
    cursor: not-allowed;
  }

  &--secondary {
    --button-bg: #fff;
    --button-bg-hover: var(--c-n-100);
    --button-bg-active: var(--c-n-200);
    --button-fg: var(--c-brand-800);
  }

  &--success {
    --button-bg: var(--c-a-green);
    --button-bg-hover: var(--c-a-green-hover);
    --button-bg-active: var(--c-a-green-press);
  }

  &--danger {
    --button-bg: var(--c-a-red);
    --button-bg-hover: var(--c-a-red-hover);
    --button-bg-active: var(--c-a-red-press);
  }

  &--ghost,
  &--on-dark {
    padding-bottom: 0;
    box-shadow: none;

    &:active {
      box-shadow: none;
    }

    &:focus-visible {
      box-shadow: var(--focus-ring);
    }
  }

  &--ghost {
    --button-bg: transparent;
    --button-bg-hover: rgb(23 20 42 / 6%);
    --button-bg-active: rgb(23 20 42 / 12%);
    --button-fg: var(--c-brand-700);

    &:disabled {
      background: transparent;
    }
  }

  &--on-dark {
    --button-bg: rgb(255 255 255 / 14%);
    --button-bg-hover: rgb(255 255 255 / 22%);
    --button-bg-active: rgb(255 255 255 / 30%);
    --button-fg: #fff;

    &:disabled {
      background: rgb(255 255 255 / 8%);
      color: rgb(255 255 255 / 45%);
    }
  }

  &--sm {
    min-height: var(--ctrl-sm);
    padding: 0 var(--s-4) 3px;
    font-size: var(--fs-sm);
  }

  &--lg {
    min-height: var(--ctrl-lg);
    padding: 0 var(--s-8) 4px;
    font-size: 20px;
    border-radius: var(--r-md);
  }

  &--block {
    width: 100%;
  }

  &--icon {
    width: var(--ctrl-md);
    padding: 0 0 4px;

    &.button--sm {
      width: var(--ctrl-sm);
      padding: 0 0 3px;
    }
  }

  &--loading {
    color: transparent;
    pointer-events: none;

    &::after {
      content: "";
      position: absolute;
      width: 20px;
      height: 20px;
      margin-top: -4px;
      border: 3px solid var(--button-fg);
      border-right-color: transparent;
      border-radius: 50%;
      animation: button-spin 0.8s linear infinite;
    }
  }
}

@keyframes button-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
