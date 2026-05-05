import { defineConfig } from "vite";
import uni from "@dcloudio/vite-plugin-uni";

// 小程序端独立构建配置：仅用于 mp-weixin 预研。
export default defineConfig({
  plugins: [uni()]
});
