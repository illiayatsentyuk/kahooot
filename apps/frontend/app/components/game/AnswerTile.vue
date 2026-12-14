<script setup lang="ts">
import type { AnswerColor, AnswerTileState } from "~/types/game";

const props = withDefaults(
  defineProps<{
    color: AnswerColor;
    text: string;
    /** `row` for the host screen, `tile` for the vertical phone layout. */
    layout?: "row" | "tile";
    state?: AnswerTileState;
    disabled?: boolean;
    /** Non-interactive display, e.g. the correct answer on the results screen. */
    static?: boolean;
  }>(),
  { layout: "row", state: "idle" },
);

defineEmits<{ select: [] }>();

const markIcon = computed(() => (props.state === "wrong" ? "close" : "check"));
const showMark = computed(() => ["selected", "correct", "wrong"].includes(props.state));
</script>

<template>
  <component
    :is="static ? 'div' : 'button'"
    :type="static ? undefined : 'button'"
    :class="[
      'answer-tile',
      `answer-tile--${color}`,
      `answer-tile--${layout}`,
      `answer-tile--${state}`,
      { 'answer-tile--static': static, 'answer-tile--disabled': disabled },
    ]"
    :disabled="static ? undefined : disabled"
    :aria-pressed="static ? undefined : state === 'selected'"
    @click="!static && !disabled && $emit('select')"
  >
    <GameAnswerShape :color="color" class="answer-tile__shape" />
    <span class="answer-tile__text">{{ text }}</span>
    <span v-if="showMark" class="answer-tile__mark">
      <UiIcon :name="markIcon" :stroke-width="3" />
    </span>
  </component>
</template>

<style lang="scss" scoped>
.answer-tile {
  --tile-bg: var(--c-a-red);
  --tile-bg-hover: var(--c-a-red-hover);
  --tile-bg-active: var(--c-a-red-press);

  position: relative;
  display: flex;
  align-items: center;
  gap: var(--s-4);
  width: 100%;
  min-height: 96px;
  padding: var(--s-4) var(--s-5) calc(var(--s-4) + 4px);
  border: 0;
  border-radius: var(--r-sm);
  background: var(--tile-bg);
  color: #fff;
  font: var(--fw-xbold) var(--fs-h4) / 1.25 var(--font);
  text-align: left;
  cursor: pointer;
  box-shadow: var(--sh-press);
  transition:
    background var(--dur-1) var(--ease),
    transform var(--dur-1) var(--ease),
    opacity var(--dur-2) var(--ease),
    box-shadow var(--dur-1) var(--ease);

  &--blue {
    --tile-bg: var(--c-a-blue);
    --tile-bg-hover: var(--c-a-blue-hover);
    --tile-bg-active: var(--c-a-blue-press);
  }

  &--amber {
    --tile-bg: var(--c-a-amber);
    --tile-bg-hover: var(--c-a-amber-hover);
    --tile-bg-active: var(--c-a-amber-press);
  }

  &--green {
    --tile-bg: var(--c-a-green);
    --tile-bg-hover: var(--c-a-green-hover);
    --tile-bg-active: var(--c-a-green-press);
  }

  &__shape {
    width: 40px;
    height: 40px;
  }

  &__text {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  &__mark {
    display: grid;
    flex: none;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #fff;
    color: var(--tile-bg);

    :deep(svg) {
      width: 24px;
      height: 24px;
    }
  }

  &:hover {
    background: var(--tile-bg-hover);
  }

  &:active {
    background: var(--tile-bg-active);
    transform: translateY(3px);
    box-shadow: var(--sh-press-sm);
  }

  &:focus-visible {
    outline: none;
    box-shadow: var(--sh-press), var(--focus-ring);
  }

  &--selected {
    box-shadow:
      var(--sh-press),
      0 0 0 4px #fff,
      0 0 0 8px var(--tile-bg);
  }

  &--correct .answer-tile__mark {
    color: var(--c-success);
  }

  &--wrong,
  &--dimmed {
    opacity: 0.32;
  }

  &--wrong .answer-tile__mark {
    color: var(--c-error);
  }

  // Time is up: the tile turns grey unless it is already dimmed after a reveal.
  &--disabled {
    cursor: not-allowed;
    box-shadow: none;
    transform: none;

    &.answer-tile--idle,
    &.answer-tile--selected,
    &.answer-tile--correct {
      background: var(--c-n-300);
      color: var(--c-n-800);
      opacity: 1;

      .answer-tile__shape {
        color: var(--c-n-600);
      }
    }

    &.answer-tile--wrong,
    &.answer-tile--dimmed {
      background: var(--tile-bg);
    }

    &:hover,
    &:active {
      transform: none;
    }

    &.answer-tile--wrong:hover,
    &.answer-tile--dimmed:hover {
      background: var(--tile-bg);
    }
  }

  &--static {
    cursor: default;

    &:hover,
    &:active {
      background: var(--tile-bg);
      transform: none;
      box-shadow: var(--sh-press);
    }
  }

  &--tile {
    flex-direction: column;
    justify-content: center;
    gap: var(--s-3);
    height: 100%;
    min-height: 0;
    padding: var(--s-4) var(--s-3) calc(var(--s-4) + 4px);
    font-size: var(--fs-lg);
    text-align: center;

    .answer-tile__shape {
      width: 48px;
      height: 48px;
    }

    .answer-tile__text {
      flex: none;
    }

    .answer-tile__mark {
      position: absolute;
      top: 10px;
      right: 10px;
      width: 32px;
      height: 32px;

      :deep(svg) {
        width: 20px;
        height: 20px;
      }
    }

    @include media-down($lg) {
      font-size: var(--fs-h4);

      .answer-tile__shape {
        width: 64px;
        height: 64px;
      }
    }
  }

  @include media-down($md) {
    &--row .answer-tile__shape {
      width: 28px;
      height: 28px;
    }
  }
}
</style>
