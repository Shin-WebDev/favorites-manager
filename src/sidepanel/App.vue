<template>
  <div class="app">
    <h1>{{ message }}</h1>
    <p>欢迎使用书签管家！123</p>
    <button @click="changeMessage">点击我</button>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

const message = ref("Hello World");

const changeMessage = () => {
  message.value =
    message.value === "Hello World" ? "你好，世界！" : "Hello World";
};
</script>

<style scoped lang="scss">
.app {
  width: 400px;
  height: 100vh;
  padding: 24px;
  background: #ffffff;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

  h1 {
    font-size: 32px;
    color: #0052d9;
    margin-bottom: 16px;
  }

  p {
    font-size: 16px;
    color: #4e5969;
    margin-bottom: 24px;
  }

  button {
    padding: 8px 16px;
    background: #0052d9;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
    transition: background 0.2s;

    &:hover {
      background: #0041b3;
    }

    &:active {
      background: #003399;
    }
  }
}
</style>
