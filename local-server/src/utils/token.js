import crypto from "node:crypto";

export function createToken(openid) {
  const random = crypto.randomBytes(16).toString("hex");
  return `token_${openid}_${Date.now()}_${random}`;
}

export function isTokenValid(token) {
  return typeof token === "string" && token.startsWith("token_");
}
