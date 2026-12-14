<script setup lang="ts">
import type { AnswerColor } from "~/types/game";

/** Filled shape paired with an answer color: red triangle, blue diamond, amber circle, green square. */
defineProps<{ color: AnswerColor }>();
</script>

<template>
  <svg class="answer-shape" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path v-if="color === 'red'" d="M12 3 22 20H2z" />
    <path v-else-if="color === 'blue'" d="M12 2 22 12 12 22 2 12z" />
    <circle v-else-if="color === 'amber'" cx="12" cy="12" r="10" />
    <rect v-else x="3" y="3" width="18" height="18" rx="2" />
  </svg>
</template>

<style lang="scss" scoped>
.answer-shape {
  flex: none;
}
</style>
