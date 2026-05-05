// hash 解析工具：统一解析目标路由与参数，支持 hash 变化监听。
const listeners = [];

export function parseHash() {
  const raw = window.location.hash || "#/";
  const content = raw.replace(/^#/, "");
  const [path, query = ""] = content.split("?");
  const params = {};
  query.split("&").forEach((pair) => {
    if (!pair) return;
    const [key, value = ""] = pair.split("=");
    params[decodeURIComponent(key)] = decodeURIComponent(value);
  });
  return {
    route: path || "/pages/home/index",
    params
  };
}

export function onHashChange(callback) {
  listeners.push(callback);
}

function emit() {
  const parsed = parseHash();
  listeners.forEach((cb) => {
    try {
      cb(parsed);
    } catch (error) {
      console.error("[hashRouter] listener error:", error);
    }
  });
}

export function initHashWatcher() {
  window.addEventListener("hashchange", emit);
  emit();
}
