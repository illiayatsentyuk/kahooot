<script setup lang="ts">
const props = defineProps<{ pin: string }>();

const formattedPin = computed(() => formatPin(props.pin));
</script>

<template>
  <span class="pin">{{ formattedPin }}</span>
</template>

<style lang="scss" scoped>
.pin {
  font: var(--fw-black) var(--fs-pin) / 1 var(--font);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;
}
</style>
