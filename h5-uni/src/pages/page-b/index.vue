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
import { onLoad, onShow } from "@dcloudio/uni-app";
import { syncCurrentRoute } from "../../utils/routeSync";

const from = ref("-");

onLoad((query) => {
  from.value = query.from || "-";
});

onShow(() => {
  syncCurrentRoute("forward", "H5 页面 B");
});

function goHome() {
  uni.reLaunch({ url: "/pages/home/index?from=page-b" });
}

function goBack() {
  uni.navigateBack({ delta: 1 });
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
.desc {
  margin-bottom: 20rpx;
  color: #666;
}
.btn {
  margin-bottom: 16rpx;
}
</style>
