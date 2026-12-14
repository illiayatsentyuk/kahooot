<script setup lang="ts">
import { z } from "zod";

useSeoMeta({ title: "Kvizo · вікторини для класу" });

const PIN_LENGTH = 6;
const LEAVE_REASONS: Record<string, string> = {
  kicked: "Вчитель видалив тебе з кімнати.",
  closed: "Гру завершено, кімната закрилась.",
};

const route = useRoute();
const player = usePlayerGame();
const check = useGameAction();

const leaveMessage = computed(() => LEAVE_REASONS[String(route.query.reason ?? "")]);

const schema = z.object({
  pin: z
    .string()
    .transform((value) => value.replace(/\D/g, ""))
    .pipe(z.string().length(PIN_LENGTH, "PIN має містити 6 цифр")),
});

const { handleSubmit, defineField, errors, setFieldError } = useForm({
  validationSchema: toZodTypedSchema(schema),
  initialValues: { pin: "" },
});
const [pin, pinAttrs] = defineField("pin");

const submit = handleSubmit(async (values) => {
  const room = await check.run(() => player.checkRoom(values.pin));
  if (!room) {
    setFieldError("pin", check.error.value ?? undefined);
    return;
  }
  if (room.isJoinClosed || room.phase !== "lobby") {
    setFieldError("pin", "Гра в цій кімнаті вже почалась.");
    return;
  }
  await navigateTo({ path: "/play/join", query: { pin: values.pin } });
});
</script>

<template>
  <GamePlayerScreen>
    <template #hero>
      <UiStage compact class="home-page__hero">
        <UiLogo />
        <p class="home-page__tagline">Вікторини для класу: учні грають з телефонів</p>
      </UiStage>
    </template>

    <form class="home-page__form" novalidate @submit.prevent="submit">
      <h1 class="home-page__title">Приєднатися до гри</h1>
      <UiAlert v-if="leaveMessage" variant="info">{{ leaveMessage }}</UiAlert>
      <UiField
        v-slot="{ id, describedBy }"
        label="PIN кімнати"
        hint="PIN показує вчитель на екрані"
        :error="errors.pin"
      >
        <UiInput
          :id="id"
          v-model="pin"
          v-bind="pinAttrs"
          pin
          :state="errors.pin ? 'error' : 'default'"
          :aria-describedby="describedBy"
          autocomplete="off"
          maxlength="7"
          placeholder="000 000"
        />
      </UiField>
      <UiButton type="submit" size="lg" block :loading="check.pending.value">
        Далі
        <UiIcon name="arrow-right" :stroke-width="2.5" />
      </UiButton>
    </form>

    <div class="home-page__teacher">
      <span class="home-page__teacher-text">Ти вчитель?</span>
      <UiButton variant="ghost" size="sm" to="/host/create">Створити квіз</UiButton>
    </div>
  </GamePlayerScreen>
</template>

<style lang="scss" scoped>
.home-page {
  &__hero {
    align-items: center;
    gap: var(--s-3);
    padding: var(--s-8) var(--s-4) var(--s-10);
    text-align: center;
  }

  &__tagline {
    color: var(--c-text-on-dark-muted);
    font: var(--fw-semi) var(--fs-md) / 1.4 var(--font);
  }

  &__form {
    display: flex;
    flex-direction: column;
    gap: var(--s-5);
  }

  &__title {
    font: var(--fw-black) 28px / 1.2 var(--font);
  }

  &__teacher {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: var(--s-2);
    margin-top: auto;
    padding-top: var(--s-6);
    border-top: 1px solid var(--c-border);
  }

  &__teacher-text {
    color: var(--c-text-muted);
    font: var(--fw-semi) var(--fs-sm) / 1.3 var(--font);
  }
}
</style>
