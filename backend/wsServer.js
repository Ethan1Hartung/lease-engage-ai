// backend/wsServer.js
import { Server } from "socket.io";
import { createClient } from "@deepgram/sdk";
import { createAiResponseSession } from "./utils/aiResponse.js";
import dotenv from "dotenv";

dotenv.config();

export default function initWebSocket(server) {
  const io = new Server(server, {
    cors: { origin: "*", methods: ["GET", "POST"] },
  });

  const deepgramKey = process.env.DEEPGRAM_API_KEY;

  io.on("connection", (socket) => {
    console.log("✅ WebSocket connected:", socket.id);

    if (!deepgramKey) {
      console.warn("⚠️ No Deepgram API key found — running in mock mode.");
      socket.emit("status", "mock");
      return;
    }

    const deepgram = createClient(deepgramKey);
    let aiSession = null;
    let dgConnection = null;

    socket.on("start_transcription", async ({ leadName } = {}) => {
      try {
        // Create AI response session for objection detection
        aiSession = createAiResponseSession({ 
          socket, 
          leadName: leadName || "Prospect" 
        });

        dgConnection = deepgram.listen.live({
          model: "nova-2",
          language: "en-US",
          smart_format: true,
          interim_results: true,
          diarize: true,
          encoding: "linear16",
          sample_rate: 16000,
        });

        dgConnection.on("open", () => {
          console.log("🎧 Deepgram connection established");
          socket.emit("status", "deepgram-active");
        });

        dgConnection.on("Results", (data) => {
          console.log("📥 Deepgram Result:", JSON.stringify(data, null, 2));
          
          const transcript = data.channel?.alternatives[0]?.transcript;
          const isFinal = data.is_final;
          const confidence = data.channel?.alternatives[0]?.confidence;
          const words = data.channel?.alternatives[0]?.words || [];
          
          // Extract speaker info from words (speaker diarization)
          let speaker = null;
          if (words.length > 0 && words[0].speaker !== undefined) {
            speaker = words[0].speaker;
          }

          if (transcript && transcript.trim() !== "") {
            console.log(`📝 Transcript [${isFinal ? 'FINAL' : 'interim'}] [Speaker ${speaker}]:`, transcript);
            
            // Send transcript to frontend with speaker info
            socket.emit("transcript", { 
              text: transcript, 
              isFinal,
              confidence,
              speaker 
            });
            console.log(`✉️ Sent transcript to frontend (speaker: ${speaker})`);

            // Send to AI analysis system for objection detection
            if (aiSession) {
              console.log("🤖 Sending to AI analysis...");
              aiSession.onTranscript({ 
                text: transcript, 
                isFinal,
                confidence 
              });
            } else {
              console.log("⚠️ No AI session available");
            }
          } else {
            console.log("⏭️ Empty transcript, skipping");
          }
        });

        dgConnection.on("error", (err) => {
          console.error("❌ Deepgram error:", err);
          socket.emit("error", "Deepgram connection failed");
        });

        dgConnection.on("close", () => {
          console.log("🛑 Deepgram connection closed");
        });

        socket.on("audio", (audioChunk) => {
          if (dgConnection) {
            console.log(`🎤 Received audio chunk: ${audioChunk.byteLength} bytes`);
            dgConnection.send(Buffer.from(audioChunk));
          } else {
            console.log("⚠️ Received audio but no Deepgram connection");
          }
        });

        socket.on("stop_transcription", async () => {
          if (dgConnection) {
            dgConnection.finish();
            dgConnection = null;
          }
          if (aiSession) {
            await aiSession.close();
            aiSession = null;
          }
          socket.emit("status", "stopped");
        });

        socket.on("disconnect", async () => {
          if (dgConnection) {
            dgConnection.finish();
          }
          if (aiSession) {
            await aiSession.close();
          }
          console.log("❌ WebSocket disconnected:", socket.id);
        });
      } catch (error) {
        console.error("Deepgram init failed:", error);
        socket.emit("error", "Deepgram connection error");
      }
    });
  });
}
