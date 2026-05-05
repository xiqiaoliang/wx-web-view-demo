<script setup>
import { onLaunch } from "@dcloudio/uni-app";
import { initHashWatcher, onHashChange } from "./src/utils/hashRouter";
import { initSessionFromHash } from "./src/utils/sessionSync";

onLaunch(() => {
  // H5 启动先解析小程序通过 hash 传入的登录态与页面参数。
  initSessionFromHash();
  onHashChange(() => {
    initSessionFromHash();
  });
  initHashWatcher();
});
</script>

<style>
page {
  background: #f5f7fa;
  color: #1f1f1f;
}
</style>
