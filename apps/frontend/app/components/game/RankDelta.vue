<script setup lang="ts">
/** Rank change since the previous round: positive moved up, negative moved down. */
const props = defineProps<{ delta: number }>();

const direction = computed(() => {
  if (props.delta > 0) return "up";
  if (props.delta < 0) return "down";
  return "same";
});

const label = computed(() => {
  if (direction.value === "up") return `Піднявся на ${props.delta}`;
  if (direction.value === "down") return `Опустився на ${Math.abs(props.delta)}`;
  return "Без змін";
});
</script>

<template>
  <span :class="['rank-delta', `rank-delta--${direction}`]">
    <span class="sr-only">{{ label }}</span>
    <span v-if="direction === 'same'" aria-hidden="true">—</span>
    <template v-else>
      <UiIcon :name="direction === 'up' ? 'caret-up' : 'caret-down'" :size="14" />
      <span aria-hidden="true">{{ Math.abs(delta) }}</span>
    </template>
  </span>
</template>

<style lang="scss" scoped>
.rank-delta {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font: var(--fw-bold) 13px / 1 var(--font);

  &--up {
    color: var(--c-success-text);
  }

  &--down {
    color: #b8173a;
  }

  &--same {
    color: var(--c-n-500);
  }
}
</style>
