import crypto from "node:crypto";

// 模拟微信 auth.code2Session：code -> openid。
export function getOpenidByCode(code = "") {
  if (!code) {
    return "";
  }
  const hash = crypto.createHash("md5").update(code).digest("hex");
  return `openid_${hash.slice(0, 16)}`;
}
