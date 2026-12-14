<script setup lang="ts">
/** QR code plus PIN for joining a room. The QR code encodes `joinUrl`. */
const props = withDefaults(
  defineProps<{
    pin: string;
    joinUrl: string;
    title?: string;
    joinHost?: string;
    /** Shows a confirmation on the copy button after the link was copied. */
    copied?: boolean;
  }>(),
  { title: "Скануй і грай!", joinHost: "kvizo.app" },
);

defineEmits<{ copyLink: [] }>();

const formattedPin = computed(() => formatPin(props.pin));
</script>

<template>
  <UiCard as="section" class="join-code" aria-label="Як приєднатися">
    <h1 class="join-code__title">{{ title }}</h1>
    <div
      class="join-code__qr"
      role="img"
      :aria-label="`QR-код для входу в кімнату ${formattedPin}`"
    >
      <GameQrCode :value="joinUrl" />
    </div>
    <div class="join-code__manual">
      <span class="join-code__hint">
        або відкрий <b>{{ joinHost }}</b> і введи PIN
      </span>
      <GamePin :pin="pin" class="join-code__pin" />
      <UiButton variant="ghost" size="sm" @click="$emit('copyLink')">
        <UiIcon :name="copied ? 'check' : 'link'" :stroke-width="2.2" />
        {{ copied ? "Посилання скопійовано" : "Скопіювати посилання" }}
      </UiButton>
    </div>
  </UiCard>
</template>

<style lang="scss" scoped>
.join-code {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s-5);
  text-align: center;

  &__title {
    font: var(--fw-black) 26px / 1.2 var(--font);
  }

  &__qr {
    width: 100%;
    max-width: 280px;
    aspect-ratio: 1;
    padding: var(--s-4);
    border-radius: var(--r-md);
    background: #fff;
  }

  &__manual {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  &__hint {
    color: var(--c-text-muted);
    font: var(--fw-semi) 15px / 1.4 var(--font);

    b {
      color: var(--c-text);
    }
  }

  &__pin {
    color: var(--c-brand-800);
  }

  @include media-down($lg) {
    flex-flow: row wrap;
    justify-content: center;
    text-align: left;

    &__qr {
      max-width: 220px;
    }
  }

  @include media-down($md) {
    flex-direction: column;
    text-align: center;

    &__qr {
      max-width: 200px;
    }
  }
}
</style>
