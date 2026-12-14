<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    name: string;
    /** Background; any CSS color. */
    color?: string;
    /** `xl` is the large avatar on the player's waiting screen. */
    size?: "sm" | "md" | "xl";
  }>(),
  { color: "var(--c-brand-600)", size: "md" },
);

const initials = computed(() => getInitials(props.name));
</script>

<template>
  <span :class="['avatar', `avatar--${size}`]" :style="{ '--avatar-bg': color }" aria-hidden="true">
    {{ initials }}
  </span>
</template>

<style lang="scss" scoped>
.avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--avatar-bg);
  color: #fff;
  font: var(--fw-xbold) 12px / 1 var(--font);

  &--sm {
    width: 28px;
    height: 28px;
    font-size: 11px;
  }

  &--xl {
    width: 112px;
    height: 112px;
    font: var(--fw-black) 40px / 1 var(--font);
    box-shadow: 0 0 0 8px rgb(255 255 255 / 14%);
  }
}
</style>
