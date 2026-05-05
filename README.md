# 微信小程序 WebView 技术预研项目

本仓库包含 3 套独立工程，用于本地验证「uni-app 小程序端 + uni-app H5 端 + Node.js 服务端」的 WebView 全链路协作能力。

## 预研目标与核心验证点

- 验证小程序端（原生页 + 单一 WebView）与 H5 端的协同开发模式
- 验证小程序与 H5 的双向跳转与历史回退行为一致性
- 验证 `wx.login -> 登录判定 -> 注册 -> token 校验` 的闭环
- 验证小程序通过 `hash` 向 H5 传参，H5 接收并渲染指定路由
- 验证 H5 仅依赖 `wx.miniProgram` 系列 API（无 `wx.config` 鉴权）

## 工程结构与职责

```text
wx-web-view-demo/
├─ miniapp-uni/                       # uni-app 小程序端（仅 mp-weixin）
│  ├─ src/
│  │  ├─ pages/
│  │  │  ├─ webview/index.vue         # 唯一 WebView 承载页（首页）
│  │  │  ├─ register/index.vue        # 原生注册页（用户名 + 文件选择上传触发）
│  │  │  ├─ native-a/index.vue        # 原生测试页 A
│  │  │  └─ native-b/index.vue        # 原生测试页 B
│  │  ├─ store/historyStack.js        # 全局统一历史操作栈
│  │  ├─ utils/auth.js                # 启动鉴权、注册、token 校验、缓存管理
│  │  ├─ utils/backHandler.js         # 返回事件分发（H5/原生/默认）
│  │  ├─ utils/request.js             # Node 服务请求封装
│  │  ├─ utils/webviewUrl.js          # hash 传参与 WebView URL 生成
│  │  └─ utils/constants.js           # 常量配置（服务地址、超时等）
│  ├─ src/manifest.json               # uni-app 清单（小程序配置）
│  ├─ src/pages.json                  # 页面路由（单一 WebView + 原生辅助页）
│  ├─ src/main.js / src/App.vue       # 小程序入口
│  └─ vite.config.js                  # uni vite 配置（含 vue 兼容层）
├─ h5-uni/                            # uni-app H5 端（仅 H5）
│  ├─ src/
│  │  ├─ pages/
│  │  │  ├─ home/index.vue            # H5 首页（测试入口）
│  │  │  ├─ page-a/index.vue          # H5 测试页 A
│  │  │  └─ page-b/index.vue          # H5 测试页 B
│  │  ├─ utils/hashRouter.js          # hash 解析与监听
│  │  ├─ utils/sessionSync.js         # token/user 解析与本地持久化
│  │  ├─ utils/miniProgramBridge.js   # wx.miniProgram 极简封装
│  │  ├─ utils/routeSync.js           # H5 路由变化同步至小程序
│  │  └─ shims/vue-compat.js          # 版本兼容导出补齐
│  ├─ index.html                      # 引入微信官方 JSSDK（无 wx.config）
│  ├─ src/manifest.json               # H5 清单
│  ├─ src/pages.json                  # H5 页面路由
│  ├─ src/main.js / src/App.vue       # H5 入口
│  └─ vite.config.js                  # uni vite 配置（含 vue 兼容层）
└─ local-server/                      # Node.js 本地服务
   ├─ src/server.js                   # 服务入口、跨域、路由挂载
   ├─ src/routes/auth.js              # 登录/注册/token 校验接口
   ├─ src/store/memoryStore.js        # 内存用户存储
   ├─ src/utils/wechatMock.js         # code -> openid 模拟
   └─ src/utils/token.js              # token 生成与基础校验
```

## 本地启动步骤（完整流程）

### 1) 启动 Node 服务

```bash
cd local-server
npm install
npm run dev
```

- 默认监听：`http://127.0.0.1:3000`
- 健康检查：`GET /health`

### 2) 启动 H5 工程

```bash
cd h5-uni
npm install
npm run dev:h5
```

- 默认地址：`http://127.0.0.1:5173`
- WebView 实际加载此地址，并通过 hash 路由渲染目标页

### 3) 构建小程序工程并导入微信开发者工具

```bash
cd miniapp-uni
npm install
npm run build:mp-weixin
```

- 构建产物：`miniapp-uni/dist/build/mp-weixin`
- 微信开发者工具导入该目录进行运行与调试

## 微信开发者工具必配项

