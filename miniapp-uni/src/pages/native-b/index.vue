<template>
  <view class="page">
    <view class="title">原生页面 B</view>
    <button class="btn" @click="goNativeA">跳转原生页面 A</button>
    <button class="btn" @click="goH5PageB">跳转 H5 页面 B</button>
    <button class="btn danger" @click="simulateLogout">模拟 token 失效</button>
  </view>
</template>

<script setup>
import { clearAuth } from "../../utils/auth";
import { pushHistory } from "../../store/historyStack";

function goNativeA() {
  pushHistory({
    pageType: "native",
    route: "/pages/native-a/index",
    params: {},
    actionType: "forward"
  });
  uni.navigateTo({
    url: "/pages/native-a/index"
  });
}

function goH5PageB() {
  pushHistory({
    pageType: "h5",
    route: "/pages/page-b/index",
    params: { from: "native-b" },
    actionType: "forward"
  });
  uni.navigateTo({
    url: "/pages/webview/index?h5Route=/pages/page-b/index&from=native-b"
  });
}

function simulateLogout() {
  clearAuth("manual logout");
  uni.reLaunch({
    url: "/pages/register/index"
  });
}
</script>

<style scoped>
.page {
  padding: 30rpx;
}
.title {
  font-size: 34rpx;
  font-weight: 600;
  margin-bottom: 24rpx;
}
.btn {
  margin-bottom: 18rpx;
}
.danger {
  background: #ffeaea;
  color: #b3261e;
}
</style>
