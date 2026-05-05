<script>
import { bootstrapAuthFlow } from "./src/utils/auth";

export default {
  onLaunch() {
    // 应用启动时先做登录态判定，决定进入注册页还是 WebView 页。
    bootstrapAuthFlow();
  }
};
</script>

<style>
page {
  background: #f6f7fb;
  color: #222;
  font-size: 28rpx;
}
</style>
