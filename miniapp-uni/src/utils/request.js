import { SERVER_BASE_URL } from "./constants";

// 小程序端调用本地 Node 服务的统一请求封装。
export function post(path, data = {}, options = {}) {
  const timeout = options.timeout || 15000;
  const retry = options.retry ?? 1;
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${SERVER_BASE_URL}${path}`,
      method: "POST",
      data,
      timeout,
      success: (res) => resolve(res.data || {}),
      fail: (err) => {
        const isTimeout = String(err?.errMsg || "").includes("timeout");
        if (isTimeout && retry > 0) {
          post(path, data, { timeout, retry: retry - 1 }).then(resolve).catch(reject);
          return;
        }
        reject(err);
      }
    });
  });
}