- 打开「详情 -> 本地设置」：
  - 勾选「不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书」
  - 勾选「启用 ES6 转 ES5（按需）」
- 若使用本机 IP 调试 H5：
  - 保证手机与开发机同一局域网
  - `H5_BASE_URL`（`miniapp-uni/src/utils/constants.js`）改为局域网 IP
- 小程序基础库建议使用微信开发者工具默认最新稳定版

## 关键实现说明

### 1. 单一 WebView 实例

- 小程序仅保留 `pages/webview/index` 一个 WebView 页面
- 所有 H5 页面均通过 hash 路由切换，未创建第二个 WebView 页

### 2. 登录注册闭环

- 小程序启动优先校验本地 token：`/api/auth/verify-token`
- token 无效时执行 `wx.login`，请求 `/api/auth/wx-login`
- 未注册用户进入原生注册页，提交用户名后调用 `/api/auth/register`
- 注册成功后缓存 token/user，直接进入 WebView 首页

### 3. 双向通信与传参规范

- 小程序 -> H5：严格使用 hash 格式
  - `http://127.0.0.1:5173/#/pages/home/index?token=...&user=...`
- H5 -> 小程序：仅 `wx.miniProgram.postMessage`
- H5 miniProgram API 封装仅包含：
  - `navigateTo` / `navigateBack` / `switchTab` / `reLaunch` / `redirectTo`
  - `postMessage`
- 未实现 `wx.config` / `wx.error` / 签名鉴权相关代码

### 4. 统一历史栈与返回处理

- 小程序维护统一历史栈，记录：
  - 页面类型（H5/原生）
  - 路由地址与参数
  - 操作类型（forward/back/replace）
- WebView 页拦截返回事件：
  - 上一条为 H5：更新 WebView hash 执行回退
  - 上一条为原生：执行 `uni.navigateBack`
  - 栈底：走系统默认退出行为

### 5. 异常兜底

- WebView 加载失败/超时：展示兜底提示 + 重试按钮
- 跳转通信失败：控制台日志 + `postMessage` 重试
- token 异常：清理本地缓存并回到注册流程
- JSSDK 加载失败：控制台告警，不阻塞页面渲染

## 全场景测试指引

### 场景 A：首次进入（未注册）

1. 清空小程序缓存
2. 打开小程序 -> 自动触发 `wx.login`
3. 后端返回未注册 -> 进入原生注册页
4. 输入用户名提交 -> 成功后进入 WebView 首页

### 场景 B：二次进入（已注册）

1. 保持 token 缓存
2. 重新启动小程序
3. 触发 token 校验成功 -> 直接进入 WebView 首页

### 场景 C：跳转能力覆盖

1. H5 首页点击「H5 -> H5 页面 A/B」
2. H5 页面点击「H5 -> 小程序原生页 A/B」
3. 原生页 A/B 互跳
4. 原生页 -> WebView 指定 H5 路由

### 场景 D：返回一致性

1. 执行多次 H5/原生混合跳转
2. 分别测试：
  - 手机物理返回
  - 左上角导航返回
  - iOS 左滑后退
3. 观察是否按操作历史顺序回退，无乱序/卡死/直接退出

### 场景 E：异常验证

1. 关闭 H5 服务，观察 WebView 失败兜底与重试
2. 在 H5 点击「通知 token 失效」，验证小程序重新走登录流程
3. 断网或改错服务地址，观察日志与容错行为

## 已执行的构建验证

- 小程序：`miniapp-uni` 执行 `npm run build:mp-weixin` 通过
- H5：`h5-uni` 执行 `npm run build:h5` 通过
- 服务：`local-server` 已验证 `/health` 与鉴权接口可访问

## 常见问题排查

- H5 白屏/加载失败：
  - 确认 `h5-uni` 已启动
  - 确认 `H5_BASE_URL` 与当前实际地址一致
  - 微信开发者工具已关闭域名校验
- 登录始终进注册页：
  - 检查 `local-server` 是否运行
  - 检查 token 是否被清空或服务重启导致内存数据丢失（预研预期）
- H5 调用 `wx.miniProgram` 无效：
  - 必须在小程序 WebView 环境内打开
  - 普通浏览器打开 H5 时调用会降级并打印 warning
- 上传按钮失败：
  - 该流程仅用于触发验证，未做文件接收/存储业务，失败可容错

