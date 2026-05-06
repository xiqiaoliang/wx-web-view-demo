import { createApp } from "vue";
import { createRouter, createWebHashHistory } from "vue-router";
import App from "./App.vue";
import HomePage from "./src/pages/home/index.vue";
import PageA from "./src/pages/page-a/index.vue";
import PageB from "./src/pages/page-b/index.vue";

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", redirect: "/pages/home/index" },
    { path: "/pages/home/index", component: HomePage },
    { path: "/pages/page-a/index", component: PageA },
    { path: "/pages/page-b/index", component: PageB }
  ]
});

createApp(App).use(router).mount("#app");
