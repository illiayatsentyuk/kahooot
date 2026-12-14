<script setup lang="ts">
import type { IconName } from "~/types/ui";

/** Large round icon on the player's correct / wrong screens. */
defineProps<{ name: IconName }>();
</script>

<template>
  <span class="result-icon">
    <UiIcon :name="name" :size="64" :stroke-width="3" />
  </span>
</template>

<style lang="scss" scoped>
.result-icon {
  display: grid;
  place-items: center;
  width: 112px;
  height: 112px;
  border-radius: 50%;
  background: rgb(255 255 255 / 18%);
}
</style>
