import { defineConfig } from "vite";
import uni from "@dcloudio/vite-plugin-uni";
import path from "node:path";

// H5 端独立构建配置：仅用于 h5 预研。
export default defineConfig({
  server: {
    host: "0.0.0.0",
    port: 5173
  },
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
