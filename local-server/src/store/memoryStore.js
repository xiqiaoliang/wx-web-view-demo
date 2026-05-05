// 预研场景使用内存存储，服务重启后数据清空。
const usersByOpenid = new Map();
const usersByToken = new Map();

export function getUserByOpenid(openid) {
  return usersByOpenid.get(openid) || null;
}

export function getUserByToken(token) {
  return usersByToken.get(token) || null;
}

export function saveUser(user) {
  usersByOpenid.set(user.openid, user);
  usersByToken.set(user.token, user);
  return user;
}

export function updateUserToken(openid, token) {
  const existing = usersByOpenid.get(openid);
  if (!existing) {
    return null;
  }
  usersByToken.delete(existing.token);
  existing.token = token;
  usersByToken.set(token, existing);
  return existing;
}
