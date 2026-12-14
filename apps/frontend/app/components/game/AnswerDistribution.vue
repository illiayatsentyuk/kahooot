<script setup lang="ts">
import type { DistributionItem } from "~/types/game";

/** Bar chart of how many players picked each answer; non-correct bars dim once revealed. */
const props = withDefaults(
  defineProps<{
    items: DistributionItem[];
    correctIndex?: number;
  }>(),
  { correctIndex: undefined },
);

const maxCount = computed(() => Math.max(1, ...props.items.map((item) => item.count)));

const bars = computed(() =>
  props.items.map((item, index) => ({
    ...item,
    height: `${(item.count / maxCount.value) * 100}%`,
    isCorrect: index === props.correctIndex,
    isDimmed: props.correctIndex !== undefined && index !== props.correctIndex,
  })),
);

const summary = computed(() => {
  const counts = props.items.map((item) => `${item.label} — ${item.count}`).join(", ");
  const correct = props.correctIndex !== undefined ? props.items[props.correctIndex] : undefined;
  return correct ? `${counts}, правильна відповідь ${correct.label}` : counts;
});
</script>

<template>
  <div
    class="distribution"
    role="img"
    :aria-label="summary"
    :style="{ '--distribution-columns': Math.max(items.length, 1) }"
  >
    <div
      v-for="bar in bars"
      :key="bar.color"
      :class="['distribution__column', { 'distribution__column--dimmed': bar.isDimmed }]"
      :style="{ '--bar-color': `var(--c-a-${bar.color})`, '--bar-height': bar.height }"
    >
      <div class="distribution__bar" />
      <div class="distribution__foot">
        <GameAnswerShape :color="bar.color" />
        {{ bar.count }}
        <UiIcon v-if="bar.isCorrect" name="check" :stroke-width="3" />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.distribution {
  display: grid;
  grid-template-columns: repeat(var(--distribution-columns), minmax(0, 1fr));
  align-items: end;
  gap: var(--s-4);
  height: 240px;

  &__column {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    gap: var(--s-2);
    height: 100%;
  }

  &__bar {
    height: var(--bar-height);
    min-height: 8px;
    border-radius: var(--r-sm) var(--r-sm) 0 0;
    background: var(--bar-color);
  }

  &__foot {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--s-2);
    min-height: 48px;
    border-radius: 0 0 var(--r-sm) var(--r-sm);
    background: var(--bar-color);
    color: #fff;
    font: var(--fw-black) var(--fs-h4) / 1 var(--font);

    :deep(svg) {
      width: 22px;
      height: 22px;
    }
  }

  &__column--dimmed {
    .distribution__bar {
      opacity: 0.35;
    }

    .distribution__foot {
      opacity: 0.45;
    }
  }

  @include media-down($md) {
    gap: var(--s-2);
    height: 180px;

    &__foot {
      min-height: 40px;
      font-size: var(--fs-lg);
    }
  }
}
</style>
