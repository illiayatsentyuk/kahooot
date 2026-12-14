<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    place: number;
    /** `md` in tables, `lg` and `xl` on the podium. */
    size?: "md" | "lg" | "xl";
  }>(),
  { size: "md" },
);

const medal = computed(() => (props.place <= 3 ? `place-badge--${props.place}` : undefined));
</script>

<template>
  <span :class="['place-badge', `place-badge--${size}`, medal]">{{ place }}</span>
</template>

<style lang="scss" scoped>
.place-badge {
  display: inline-grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--c-n-100);
  color: var(--c-n-800);
  font: var(--fw-xbold) 14px / 1 var(--font);

  &--1 {
    background: var(--c-gold);
    color: #3d2c00;
  }

  &--2 {
    background: var(--c-silver);
    color: var(--c-n-900);
  }

  &--3 {
    background: var(--c-bronze);
    color: #3a1c05;
  }

  &--lg {
    width: 44px;
    height: 44px;
    font-size: 20px;
  }

  &--xl {
    width: 52px;
    height: 52px;
    font-size: 22px;
  }

  @include media-down($md) {
    &--md {
      width: 28px;
      height: 28px;
      font-size: 13px;
    }
  }
}
</style>
