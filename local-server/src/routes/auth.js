import express from "express";
import { getOpenidByCode } from "../utils/wechatMock.js";
import { createToken, isTokenValid } from "../utils/token.js";
import {
  getUserByOpenid,
  getUserByToken,
  saveUser,
  updateUserToken
} from "../store/memoryStore.js";

const router = express.Router();

router.post("/wx-login", (req, res) => {
  const { code } = req.body || {};
  if (!code) {
    res.status(400).json({ success: false, message: "缺少 code" });
    return;
  }
  const openid = getOpenidByCode(code);
  if (!openid) {
    res.status(400).json({ success: false, message: "code 无效" });
    return;
  }
  const existing = getUserByOpenid(openid);
  if (!existing) {
    res.json({
      success: true,
      registered: false,
      message: "用户未注册"
    });
    return;
  }
  const freshToken = createToken(openid);
  const user = updateUserToken(openid, freshToken);
  res.json({
    success: true,
    registered: true,
    token: user.token,
    user: {
      openid: user.openid,
      username: user.username
    }
  });
});

router.post("/register", (req, res) => {
  const { code, username } = req.body || {};
  if (!code || !username) {
    res.status(400).json({ success: false, message: "缺少 code 或 username" });
    return;
  }
  const openid = getOpenidByCode(code);
  if (!openid) {
    res.status(400).json({ success: false, message: "code 无效" });
    return;
  }
  const existing = getUserByOpenid(openid);
  if (existing) {
    res.json({
      success: true,
      token: existing.token,
      user: {
        openid: existing.openid,
        username: existing.username
      },
      message: "用户已注册，直接返回登录态"
    });
    return;
  }
  const token = createToken(openid);
  const createdUser = saveUser({
    openid,
    username: String(username).trim(),
    token
  });
  res.json({
    success: true,
    token: createdUser.token,
    user: {
      openid: createdUser.openid,
      username: createdUser.username
    }
  });
});

router.post("/verify-token", (req, res) => {
  const { token } = req.body || {};
  if (!isTokenValid(token)) {
    res.json({ valid: false });
    return;
  }
  const user = getUserByToken(token);
  if (!user) {
    res.json({ valid: false });
    return;
  }
  res.json({
    valid: true,
    token: user.token,
    user: {
      openid: user.openid,
      username: user.username
    }
  });
});

export default router;
