<script setup lang="ts">
defineProps<{
  index: number;
  text: string;
  active?: boolean;
  /** The question is incomplete, e.g. it has no correct answer. */
  invalid?: boolean;
  dragging?: boolean;
}>();

defineEmits<{ select: [] }>();
</script>

<template>
  <button
    type="button"
    :class="[
      'question-item',
      {
        'question-item--active': active,
        'question-item--invalid': invalid,
        'question-item--dragging': dragging,
      },
    ]"
    :aria-current="active || undefined"
    @click="$emit('select')"
  >
    <span class="question-item__index">{{ index }}</span>
    <span class="question-item__text">{{ text }}</span>
    <span v-if="invalid" class="question-item__dot">
      <span class="sr-only">Не заповнено</span>
    </span>
  </button>
</template>

<style lang="scss" scoped>
.question-item {
  display: flex;
  align-items: center;
  gap: var(--s-3);
  width: 100%;
  min-height: 64px;
  padding: var(--s-3);
  border: 2px solid transparent;
  border-radius: var(--r-md);
  background: #fff;
  color: var(--c-text);
  font: var(--fw-semi) var(--fs-sm) / 1.35 var(--font);
  text-align: left;
  cursor: pointer;
  box-shadow: var(--sh-1);
  transition:
    border-color var(--dur-1) var(--ease),
    background var(--dur-1) var(--ease);

  &__index {
    display: grid;
    flex: none;
    place-items: center;
    width: 28px;
    height: 28px;
    border-radius: var(--r-sm);
    background: var(--c-n-100);
    color: var(--c-n-800);
    font: var(--fw-xbold) 13px / 1 var(--font);
  }

  &__text {
    display: -webkit-box;
    flex: 1;
    min-width: 0;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }

  &__dot {
    flex: none;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--c-error);
  }

  &:hover {
    border-color: var(--c-n-200);
  }

  &:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
  }

  &--active,
  &--active:hover {
    border-color: var(--c-brand-600);
    background: var(--c-brand-50);

    .question-item__index {
      background: var(--c-brand-600);
      color: #fff;
    }
  }

  &--dragging {
    box-shadow: var(--sh-3);
    transform: rotate(-1.5deg);
  }
}
</style>
