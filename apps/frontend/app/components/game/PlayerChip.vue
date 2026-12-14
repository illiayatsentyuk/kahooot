<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    name: string;
    color?: string;
    status?: "online" | "new" | "offline";
    /** The current player's own chip on their phone; not removable. */
    me?: boolean;
    meLabel?: string;
  }>(),
  { color: undefined, status: "online", meLabel: "це ти" },
);

defineEmits<{ remove: [] }>();

const avatarColor = computed(() => (props.status === "offline" ? "var(--c-n-300)" : props.color));
</script>

<template>
  <span v-if="me" class="player-chip player-chip--me">
    <UiAvatar :name="name" :color="color" />
    <span class="player-chip__name">{{ name }} · {{ meLabel }}</span>
  </span>
  <button
    v-else
    type="button"
    :class="['player-chip', `player-chip--${status}`]"
    :aria-label="`Видалити ${name}`"
    @click="$emit('remove')"
  >
    <UiAvatar :name="name" :color="avatarColor" />
    <span class="player-chip__name">{{ name }}</span>
    <UiIcon name="close" class="player-chip__remove" :stroke-width="2.6" />
  </button>
</template>

<style lang="scss" scoped>
.player-chip {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: var(--s-2);
  min-height: 44px;
  padding: 6px 14px 6px 6px;
  border: 0;
  border-radius: var(--r-pill);
  background: #fff;
  color: var(--c-text);
  font: var(--fw-bold) 15px / 1.2 var(--font);
  cursor: pointer;
  box-shadow: var(--sh-1);
  transition:
    background var(--dur-1) var(--ease),
    transform var(--dur-1) var(--ease);

  &__remove {
    display: none;
    width: 20px;
    height: 20px;
    margin-right: -4px;
    color: var(--c-a-red);
  }

  &:hover {
    background: var(--c-n-50);

    .player-chip__remove {
      display: block;
    }

    .player-chip__name {
      text-decoration: line-through;
    }
  }

  &:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
  }

  &--new {
    box-shadow:
      0 0 0 3px var(--c-gold),
      var(--sh-1);
    animation: player-chip-pop var(--dur-3) var(--ease);
  }

  &--offline {
    background: rgb(255 255 255 / 55%);
    color: var(--c-n-600);
  }

  &--me {
    background: var(--c-brand-100);
    color: var(--c-brand-800);
    cursor: default;

    &:hover {
      background: var(--c-brand-100);

      .player-chip__name {
        text-decoration: none;
      }
    }
  }
}

@keyframes player-chip-pop {
  0% {
    opacity: 0;
    transform: scale(0.6);
  }

  70% {
    transform: scale(1.06);
  }

  100% {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
