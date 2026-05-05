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
import { onShow } from "@dcloudio/uni-app";
import { getSession } from "../../utils/sessionSync";
import { syncCurrentRoute, notifyJumpNative, notifyTokenExpired } from "../../utils/routeSync";
import { mpNavigateTo } from "../../utils/miniProgramBridge";

const session = getSession();
const userText = computed(() => {
  if (!session.user) return "未获取";
  return JSON.stringify(session.user);
});

onShow(() => {
  syncCurrentRoute("forward", "H5 首页");
});

function goPageA() {
  uni.navigateTo({ url: "/pages/page-a/index?from=home" });
}

function goPageB() {
  uni.navigateTo({ url: "/pages/page-b/index?from=home" });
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
  padding: 24rpx;
}
.title {
  font-size: 34rpx;
  font-weight: 600;
  margin-bottom: 20rpx;
}
.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}
.btn {
  margin-bottom: 16rpx;
}
.danger {
  background: #ffe9e9;
  color: #ba1a1a;
}
</style>
