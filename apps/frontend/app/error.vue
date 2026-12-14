<template>
  <NuxtLayout>
    <div class="error-page">
      <div class="error-page__status-container">
        <h1 class="error-page__status">404</h1>
        <div class="shadow-ellipse"></div>
      </div>
      <h2 class="error-page__title">Page not found</h2>
      <div class="error-page__links">
        <button type="button" class="error-page__link">Go to home</button>
      </div>
    </div>
  </NuxtLayout>
</template>

<style lang="scss" scoped>
.error-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 1120px;
  margin: 120px auto 0;

  &__title {
    font-size: 48px;
    font-weight: 700;
    line-height: 67px;
    color: var(--text-primary);
  }

  &__status-container {
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
    max-width: 306px;
    width: 100%;
  }

  &__status {
    font-size: 64px;
    font-weight: 700;
    color: var(--text-secondary);
  }

  &__title {
    margin-top: 24px;
    font-size: 24px;
    font-weight: 700;
    line-height: 100%;
    color: var(--text-secondary);
  }

  &__links {
    margin-top: 8px;
    display: flex;
    flex-direction: row;
    align-items: center;
  }

  &__link {
    padding: 18px 16px;
    color: var(--primary-blue);
    font-size: 16px;
    font-weight: 500;
    transition: var(--default-transition);
    background: none;
    border: none;
    cursor: pointer;

    &:hover {
      color: var(--primary-hover);
    }
  }
}

.shadow-ellipse {
  position: absolute;
  bottom: -50px;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 50%;
  height: 43px;
  background-color: var(--primary-blue);
  border-radius: 100%;
  opacity: 0.5;
  filter: blur(28px);
}
</style>
