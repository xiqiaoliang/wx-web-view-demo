import { defineConfig } from "vite";
import uni from "@dcloudio/vite-plugin-uni";
import path from "node:path";

// 小程序端独立构建配置：仅用于 mp-weixin 预研。
export default defineConfig({
  resolve: {
    alias: [
      {
        find: /^vue$/,
        replacement: path.resolve(__dirname, "src/shims/vue-compat.js")
      }
    ]
  },
  plugins: [uni()]
});
