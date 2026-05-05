import { H5_BASE_URL, WEBVIEW_HOME_ROUTE } from "./constants";

function stringifyUser(user) {
  try {
    return JSON.stringify(user || {});
  } catch (error) {
    return "{}";
  }
}

// 小程序向 H5 统一采用 hash 路由+query 方式传参。
export function buildWebviewUrl({ route = WEBVIEW_HOME_ROUTE, params = {}, token = "", user = null } = {}) {
  const merged = {
    ...params,
    token,
    user: stringifyUser(user)
  };
  const query = Object.entries(merged)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join("&");
  return `${H5_BASE_URL}/#${route}${query ? `?${query}` : ""}`;
}
