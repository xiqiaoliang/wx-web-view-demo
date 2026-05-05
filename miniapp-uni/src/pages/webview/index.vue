<template>
  <view class="webview-page">
    <view v-if="loadError" class="fallback">
      <view class="fallback-title">页面加载失败</view>
      <view class="fallback-desc">请检查 H5 服务是否启动，或点击重试。</view>
      <button class="retry-btn" @click="reloadWebview">重试</button>
    </view>
    <web-view
      v-else
      :src="webviewSrc"
      @message="handleMessage"
      @load="handleLoad"
      @error="handleError"
    />
  </view>
</template>

<script setup>
import { onLoad, onBackPress } from "@dcloudio/uni-app";
import { ref } from "vue";
import { getAuthInfo, bootstrapAuthFlow, clearAuth } from "../../utils/auth";
import { WEBVIEW_LOAD_TIMEOUT, WEBVIEW_HOME_ROUTE } from "../../utils/constants";
import { buildWebviewUrl } from "../../utils/webviewUrl";
import {
  clearHistory,
  ensureRoot,
  popHistory,
  pushHistory,
  replaceTopHistory
} from "../../store/historyStack";
import { resolveBackAction } from "../../utils/backHandler";

const webviewSrc = ref("");
const loadError = ref(false);
let loadingTimer = null;

function parseIncomingData(payload) {
  if (!payload) {
    return {};
  }
  if (typeof payload === "string") {
    try {
      return JSON.parse(payload);
    } catch (error) {
      return {};
    }
  }
  return payload;
}

function updateSrc(route, params = {}) {
  const auth = getAuthInfo();
  webviewSrc.value = buildWebviewUrl({
    route: route || WEBVIEW_HOME_ROUTE,
    params,
    token: auth.token,
    user: auth.user
  });
}

function initWebview(route = WEBVIEW_HOME_ROUTE, params = {}) {
  loadError.value = false;
  clearTimeout(loadingTimer);
  updateSrc(route, params);
  loadingTimer = setTimeout(() => {
    loadError.value = true;
  }, WEBVIEW_LOAD_TIMEOUT);
}

function handleLoad() {
  clearTimeout(loadingTimer);
}

function handleError(error) {
  console.error("[webview] load error:", error);
  clearTimeout(loadingTimer);
  loadError.value = true;
}

function reloadWebview() {
  const auth = getAuthInfo();
  initWebview(WEBVIEW_HOME_ROUTE, { retryTs: Date.now(), token: auth.token });
}

function handleMessage(event) {
  const list = event.detail?.data || [];
  const last = list.length ? list[list.length - 1] : {};
  const payload = parseIncomingData(last);
  if (!payload.type) {
    return;
  }

  if (payload.type === "h5-route-change") {
    const entry = {
      pageType: "h5",
      route: payload.route || WEBVIEW_HOME_ROUTE,
      params: payload.params || {},
      actionType: payload.actionType || "forward"
    };
    if (entry.actionType === "back") {
      popHistory();
      replaceTopHistory(entry);
    } else if (entry.actionType === "replace") {
      replaceTopHistory(entry);
    } else {
      pushHistory(entry);
    }
    if (payload.title) {
      uni.setNavigationBarTitle({ title: payload.title });
    }
  }

  if (payload.type === "h5-token-expired") {
    clearAuth("h5 reported token expired");
    bootstrapAuthFlow();
  }

  if (payload.type === "h5-jump-native" && payload.route) {
    pushHistory({
      pageType: "native",
      route: payload.route,
      params: payload.params || {},
      actionType: "forward"
    });
  }
}

onLoad((query) => {
  const auth = getAuthInfo();
  if (!auth.token) {
    bootstrapAuthFlow();
    return;
  }
  clearHistory();
  ensureRoot({
    pageType: "h5",
    route: query.h5Route || WEBVIEW_HOME_ROUTE,
    params: {},
    actionType: "forward"
  });
  initWebview(query.h5Route || WEBVIEW_HOME_ROUTE, query || {});
});

onBackPress(() => {
  const result = resolveBackAction();
  if (result.type === "h5-back") {
    updateSrc(result.route, {
      ...result.params,
      fromBack: 1,
      backTs: Date.now()
    });
    return true;
  }
  if (result.type === "native-back") {
    uni.navigateBack({ delta: 1 });
    return true;
  }
  return false;
});
</script>

<style scoped>
.webview-page {
  height: 100vh;
}
.fallback {
  height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 32rpx;
  box-sizing: border-box;
  text-align: center;
}
.fallback-title {
  font-size: 34rpx;
  font-weight: 600;
}
.fallback-desc {
  margin: 16rpx 0 28rpx;
  color: #666;
}
.retry-btn {
  width: 280rpx;
  background: #1677ff;
  color: #fff;
}
</style>
