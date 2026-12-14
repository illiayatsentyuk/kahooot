<template>
  <div class="main-layout">
    <slot />
  </div>
</template>

<style lang="scss" scoped>
.main-layout {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  width: 100%;
  overflow-x: clip;
}
</style>
