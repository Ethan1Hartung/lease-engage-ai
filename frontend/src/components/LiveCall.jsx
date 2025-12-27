import React, { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";
import CallChecklist from "./CallChecklist";
import ObjectionCard from "./ObjectionCard";
import AfterCallSummary from "./AfterCallSummary";

export default function LiveCall() {
  const [socket, setSocket] = useState(null);
  const [status, setStatus] = useState("Not Connected");
  const [isRecording, setIsRecording] = useState(false);
  const [transcriptSegments, setTranscriptSegments] = useState([]);
  const [partialSegment, setPartialSegment] = useState(null);
  const [objections, setObjections] = useState([]);
  const [checklistData, setChecklistData] = useState({});
  const [showSummary, setShowSummary] = useState(false);
  const [error, setError] = useState(null);
  
  const mediaRecorderRef = useRef(null);
  const audioContextRef = useRef(null);
  const streamRef = useRef(null);
  const isRecordingRef = useRef(false);

  useEffect(() => {
    const newSocket = io(window.location.origin, {
      transports: ["websocket", "polling"],
    });

    newSocket.on("connect", () => {
      console.log("✅ Connected to server");
      setStatus("Connected - Ready");
      setError(null);
    });

    newSocket.on("status", (msg) => {
      console.log("ℹ️ Status:", msg);
      if (msg === "deepgram-active") setStatus("🎙️ Deepgram Active");
      if (msg === "mock") setStatus("🧪 Mock Mode");
      if (msg === "stopped") setStatus("Connected - Ready");
    });

    newSocket.on("transcript", (data) => {
      const text = typeof data === "string" ? data : data.text;
      const isFinal = typeof data === "object" ? data.isFinal : true;
      const speaker = typeof data === "object" ? data.speaker : null;

      if (isFinal) {
        setTranscriptSegments((prev) => [
          ...prev,
          { text, speaker, timestamp: Date.now() }
        ]);
        setPartialSegment(null);
      } else {
        setPartialSegment({ text, speaker, timestamp: Date.now() });
      }
    });

    newSocket.on("ai-suggestion", (suggestion) => {
      console.log("🤖 AI Suggestion:", suggestion);
      if (suggestion.objection && suggestion.response) {
        setObjections((prev) => [
          {
            id: Date.now(),
            objection: suggestion.objection,
            response: suggestion.response,
            timestamp: suggestion.ts || Date.now(),
            status: null
          },
          ...prev,
        ]);
      }
    });

    newSocket.on("checklist-update", (data) => {
      console.log("📋 Checklist update:", data);
      setChecklistData((prev) => ({ ...prev, ...data }));
    });

    newSocket.on("disconnect", () => {
      setStatus("Disconnected");
      stopRecording();
    });

    newSocket.on("error", (err) => {
      console.error("WebSocket error:", err);
      setError(typeof err === "string" ? err : "Connection error");
      setStatus("Error");
    });

    setSocket(newSocket);
    return () => {
      stopRecording();
      newSocket.disconnect();
    };
  }, []);

  const startRecording = async () => {
    try {
      setError(null);
      setTranscriptSegments([]);
      setPartialSegment(null);
      setObjections([]);
      setChecklistData({});
      setShowSummary(false);

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          channelCount: 1,
          sampleRate: 16000,
        } 
      });
      streamRef.current = stream;

      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)({
        sampleRate: 16000,
      });

      const source = audioContextRef.current.createMediaStreamSource(stream);
      const processor = audioContextRef.current.createScriptProcessor(4096, 1, 1);

      processor.onaudioprocess = (e) => {
        if (!socket || !isRecordingRef.current) return;
        
        const inputData = e.inputBuffer.getChannelData(0);
        const pcmData = new Int16Array(inputData.length);
        
        for (let i = 0; i < inputData.length; i++) {
          const s = Math.max(-1, Math.min(1, inputData[i]));
          pcmData[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }
        
        socket.emit("audio", pcmData.buffer);
      };

      source.connect(processor);
      processor.connect(audioContextRef.current.destination);

      socket.emit("start_transcription", { leadName: "Live Call" });
      
      isRecordingRef.current = true;
      setIsRecording(true);
      setStatus("🎙️ Recording...");
    } catch (err) {
      console.error("Microphone error:", err);
      setError("Microphone access denied. Please allow microphone permissions.");
      setStatus("Error");
    }
  };

  const stopRecording = () => {
    isRecordingRef.current = false;
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (socket && isRecording) {
      socket.emit("stop_transcription");
    }
    setIsRecording(false);
    setStatus("Connected - Ready");
    
    if (transcriptSegments.length > 0 || Object.keys(checklistData).length > 0) {
      setShowSummary(true);
    }
  };

  const handleChecklistUpdate = (newData) => {
    setChecklistData(newData);
  };

  const handleObjectionStatusChange = (objectionId, status, editedResponse) => {
    setObjections((prev) =>
      prev.map((obj) =>
        obj.id === objectionId
          ? { ...obj, status, response: editedResponse || obj.response }
          : obj
      )
    );
  };

  const handleSaveToDatabase = async (summaryData) => {
    console.log("💾 Saving call summary:", summaryData);
  };

  const getSpeakerLabel = (speaker) => {
    if (speaker === null || speaker === undefined) return null;
    return speaker === 0 ? "Prospect" : "You";
  };

  const getSpeakerColor = (speaker) => {
    if (speaker === null || speaker === undefined) return "text-gray-800";
    return speaker === 0 ? "text-gray-600" : "text-blue-600";
  };

  const fullTranscript = transcriptSegments.map(s => s.text).join(' ');

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Status & Controls */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-gray-600">Status</p>
            <p className="text-lg font-semibold">{status}</p>
          </div>
          <div>
            {!isRecording ? (
              <button
                onClick={startRecording}
                disabled={!socket}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold"
              >
                🎙️ Start Live Call
              </button>
            ) : (
              <button
                onClick={stopRecording}
                className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 font-semibold"
              >
                ⏹️ Stop Recording
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700">
            ⚠️ {error}
          </div>
        )}
      </div>

      {/* Main Content: Checklist + Transcript/Objections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Call Checklist */}
        <div className="lg:col-span-1">
          <CallChecklist
            checklistData={checklistData}
            onUpdate={handleChecklistUpdate}
            isCallActive={isRecording}
          />
        </div>

        {/* Right Column: Transcript and Objections */}
        <div className="lg:col-span-2 space-y-6">
          {/* Transcript Display with Speaker Labels */}
          <div>
            <h3 className="text-lg font-semibold mb-2">Transcript</h3>
            <div className="p-4 bg-gray-50 rounded-lg min-h-[200px] max-h-[350px] overflow-y-auto">
              {transcriptSegments.length > 0 || partialSegment ? (
                <div className="space-y-2">
                  {transcriptSegments.map((segment, idx) => {
                    const label = getSpeakerLabel(segment.speaker);
                    const color = getSpeakerColor(segment.speaker);
                    return (
                      <p key={idx} className="whitespace-pre-wrap">
                        {label && (
                          <span className="font-semibold">{label}: </span>
                        )}
                        <span className={color}>{segment.text}</span>
                      </p>
                    );
                  })}
                  {partialSegment && (
                    <p className="whitespace-pre-wrap italic">
                      {getSpeakerLabel(partialSegment.speaker) && (
                        <span className="font-semibold">
                          {getSpeakerLabel(partialSegment.speaker)}:{" "}
                        </span>
                      )}
                      <span className={`${getSpeakerColor(partialSegment.speaker)} opacity-70`}>
                        {partialSegment.text}
                      </span>
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-gray-400 italic">No transcript yet...</p>
              )}
            </div>
          </div>

          {/* AI Objection History with New Card Design */}
          {objections.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Objection History</h3>
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {objections.map((obj) => (
                  <ObjectionCard
                    key={obj.id}
                    objection={obj.objection}
                    response={obj.response}
                    timestamp={obj.timestamp}
                    onStatusChange={(status, editedResponse) =>
                      handleObjectionStatusChange(obj.id, status, editedResponse)
                    }
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* After-Call Summary Modal */}
      {showSummary && (
        <AfterCallSummary
          checklistData={checklistData}
          objections={objections}
          transcript={fullTranscript}
          onClose={() => setShowSummary(false)}
          onSaveToDatabase={handleSaveToDatabase}
        />
      )}
    </div>
  );
}
