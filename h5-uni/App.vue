<template>
  <router-view />
</template>

<script setup>
import { onMounted } from "vue";
import { initHashWatcher, onHashChange } from "./src/utils/hashRouter";
import { initSessionFromHash } from "./src/utils/sessionSync";

onMounted(() => {
  initSessionFromHash();
  onHashChange(() => {
    initSessionFromHash();
  });
  initHashWatcher();
});
</script>

<style>
body {
  margin: 0;
  background: #f5f7fa;
  color: #1f1f1f;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, "PingFang SC",
    "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
}

#app {
  min-height: 100vh;
}

view {
  display: block;
  box-sizing: border-box;
}

button {
  width: 100%;
  border: 1px solid #d9d9d9;
  border-radius: 10px;
  background: #ffffff;
  color: #1f1f1f;
  padding: 10px 14px;
  text-align: left;
  cursor: pointer;
}
</style>
