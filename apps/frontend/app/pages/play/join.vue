<script setup lang="ts">
import { z } from "zod";
import type { RoomSummary } from "~/types/realtime";

const PIN_PATTERN = /^\d{6}$/;

definePageMeta({
  middleware: (to) => (PIN_PATTERN.test(String(to.query.pin ?? "")) ? undefined : navigateTo("/")),
});
useSeoMeta({ title: "Вхід у гру · Kvizo" });

const route = useRoute();
const player = usePlayerGame();
const roomCheck = useGameAction();
const submitAction = useGameAction();

const pin = computed(() => String(route.query.pin));
const room = ref<RoomSummary | null>(null);
const isRenaming = computed(
  () => route.query.rename === "1" && player.view.value?.pin === pin.value,
);
const roomSubtitle = computed(() =>
  [room.value?.title, room.value?.className].filter(Boolean).join(" · "),
);
const roomUnavailable = computed(() => {
  if (roomCheck.error.value) return roomCheck.error.value;
  const isClosed = room.value && (room.value.isJoinClosed || room.value.phase !== "lobby");
  if (isClosed && !isRenaming.value) return "Гра в цій кімнаті вже почалась.";
  return null;
});

const schema = z.object({
  firstName: z.string().trim().min(1, "Введи ім'я").max(30, "Не довше 30 символів"),
  lastName: z.string().trim().min(1, "Введи прізвище").max(30, "Не довше 30 символів"),
  className: z.string().trim().max(10, "Не довше 10 символів"),
});

const me = player.me.value;
const { handleSubmit, defineField, errors, setFieldValue } = useForm({
  validationSchema: toZodTypedSchema(schema),
  initialValues:
    isRenaming.value && me
      ? { firstName: me.firstName, lastName: me.lastName, className: me.className }
      : { firstName: "", lastName: "", className: "" },
});
const [firstName, firstNameAttrs] = defineField("firstName");
const [lastName, lastNameAttrs] = defineField("lastName");
const [className, classNameAttrs] = defineField("className");

onMounted(async () => {
  room.value = (await roomCheck.run(() => player.checkRoom(pin.value))) ?? null;
  if (room.value?.className && !isRenaming.value && !className.value) {
    setFieldValue("className", room.value.className);
  }
});

const submit = handleSubmit((values) =>
  submitAction.run(async () => {
    if (isRenaming.value) await player.rename(values);
    else await player.join(pin.value, values);
    await navigateTo(PLAYER_PHASE_ROUTES.lobby);
  }),
);
</script>

<template>
  <GamePlayerScreen>
    <template #hero>
      <UiStage compact class="join-page__hero">
        <UiLogo />
        <UiBadge v-if="room" variant="on-dark" size="lg">
          <UiIcon name="check" :size="16" :stroke-width="3" />
          Кімната {{ formatPin(pin) }} знайдена
        </UiBadge>
        <UiBadge v-else variant="on-dark" size="lg">Кімната {{ formatPin(pin) }}</UiBadge>
        <span v-if="roomSubtitle" class="join-page__subtitle">{{ roomSubtitle }}</span>
      </UiStage>
    </template>

    <form class="join-page__form" novalidate @submit.prevent="submit">
      <h1 class="join-page__title">{{ isRenaming ? "Змінити ім'я" : "Як тебе звати?" }}</h1>
      <UiAlert v-if="roomUnavailable" variant="error">{{ roomUnavailable }}</UiAlert>
      <UiAlert v-else-if="submitAction.error.value" variant="error">
        {{ submitAction.error.value }}
      </UiAlert>
      <UiField v-slot="{ id, describedBy }" label="Ім'я" :error="errors.firstName">
        <UiInput
          :id="id"
          v-model="firstName"
          v-bind="firstNameAttrs"
          :state="errors.firstName ? 'error' : 'default'"
          :aria-describedby="describedBy"
          autocomplete="given-name"
        />
      </UiField>
      <UiField
        v-slot="{ id, describedBy }"
        label="Прізвище"
        hint="Вчитель побачить ім'я та прізвище у результатах"
        :error="errors.lastName"
      >
        <UiInput
          :id="id"
          v-model="lastName"
          v-bind="lastNameAttrs"
          :state="errors.lastName ? 'error' : 'default'"
          :aria-describedby="describedBy"
          autocomplete="family-name"
        />
      </UiField>
      <UiField
        v-slot="{ id, describedBy }"
        label="Клас"
        note="· необов'язково"
        :error="errors.className"
      >
        <UiInput
          :id="id"
          v-model="className"
          v-bind="classNameAttrs"
          :state="errors.className ? 'error' : 'default'"
          :aria-describedby="describedBy"
          placeholder="Наприклад, 5-Б"
        />
      </UiField>
      <UiButton
        type="submit"
        size="lg"
        block
        :loading="submitAction.pending.value"
        :disabled="Boolean(roomUnavailable)"
        class="join-page__submit"
      >
        {{ isRenaming ? "Зберегти" : "Увійти в гру" }}
      </UiButton>
      <UiButton variant="ghost" size="sm" to="/" class="join-page__other">
        Інша кімната? Ввести PIN
      </UiButton>
    </form>
  </GamePlayerScreen>
</template>

<style lang="scss" scoped>
.join-page {
  &__hero {
    align-items: center;
    gap: 14px;
    padding: var(--s-5) var(--s-4) 28px;
    text-align: center;
  }

  &__subtitle {
    color: var(--c-text-on-dark-muted);
    font: var(--fw-semi) var(--fs-sm) / 1.4 var(--font);
  }

  &__form {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  &__title {
    font: var(--fw-black) 28px / 1.2 var(--font);
  }

  &__submit {
    margin-top: 6px;
  }

  &__other {
    align-self: center;
  }
}
</style>
