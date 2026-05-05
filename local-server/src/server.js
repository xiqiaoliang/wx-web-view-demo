import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.js";

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "local-server",
    ts: Date.now()
  });
});

// 仅用于小程序上传触发验证，不做文件接收与存储。
app.post("/api/mock/upload-trigger", (_req, res) => {
  res.json({
    success: true,
    message: "upload trigger acknowledged"
  });
});

app.use("/api/auth", authRouter);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "not found"
  });
});

app.listen(PORT, () => {
  console.log(`[local-server] listening at http://127.0.0.1:${PORT}`);
});
