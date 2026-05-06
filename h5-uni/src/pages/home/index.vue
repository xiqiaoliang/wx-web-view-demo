<template>
  <view class="page">
    <view class="title">H5 首页（WebView 承载）</view>
    <view class="card">
      <view>token：{{ session.token || "未获取" }}</view>
      <view>user：{{ userText }}</view>
    </view>
    <button class="btn" @click="goPageA">H5 -> H5 页面 A</button>
    <button class="btn" @click="goPageB">H5 -> H5 页面 B</button>
    <button class="btn" @click="goNativeA">H5 -> 小程序原生页 A</button>
    <button class="btn danger" @click="reportTokenExpired">通知小程序 token 失效</button>
  </view>
</template>

<script setup>
import { computed } from "vue";
import { onMounted } from "vue";
import { useRouter } from "vue-router";
import { getSession } from "../../utils/sessionSync";
import { syncCurrentRoute, notifyJumpNative, notifyTokenExpired } from "../../utils/routeSync";
import { mpNavigateTo } from "../../utils/miniProgramBridge";

const session = getSession();
const router = useRouter();
const userText = computed(() => {
  if (!session.user) return "未获取";
  return JSON.stringify(session.user);
});

onMounted(() => {
  syncCurrentRoute("forward", "H5 首页");
});

function goPageA() {
  router.push("/pages/page-a/index?from=home");
}

function goPageB() {
  router.push("/pages/page-b/index?from=home");
}

async function goNativeA() {
  await notifyJumpNative("/pages/native-a/index", { from: "h5-home" });
  await mpNavigateTo("/pages/native-a/index");
}

function reportTokenExpired() {
  notifyTokenExpired();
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
.card {
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 12px;
  border: 1px solid #e8e8e8;
  line-height: 1.5;
  word-break: break-all;
}
.btn {
  margin-bottom: 10px;
}
.danger {
  background: #ffe9e9;
  color: #ba1a1a;
  border-color: #ffcaca;
}
</style>
