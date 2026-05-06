import { createSSRApp } from "vue";
import App from "./App.vue";
import "@dcloudio/uni-h5";

export function createApp() {
  const app = createSSRApp(App);
  return {
    app
  };
}
