<template>
  <view class="page">
    <view class="title">原生页面 A</view>
    <button class="btn" @click="goNativeB">跳转原生页面 B</button>
    <button class="btn" @click="goH5PageA">跳转 H5 页面 A</button>
    <button class="btn" @click="goWebviewHome">回 WebView 首页</button>
  </view>
</template>

<script setup>
import { pushHistory } from "../../store/historyStack";

function goNativeB() {
  pushHistory({
    pageType: "native",
    route: "/pages/native-b/index",
    params: {},
    actionType: "forward"
  });
  uni.navigateTo({
    url: "/pages/native-b/index"
  });
}

function goH5PageA() {
  pushHistory({
    pageType: "h5",
    route: "/pages/page-a/index",
    params: { from: "native-a" },
    actionType: "forward"
  });
  uni.navigateTo({
    url: "/pages/webview/index?h5Route=/pages/page-a/index&from=native-a"
  });
}

function goWebviewHome() {
  uni.navigateTo({
    url: "/pages/webview/index?h5Route=/pages/home/index&from=native-a"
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
</style>
