<template>
  <view class="page">
    <view class="title">H5 页面 B</view>
    <view class="desc">来源：{{ from }}</view>
    <button class="btn" @click="goHome">回 H5 首页</button>
    <button class="btn" @click="goBack">后退上一页</button>
  </view>
</template>

<script setup>
import { ref } from "vue";
import { onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { syncCurrentRoute } from "../../utils/routeSync";

const from = ref("-");
const route = useRoute();
const router = useRouter();

onMounted(() => {
  from.value = route.query.from || "-";
  syncCurrentRoute("forward", "H5 页面 B");
});

function goHome() {
  router.replace("/pages/home/index?from=page-b");
}

function goBack() {
  router.back();
}
</script>

<style scoped>
.page {
  padding: 16px;
  max-width: 720px;
  margin: 0 auto;
}
.title {
  font-size: 22px;
  font-weight: 600;
  margin-bottom: 12px;
}
.desc {
  margin-bottom: 12px;
  color: #666;
}
.btn {
  margin-bottom: 10px;
}
</style>
