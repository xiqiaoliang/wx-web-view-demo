<template>
  <view class="register-page">
    <view class="card">
      <view class="title">完善注册信息</view>
      <input
        v-model="username"
        class="input"
        placeholder="请输入用户名（必填）"
        maxlength="30"
      />

      <button class="btn secondary" @click="handleChooseAndUpload">
        选择文件并触发上传（预研）
      </button>
      <button class="btn primary" :loading="submitting" @click="handleSubmit">
        提交注册并进入 WebView
      </button>
      <view class="tip">说明：上传仅验证小程序原生能力触发，不处理服务端存储业务。</view>
    </view>
  </view>
</template>

<script setup>
import { ref } from "vue";
import { SERVER_BASE_URL } from "../../utils/constants";
import { registerUser } from "../../utils/auth";
import { clearHistory, ensureRoot } from "../../store/historyStack";

const username = ref("");
const submitting = ref(false);

function handleChooseAndUpload() {
  uni.chooseMessageFile({
    count: 1,
    type: "file",
    success: (chooseRes) => {
      const file = chooseRes.tempFiles?.[0];
      if (!file) {
        uni.showToast({ title: "未选择文件", icon: "none" });
        return;
      }
      uni.uploadFile({
        url: `${SERVER_BASE_URL}/api/mock/upload-trigger`,
        filePath: file.path,
        name: "file",
        formData: {
          remark: "仅触发上传流程"
        },
        success: () => {
          uni.showToast({ title: "上传触发成功", icon: "none" });
        },
        fail: (error) => {
          console.warn("[register] upload trigger failed:", error);
          uni.showToast({ title: "上传触发失败（预期可容错）", icon: "none" });
        }
      });
    },
    fail: (error) => {
      console.warn("[register] choose file failed:", error);
      uni.showToast({ title: "选择文件失败", icon: "none" });
    }
  });
}

async function handleSubmit() {
  const name = username.value.trim();
  if (!name) {
    uni.showToast({ title: "用户名不能为空", icon: "none" });
    return;
  }
  submitting.value = true;
  try {
    await registerUser(name);
    clearHistory();
    ensureRoot({
      pageType: "h5",
      route: "/pages/home/index",
      params: {},
      actionType: "forward"
    });
    uni.reLaunch({
      url: "/pages/webview/index"
    });
  } catch (error) {
    console.error("[register] failed:", error);
    uni.showToast({ title: error.message || "注册失败", icon: "none" });
  } finally {
    submitting.value = false;
  }
}
</script>

<style scoped>
.register-page {
  min-height: 100vh;
  padding: 32rpx;
  box-sizing: border-box;
}
.card {
  background: #fff;
  border-radius: 18rpx;
  padding: 28rpx;
}
.title {
  font-size: 34rpx;
  font-weight: 600;
  margin-bottom: 24rpx;
}
.input {
  border: 1px solid #ddd;
  border-radius: 12rpx;
  padding: 20rpx;
  margin-bottom: 24rpx;
}
.btn {
  margin-bottom: 20rpx;
}
.primary {
  background: #1677ff;
  color: #fff;
}
.secondary {
  background: #f2f6ff;
  color: #2b4d91;
}
.tip {
  font-size: 24rpx;
  color: #888;
}
</style>
