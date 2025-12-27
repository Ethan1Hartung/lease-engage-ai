import express from "express";
import http from "http";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import initWebSocket from "./wsServer.js";
import transcribeRouter from "./routes/transcribe.js";
import respondRouter from "./routes/respond.js";
import { getAllCalls } from "./utils/db.js";

dotenv.config();

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/transcribe", transcribeRouter);
app.use("/api/respond", respondRouter);
app.get("/api/calls", async (_req, res) => {
  try {
    const calls = await getAllCalls();
    res.json({ success: true, data: calls });
  } catch (err) {
    console.error("Get calls error:", err);
    res.status(500).json({ success: false, error: "Failed to fetch calls" });
  }
});

// Serve static frontend build (only in production or when dist exists)
app.use(express.static(path.join(__dirname, "../frontend/dist")));

// Fallback to React Router (must be last)
app.get("*", (_, res) => {
  res.sendFile(path.join(__dirname, "../frontend/dist/index.html"));
});

// Initialize WebSocket + Deepgram
initWebSocket(server);

server.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🔧 Debug logging enabled for transcription pipeline`);
  console.log(`📡 WebSocket server initialized`);
  console.log(`✅ API routes mounted: /api/transcribe, /api/respond, /api/calls`);
});
