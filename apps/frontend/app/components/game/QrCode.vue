<script setup lang="ts">
import { encode } from "uqr";

/** Renders `value` as a QR code from SVG rects; decorative, so the parent supplies the label. */
const props = defineProps<{ value: string }>();

const qr = computed(() => encode(props.value, { ecc: "M", border: 1 }));

const modulesPath = computed(() =>
  qr.value.data
    .flatMap((row, y) => row.map((isDark, x) => (isDark ? `M${x} ${y}h1v1h-1z` : "")))
    .join(""),
);
</script>

<template>
  <svg
    class="qr-code"
    :viewBox="`0 0 ${qr.size} ${qr.size}`"
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    <path :d="modulesPath" fill="currentColor" />
  </svg>
</template>

<style lang="scss" scoped>
.qr-code {
  display: block;
  width: 100%;
  height: 100%;
  color: var(--c-n-900);
}
</style>
