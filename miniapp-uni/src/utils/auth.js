import { post } from "./request";
import { STORAGE_KEYS } from "./constants";
import { clearHistory } from "../store/historyStack";

function saveAuth(token, user) {
  uni.setStorageSync(STORAGE_KEYS.TOKEN, token);
  uni.setStorageSync(STORAGE_KEYS.USER, user);
}

export function clearAuth(reason = "") {
  if (reason) {
    console.warn("[auth] clear auth:", reason);
  }
  uni.removeStorageSync(STORAGE_KEYS.TOKEN);
  uni.removeStorageSync(STORAGE_KEYS.USER);
  uni.removeStorageSync(STORAGE_KEYS.PENDING_CODE);
  clearHistory();
}

export function getAuthInfo() {
  return {
    token: uni.getStorageSync(STORAGE_KEYS.TOKEN) || "",
    user: uni.getStorageSync(STORAGE_KEYS.USER) || null
  };
}

export function wxLoginCode() {
  return new Promise((resolve, reject) => {
    uni.login({
      provider: "weixin",
      success: (res) => resolve(res.code),
      fail: (err) => reject(err)
    });
  });
}

async function goRegisterPage() {
  const pages = getCurrentPages();
  const currentRoute = pages.length ? pages[pages.length - 1].route : "";
  if (currentRoute !== "pages/register/index") {
    uni.reLaunch({ url: "/pages/register/index" });
  }
}

async function goWebviewHome() {
  const pages = getCurrentPages();
  const currentRoute = pages.length ? pages[pages.length - 1].route : "";
  if (currentRoute !== "pages/webview/index") {
    uni.reLaunch({ url: "/pages/webview/index" });
  }
}

export async function verifyLocalToken() {
  const token = uni.getStorageSync(STORAGE_KEYS.TOKEN);
  if (!token) {
    return { valid: false };
  }
  try {
    const res = await post("/api/auth/verify-token", { token });
    if (res.valid) {
      saveAuth(res.token, res.user);
      return { valid: true, token: res.token, user: res.user };
    }
    clearAuth("token invalid");
    return { valid: false };
  } catch (error) {
    console.error("[auth] verify token error:", error);
    return { valid: false };
  }
}

export async function loginWithCode(code) {
  const res = await post("/api/auth/wx-login", { code });
  if (res.registered) {
    saveAuth(res.token, res.user);
    return { registered: true, token: res.token, user: res.user };
  }
  uni.setStorageSync(STORAGE_KEYS.PENDING_CODE, code);
  return { registered: false };
}

export async function registerUser(username) {
  const cachedCode = uni.getStorageSync(STORAGE_KEYS.PENDING_CODE);
  const code = cachedCode || (await wxLoginCode());
  const res = await post("/api/auth/register", { code, username });
  if (!res.success) {
    throw new Error(res.message || "注册失败");
  }
  saveAuth(res.token, res.user);
  uni.removeStorageSync(STORAGE_KEYS.PENDING_CODE);
  return res;
}

// 小程序启动登录流程：优先 token 校验，其次 wx.login+后端登录判定。
export async function bootstrapAuthFlow() {
  try {
    const tokenState = await verifyLocalToken();
    if (tokenState.valid) {
      await goWebviewHome();
      return;
    }
    const code = await wxLoginCode();
    const loginRes = await loginWithCode(code);
    if (loginRes.registered) {
      await goWebviewHome();
      return;
    }
    await goRegisterPage();
  } catch (error) {
    console.error("[auth] bootstrap failed:", error);
    const msg = String(error?.errMsg || error?.message || "");
    uni.showToast({
      title: msg.includes("timeout") ? "本地服务连接超时" : "登录初始化失败",
      icon: "none"
    });
    await goRegisterPage();
  }
}
