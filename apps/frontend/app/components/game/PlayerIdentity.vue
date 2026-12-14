<script setup lang="ts">
withDefaults(
  defineProps<{
    name: string;
    color?: string;
  }>(),
  { color: undefined },
);
</script>

<template>
  <div class="player-identity">
    <UiAvatar :name="name" :color="color" class="player-identity__avatar" />
    <span class="player-identity__name">{{ name }}</span>
    <slot />
  </div>
</template>

<style lang="scss" scoped>
.player-identity {
  display: flex;
  align-items: center;
  gap: var(--s-3);
  min-width: 0;

  &__name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @include media-down($md) {
    gap: var(--s-2);

    &__avatar {
      width: 28px;
      height: 28px;
      font-size: 11px;
    }
  }
}
</style>
