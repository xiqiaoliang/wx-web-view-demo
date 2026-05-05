import { parseHash } from "./hashRouter";

const TOKEN_KEY = "H5_WEBVIEW_TOKEN";
const USER_KEY = "H5_WEBVIEW_USER";

function parseUser(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(decodeURIComponent(raw));
  } catch (error) {
    console.warn("[session] parse user failed:", error);
    return null;
  }
}

// 从小程序传入的 hash 参数提取登录态并持久化。
export function initSessionFromHash() {
  const { params } = parseHash();
  if (params.token) {
    localStorage.setItem(TOKEN_KEY, params.token);
  }
  if (params.user) {
    localStorage.setItem(USER_KEY, JSON.stringify(parseUser(params.user) || {}));
  }
}

export function getSession() {
  const token = localStorage.getItem(TOKEN_KEY) || "";
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
  } catch (error) {
    user = null;
  }
  return { token, user };
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}
