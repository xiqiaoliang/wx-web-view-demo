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
import { onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { syncCurrentRoute, notifyJumpNative } from "../../utils/routeSync";
import { mpNavigateTo } from "../../utils/miniProgramBridge";

const from = ref("-");
const route = useRoute();
const router = useRouter();

onMounted(() => {
  from.value = route.query.from || "-";
  syncCurrentRoute("forward", "H5 页面 A");
});

function goPageB() {
  router.push("/pages/page-b/index?from=page-a");
}

async function goNativeB() {
  await notifyJumpNative("/pages/native-b/index", { from: "h5-page-a" });
  await mpNavigateTo("/pages/native-b/index");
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
