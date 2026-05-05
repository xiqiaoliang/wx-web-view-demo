import { parseHash } from "./hashRouter";
import { mpPostMessage } from "./miniProgramBridge";

// 每次页面显示时上报当前 H5 路由给小程序，供全局历史栈更新。
export function syncCurrentRoute(actionType = "forward", title = "") {
  const parsed = parseHash();
  const normalizedAction =
    parsed.params.fromBack === "1" || parsed.params.fromBack === 1 ? "back" : actionType;
  return mpPostMessage({
    type: "h5-route-change",
    route: parsed.route,
    params: parsed.params,
    actionType: normalizedAction,
    title
  });
}

export function notifyTokenExpired() {
  return mpPostMessage({
    type: "h5-token-expired"
  });
}

export function notifyJumpNative(route, params = {}) {
  return mpPostMessage({
    type: "h5-jump-native",
    route,
    params
  });
}
