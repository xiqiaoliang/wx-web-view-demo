// 统一管理预研项目常量，方便本地联调时集中修改。
export const STORAGE_KEYS = {
  TOKEN: "WX_WEBVIEW_TOKEN",
  USER: "WX_WEBVIEW_USER",
  PENDING_CODE: "WX_PENDING_CODE",
  H5_BASE_URL_OVERRIDE: "WX_H5_BASE_URL_OVERRIDE"
};

export const SERVER_BASE_URL = "http://127.0.0.1:3000";
// 微信开发者工具里 web-view 访问本地服务时，localhost 通常比 127.0.0.1 更稳定。
// 真机联调时可通过 STORAGE_KEYS.H5_BASE_URL_OVERRIDE 覆盖为局域网 IP。
export const H5_BASE_URL = "http://localhost:5173";

export const WEBVIEW_HOME_ROUTE = "/pages/home/index";
export const WEBVIEW_LOAD_TIMEOUT = 10000;
