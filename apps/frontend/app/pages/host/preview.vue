<script setup lang="ts">
useSeoMeta({ title: "Попередній перегляд · Kvizo" });

const { quiz, activeQuestion, activeIndex } = useQuiz();
</script>

<template>
  <UiStage>
    <UiTopbar>
      <template #start>
        <UiLogo />
        <UiBadge variant="on-dark" size="lg">
          Попередній перегляд · питання {{ activeIndex + 1 }} / {{ quiz.questions.length }}
        </UiBadge>
      </template>
      <template #end>
        <UiButton variant="secondary" to="/host/create">Назад до редактора</UiButton>
      </template>
    </UiTopbar>

    <GameHostQuestionStage
      v-if="activeQuestion"
      :question="activeQuestion"
      :remaining="activeQuestion.timeLimit"
      :answered="0"
      :player-count="0"
      paused
    />
  </UiStage>
</template>
