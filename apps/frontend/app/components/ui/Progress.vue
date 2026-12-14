<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    value: number;
    max: number;
    label: string;
    /** `dark` sits on the purple stage, `light` on white surfaces. */
    tone?: "dark" | "light";
  }>(),
  { tone: "dark" },
);

const percent = computed(() => {
  if (props.max <= 0) return 0;
  return Math.min(100, Math.max(0, (props.value / props.max) * 100));
});
const isComplete = computed(() => percent.value >= 100);
</script>

<template>
  <div
    :class="['progress', `progress--${tone}`, { 'progress--complete': isComplete }]"
    role="progressbar"
    :aria-label="label"
    :aria-valuenow="value"
    aria-valuemin="0"
    :aria-valuemax="max"
  >
    <div class="progress__bar" :style="{ width: `${percent}%` }" />
  </div>
</template>

<style lang="scss" scoped>
.progress {
  height: 10px;
  overflow: hidden;
  border-radius: var(--r-pill);
  background: rgb(255 255 255 / 20%);

  &__bar {
    height: 100%;
    border-radius: inherit;
    background: #fff;
    transition: width var(--dur-3) var(--ease);
  }

  &--light {
    background: var(--c-n-100);

    .progress__bar {
      background: var(--c-brand-600);
    }
  }

  &--complete .progress__bar {
    background: var(--c-gold);
  }
}
</style>
