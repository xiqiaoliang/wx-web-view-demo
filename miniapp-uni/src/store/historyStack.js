// 全局历史栈：记录 H5 与原生页面统一操作历史。
const stack = [];

function cloneEntry(entry) {
  return JSON.parse(JSON.stringify(entry));
}

export function getHistoryStack() {
  return stack.map((item) => cloneEntry(item));
}

export function pushHistory(entry) {
  stack.push({
    pageType: entry.pageType,
    route: entry.route,
    params: entry.params || {},
    actionType: entry.actionType || "forward",
    ts: Date.now()
  });
}

export function replaceTopHistory(entry) {
  if (!stack.length) {
    pushHistory(entry);
    return;
  }
  stack[stack.length - 1] = {
    pageType: entry.pageType,
    route: entry.route,
    params: entry.params || {},
    actionType: entry.actionType || "forward",
    ts: Date.now()
  };
}

export function popHistory() {
  return stack.pop() || null;
}

export function clearHistory() {
  stack.length = 0;
}

export function ensureRoot(entry) {
  if (!stack.length) {
    pushHistory(entry);
  }
}
