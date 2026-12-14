<script setup lang="ts">
definePageMeta({ middleware: "player-session" });
useSeoMeta({ title: "Очікування · Kvizo" });

const player = usePlayerGame();
const { view, me, fullName, color, playerCount } = player;

const meLabel = computed(() => me.value?.className || "це ти");

function changeName() {
  return navigateTo({ path: "/play/join", query: { pin: view.value?.pin, rename: "1" } });
}
</script>

<template>
  <GamePlayerScreen tone="stage" centered>
    <template #top>
      <UiLogo class="player-lobby__logo" />
      <span>PIN {{ formatPin(view?.pin ?? "") }}</span>
    </template>

    <UiAvatar :name="fullName" :color="color" size="xl" />
    <h1 class="player-lobby__title">Ти в грі!</h1>
    <GamePlayerChip :name="fullName" :color="color" :me-label="meLabel" me />
    <p class="player-lobby__text">
      Дивись на екран у класі — гра почнеться, щойно вчитель натисне «Почати».
    </p>
    <div class="player-lobby__dots" aria-hidden="true">
      <i v-for="dot in 3" :key="dot" class="player-lobby__dot" />
    </div>
    <UiBadge variant="on-dark">{{ playerCount }} учнів у кімнаті</UiBadge>
    <UiButton variant="on-dark" size="sm" class="player-lobby__rename" @click="changeName">
      Змінити ім'я
    </UiButton>
  </GamePlayerScreen>
</template>

<style lang="scss" scoped>
.player-lobby {
  &__logo {
    font-size: 20px;
  }

  &__title {
    font: var(--fw-black) 30px / 1.2 var(--font);
  }

  &__text {
    max-width: 280px;
    color: var(--c-text-on-dark-muted);
    font: var(--fw-semi) var(--fs-md) / 1.5 var(--font);
  }

  &__dots {
    display: flex;
    gap: var(--s-2);
  }

  &__dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #fff;
    animation: player-lobby-blink 1.2s var(--ease) infinite;

    &:nth-child(2) {
      animation-delay: 0.2s;
    }

    &:nth-child(3) {
      animation-delay: 0.4s;
    }
  }

  &__rename {
    margin-top: var(--s-4);
  }
}

@keyframes player-lobby-blink {
  0%,
  100% {
    opacity: 0.25;
  }

  50% {
    opacity: 1;
  }
}
</style>
