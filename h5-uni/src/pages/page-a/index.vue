<template>
  <view class="page">
    <view class="title">H5 页面 A</view>
    <view class="desc">来源：{{ from }}</view>
    <button class="btn" @click="goPageB">前进到 H5 页面 B</button>
    <button class="btn" @click="goNativeB">跳转小程序原生页 B</button>
    <button class="btn" @click="goBack">H5 内部返回</button>
  </view>
</template>

<script setup>
import { ref } from "vue";
import { onLoad, onShow } from "@dcloudio/uni-app";
import { syncCurrentRoute, notifyJumpNative } from "../../utils/routeSync";
import { mpNavigateTo } from "../../utils/miniProgramBridge";

const from = ref("-");

onLoad((query) => {
  from.value = query.from || "-";
});

onShow(() => {
  syncCurrentRoute("forward", "H5 页面 A");
});

function goPageB() {
  uni.navigateTo({ url: "/pages/page-b/index?from=page-a" });
}

async function goNativeB() {
  await notifyJumpNative("/pages/native-b/index", { from: "h5-page-a" });
  await mpNavigateTo("/pages/native-b/index");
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
