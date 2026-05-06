import { defineConfig } from "vite";
import uni from "@dcloudio/vite-plugin-uni";

// H5 端独立构建配置：仅用于 h5 预研。
export default defineConfig({
  define: {
    __UNI_FEATURE_WXS__: false
  },
  server: {
    host: "0.0.0.0",
    port: 5173
  },
  resolve: {
    alias: [
      {
        find: /^vue$/,
        replacement: "@dcloudio/uni-h5-vue"
      }
    ]
  },
  plugins: [uni()]
});
