// 仅封装 wx.miniProgram 指定 API，不包含 wx.config 鉴权流程。
function getMiniProgram() {
  if (typeof window === "undefined") return null;
  const wxObj = window.wx;
  if (!wxObj || !wxObj.miniProgram) return null;
  return wxObj.miniProgram;
}

function safeCall(methodName, options = {}) {
  const miniProgram = getMiniProgram();
  if (!miniProgram || typeof miniProgram[methodName] !== "function") {
    console.warn(`[bridge] ${methodName} unavailable`);
    options.fail?.(new Error("miniProgram unavailable"));
    return Promise.resolve(false);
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
