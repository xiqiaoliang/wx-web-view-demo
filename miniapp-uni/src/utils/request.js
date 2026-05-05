import { SERVER_BASE_URL } from "./constants";

// 小程序端调用本地 Node 服务的统一请求封装。
export function post(path, data = {}) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${SERVER_BASE_URL}${path}`,
      method: "POST",
      data,
      timeout: 10000,
      success: (res) => resolve(res.data || {}),
      fail: (err) => reject(err)
    });
  });
}
