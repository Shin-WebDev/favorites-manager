<template>
  <AppLayout />
</template>

<script setup lang="ts">
import AppLayout from "./components/Layout/AppLayout.vue";
</script>

<style lang="scss">
// 全局样式重置
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

#app {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}
</style>
