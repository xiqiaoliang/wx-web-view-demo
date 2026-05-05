// 仅封装 wx.miniProgram 指定 API，不包含 wx.config 鉴权流程。
let envResolved = false;
let envIsMiniProgram = false;
let envPromise = null;

function getMiniProgram() {
  if (typeof window === 'undefined') {
    return null;
  }
  if (window.__WX_JSSDK__?.miniProgram) {
    return window.__WX_JSSDK__.miniProgram;
  }
  if (window.wx?.miniProgram) {
    return window.wx.miniProgram;
  }
  try {
    return window.parent?.wx?.miniProgram || null;
  } catch (_e) {
    return null;
  }
}
function detectByGlobalHints() {
  if (typeof window === "undefined") return false;
  const env = window.__wxjs_environment;
  if (env === "miniprogram") return true;
  const ua = (window.navigator?.userAgent || "").toLowerCase();
  // 在微信内嵌小程序 WebView 中通常会携带 miniProgram 标识。
  return ua.includes("miniprogram");
}

function waitBridgeReady(timeoutMs = 1200) {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if (window.WeixinJSBridge) {
      resolve(true);
      return;
    }
    let done = false;
    const onReady = () => {
      if (done) return;
      done = true;
      resolve(true);
    };
    window.document?.addEventListener("WeixinJSBridgeReady", onReady, { once: true });
    setTimeout(() => {
      if (done) return;
      done = true;
      resolve(false);
    }, timeoutMs);
  });
}

async function detectByGetEnv() {
  const bridgeReady = await waitBridgeReady();
  if (!bridgeReady) return false;
  const miniProgram = getMiniProgram();
  if (!miniProgram || typeof miniProgram.getEnv !== "function") return false;
  return new Promise((resolve) => {
    let done = false;
    miniProgram.getEnv((res) => {
      if (done) return;
      done = true;
      resolve(Boolean(res?.miniprogram));
    });
    // 老环境偶发回调不触发，增加超时兜底。
    setTimeout(() => {
      if (done) return;
      done = true;
      resolve(false);
    }, 1200);
  });
}

async function isMiniProgramWebView() {
  if (envResolved) return envIsMiniProgram;
  if (!envPromise) {
    envPromise = (async () => {
      if (detectByGlobalHints()) {
        envResolved = true;
        envIsMiniProgram = true;
        return true;
      }
      envIsMiniProgram = await detectByGetEnv();
      envResolved = true;
      return envIsMiniProgram;
    })().finally(() => {
      envPromise = null;
    });
  }
  return envPromise;
}

async function safeCall(methodName, options = {}) {
  const inMiniProgram = await isMiniProgramWebView();
  if (!inMiniProgram) {
    console.info(`[bridge] skip ${methodName}: not in miniprogram webview`);
    options.fail?.(new Error("not in miniprogram webview"));
    return false;
  }
  const miniProgram = getMiniProgram();
  if (!miniProgram || typeof miniProgram[methodName] !== "function") {
    console.warn(`[bridge] ${methodName} unavailable`);
    options.fail?.(new Error("miniProgram unavailable"));
    return false;
  }
  return new Promise((resolve) => {
    miniProgram[methodName]({
      ...options,
      success: (res) => {
        console.log(`[bridge] ${methodName} success`, res);
        options.success?.(res);
        resolve(true);
      },
      fail: (err) => {
        console.error(`[bridge] ${methodName} fail`, err);
        options.fail?.(err);
        resolve(false);
      }
    });
  });
}

export function mpNavigateTo(url) {
  if (!url) return Promise.resolve(false);
  return safeCall("navigateTo", { url });
}

export function mpNavigateBack(delta = 1) {
  return safeCall("navigateBack", { delta });
}

export function mpSwitchTab(url) {
  if (!url) return Promise.resolve(false);
  return safeCall("switchTab", { url });
}

export function mpReLaunch(url) {
  if (!url) return Promise.resolve(false);
  return safeCall("reLaunch", { url });
}

export function mpRedirectTo(url) {
  if (!url) return Promise.resolve(false);
  return safeCall("redirectTo", { url });
}

// 通信失败时提供轻量重试，便于预研排查。
export async function mpPostMessage(data, retry = 1) {
  const ok = await safeCall("postMessage", { data });
  if (!ok && retry > 0) {
    console.warn("[bridge] postMessage retrying...");
    return mpPostMessage(data, retry - 1);
  }
  return ok;
}
