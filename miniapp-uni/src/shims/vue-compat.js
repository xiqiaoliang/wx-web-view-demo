// 兼容层：补齐 uni-app 依赖的内部导出，避免不同 Vue 小版本导致的构建错误。
export * from "vue/dist/vue.runtime.esm-bundler.js";
export { default } from "vue/dist/vue.runtime.esm-bundler.js";

export function injectHook() {
  return () => {};
}

export const isInSSRComponentSetup = false;
export function getEscapedCssVarName(key) {
  return String(key || "");
}
