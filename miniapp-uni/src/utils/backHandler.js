import { getHistoryStack, popHistory } from "../store/historyStack";

// WebView 页返回规则分发器：按全局历史栈决定回退目标。
export function resolveBackAction() {
  const snapshot = getHistoryStack();
  if (snapshot.length <= 1) {
    return { type: "default-exit" };
  }

  // 弹出当前页记录，取新的栈顶作为目标页。
  popHistory();
  const nextStack = getHistoryStack();
  const target = nextStack[nextStack.length - 1];
  if (!target) {
    return { type: "default-exit" };
  }

  if (target.pageType === "h5") {
    return { type: "h5-back", route: target.route, params: target.params || {} };
  }

  if (target.pageType === "native") {
    return { type: "native-back" };
  }

  return { type: "default-exit" };
}
