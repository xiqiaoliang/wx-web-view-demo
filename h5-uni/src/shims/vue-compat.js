// 兼容层：补齐 uni-app 依赖的内部导出，避免不同 Vue 小版本导致的构建错误。
import * as VueRuntime from "vue/dist/vue.runtime.esm-bundler.js";

export * from "vue/dist/vue.runtime.esm-bundler.js";
// vue.runtime.esm-bundler.js 不提供 default，这里补一个对象默认导出以兼容旧导入方式。
export default VueRuntime;

export function injectHook() {
  return () => {};
}

export const isInSSRComponentSetup = false;
export function getEscapedCssVarName(key) {
  return String(key || "");
}
