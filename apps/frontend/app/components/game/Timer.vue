<script setup lang="ts">
const DANGER_SECONDS = 5;
const WARN_RATIO = 0.5;

const props = withDefaults(
  defineProps<{
    remaining: number;
    total: number;
    size?: "md" | "sm";
    paused?: boolean;
  }>(),
  { size: "md" },
);

const ratio = computed(() => (props.total > 0 ? props.remaining / props.total : 0));

const status = computed(() => {
  if (props.remaining <= 0) return "done";
  if (props.paused) return "paused";
  if (props.remaining <= DANGER_SECONDS) return "danger";
  if (ratio.value <= WARN_RATIO) return "warn";
  return "normal";
});

const unit = computed(() => (props.paused ? "ПАУЗА" : "СЕК"));
</script>

<template>
  <div
    :class="['timer', `timer--${size}`, `timer--${status}`]"
    :style="{ '--timer-progress': Math.max(0, ratio * 100) }"
    role="timer"
    :aria-label="`${remaining} с`"
  >
    <span class="timer__value">{{ remaining }}</span>
    <span v-if="size === 'md'" class="timer__unit" aria-hidden="true">{{ unit }}</span>
  </div>
</template>

<style lang="scss" scoped>
.timer {
  --timer-ring: #fff;
  --timer-track: rgb(255 255 255 / 18%);
  --timer-core: var(--c-brand-900);

  position: relative;
  display: grid;
  flex: none;
  place-items: center;
  width: 104px;
  height: 104px;
  border-radius: 50%;
  background: conic-gradient(
    var(--timer-ring) calc(var(--timer-progress) * 1%),
    var(--timer-track) 0
  );
  color: #fff;

  &::before {
    content: "";
    position: absolute;
    inset: 8px;
    border-radius: 50%;
    background: var(--timer-core);
  }

  &__value {
    position: relative;
    font: var(--fw-black) 40px / 1 var(--font);
    font-variant-numeric: tabular-nums;
  }

  &__unit {
    position: absolute;
    bottom: 20px;
    font: var(--fw-bold) 11px / 1 var(--font);
    letter-spacing: 0.08em;
    opacity: 0.75;
  }

  &--warn {
    --timer-ring: var(--c-gold);
  }

  &--danger {
    --timer-ring: #ff5a7a;

    animation: timer-pulse 1s var(--ease) infinite;
  }

  &--paused {
    --timer-ring: var(--c-n-300);
  }

  &--done {
    --timer-ring: var(--c-n-500);
    --timer-core: var(--c-n-800);
  }

  @include media-down($lg) {
    width: 88px;
    height: 88px;

    .timer__value {
      font-size: 34px;
    }

    .timer__unit {
      bottom: 14px;
    }
  }

  @include media-down($md) {
    width: 64px;
    height: 64px;

    &::before {
      inset: 6px;
    }

    .timer__value {
      font-size: 24px;
    }

    .timer__unit {
      display: none;
    }
  }

  // Declared after the breakpoint rules so the phone size always wins.
  &--sm {
    width: 64px;
    height: 64px;

    &::before {
      inset: 6px;
    }

    .timer__value {
      font-size: 24px;
    }
  }
}

@keyframes timer-pulse {
  50% {
    transform: scale(1.06);
  }
}
</style>
