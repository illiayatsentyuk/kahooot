<script setup lang="ts">
import type { IconName } from "~/types/ui";

interface IconElement {
  tag: "path" | "circle" | "rect";
  attrs: Record<string, string | number>;
}

interface IconDefinition {
  elements: IconElement[];
  filled?: boolean;
}

const path = (d: string): IconElement => ({ tag: "path", attrs: { d } });

const ICONS: Record<IconName, IconDefinition> = {
  plus: { elements: [path("M12 5v14M5 12h14")] },
  trash: { elements: [path("M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3")] },
  "arrow-right": { elements: [path("M5 12h14M13 6l6 6-6 6")] },
  skip: { elements: [path("M5 5l7 7-7 7M13 5l7 7-7 7")] },
  check: { elements: [path("M5 12l5 5L20 7")] },
  close: { elements: [path("M6 6l12 12M18 6L6 18")] },
  "alert-circle": {
    elements: [{ tag: "circle", attrs: { cx: 12, cy: 12, r: 9 } }, path("M12 8v5M12 16h.01")],
  },
  info: {
    elements: [{ tag: "circle", attrs: { cx: 12, cy: 12, r: 9 } }, path("M12 11v5M12 8h.01")],
  },
  warning: { elements: [path("M12 4 2 20h20z"), path("M12 10v4M12 17h.01")] },
  lock: {
    elements: [
      { tag: "rect", attrs: { x: 5, y: 11, width: 14, height: 10, rx: 2 } },
      path("M8 11V8a4 4 0 0 1 8 0"),
    ],
  },
  link: {
    elements: [
      path("M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"),
      path("M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"),
    ],
  },
  users: {
    elements: [
      { tag: "circle", attrs: { cx: 9, cy: 8, r: 3.5 } },
      path("M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"),
    ],
  },
  download: { elements: [path("M12 4v11M7 10l5 5 5-5M5 20h14")] },
  trophy: {
    elements: [
      path("M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"),
      path("M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"),
    ],
  },
  play: { elements: [path("M8 5v14l11-7z")], filled: true },
  copy: {
    elements: [
      { tag: "rect", attrs: { x: 8, y: 8, width: 12, height: 12, rx: 2 } },
      path("M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"),
    ],
  },
  clock: {
    elements: [{ tag: "circle", attrs: { cx: 12, cy: 13, r: 8 } }, path("M12 9v4l2 2M9 2h6")],
  },
  "caret-up": { elements: [path("M12 6l7 10H5z")], filled: true },
  "caret-down": { elements: [path("M12 18 5 8h14z")], filled: true },
};

const props = withDefaults(
  defineProps<{
    name: IconName;
    size?: number;
    strokeWidth?: number;
    /** Accessible name. Without it the icon is decorative and hidden from assistive tech. */
    label?: string;
  }>(),
  { size: 20, strokeWidth: 2.4, label: undefined },
);

const icon = computed(() => ICONS[props.name]);
</script>

<template>
  <svg
    class="icon"
    viewBox="0 0 24 24"
    :width="size"
    :height="size"
    :fill="icon.filled ? 'currentColor' : 'none'"
    :stroke="icon.filled ? 'none' : 'currentColor'"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
  >
    <component
      :is="element.tag"
      v-for="(element, index) in icon.elements"
      :key="index"
      v-bind="element.attrs"
    />
  </svg>
</template>

<style lang="scss" scoped>
.icon {
  flex: none;
}
</style>
