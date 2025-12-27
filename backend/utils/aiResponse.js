import EventEmitter from 'events';
import { analyzeObjection, extractChecklistData } from './openai.js';
import { addCallRecord } from './db.js';

export function createAiResponseSession({ socket, leadName = 'Prospect' }) {
  const emitter = new EventEmitter();
  const state = {
    closed: false,
    segments: [],
    partial: '',
    lastAnalyzedText: '',
    lastAnalyzedAt: 0,
    latestSuggestion: null,
    lastSuggestionKey: '',
    saved: false,
    record: null,
    leadName,
    checklistData: {},
    lastChecklistExtraction: '',
  };

  const MIN_LENGTH = 12;
  const MIN_CHAR_DELTA = 40;
  const MIN_INTERVAL_MS = 2000;

  const fullTranscript = () => {
    return [...state.segments, state.partial].filter(Boolean).join(' ').trim();
  };

  const emitSuggestion = (payload) => {
    console.log("💡 AI Suggestion Generated:", JSON.stringify(payload, null, 2));
    const key = JSON.stringify({ objection: payload.objection, response: payload.response });
    if (key === state.lastSuggestionKey) {
      console.log("⏭️ Duplicate suggestion, skipping");
      return;
    }
    state.lastSuggestionKey = key;
    state.latestSuggestion = payload;
    console.log("📤 Emitting ai-suggestion to frontend");
    socket.emit('ai-suggestion', payload);
    emitter.emit('ai-suggestion', payload);
  };

  async function maybeAnalyze(confidence) {
    if (state.closed) {
      console.log("⏸️ AI session closed, skipping analysis");
      return;
    }
    const text = fullTranscript();
    console.log(`🔍 Checking if analysis needed. Text length: ${text.length} (min: ${MIN_LENGTH})`);
    
    if (text.length < MIN_LENGTH) {
      console.log("⏭️ Text too short for analysis");
      return;
    }
    
    const now = Date.now();
    const grewEnough = text.length - state.lastAnalyzedText.length > MIN_CHAR_DELTA;
    const intervalHit = now - state.lastAnalyzedAt > MIN_INTERVAL_MS;
    
    console.log(`📊 Analysis conditions - grew enough: ${grewEnough}, interval hit: ${intervalHit}`);
    
    if (!grewEnough && !intervalHit) {
      console.log("⏭️ Not enough change to trigger analysis");
      return;
    }

    state.lastAnalyzedText = text;
    state.lastAnalyzedAt = now;

    console.log("🤖 Calling OpenAI to analyze objection...");
    console.log(`📄 Full transcript being analyzed: "${text}"`);
    
    try {
      const [objectionResult, checklistResult] = await Promise.all([
        analyzeObjection(text),
        text !== state.lastChecklistExtraction ? extractChecklistData(text, state.checklistData) : Promise.resolve({})
      ]);
      
      const { objection, response } = objectionResult;
      console.log(`✅ OpenAI Response - Objection: ${objection ? 'YES' : 'NO'}`);
      emitSuggestion({
        objection: objection ?? null,
        response: response ?? null,
        confidence: typeof confidence === 'number' ? confidence : undefined,
        ts: now,
      });

      if (Object.keys(checklistResult).length > 0) {
        state.checklistData = { ...state.checklistData, ...checklistResult };
        state.lastChecklistExtraction = text;
        console.log("📋 Checklist data extracted:", checklistResult);
        socket.emit('checklist-update', state.checklistData);
        emitter.emit('checklist-update', state.checklistData);
      }
    } catch (err) {
      console.error("❌ AI analysis error:", err);
      socket.emit('error', { type: 'ai', message: err?.message || 'AI analysis error' });
    }
  }

  async function persist({ leadName: overrideLead } = {}) {
    if (state.saved) return state.record;
    const transcript = fullTranscript();
    if (!transcript) return null;
    try {
      const record = await addCallRecord({
        leadName: overrideLead || state.leadName,
        transcript,
        objection: state.latestSuggestion?.objection ?? null,
        response: state.latestSuggestion?.response ?? null,
      });
      state.saved = true;
      state.record = record;
      socket.emit('session-saved', { record });
      emitter.emit('session-saved', record);
      return record;
    } catch (err) {
      throw new Error(err?.message || 'Failed to persist session');
    }
  }

  return {
    on: (event, handler) => emitter.on(event, handler),
    onTranscript: (evt = {}) => {
      if (state.closed) return;
      const text = (evt.text || '').trim();
      console.log(`📝 AI Session received transcript [${evt.isFinal ? 'FINAL' : 'interim'}]: "${text}"`);
      
      if (!text) {
        console.log("⏭️ Empty text in AI session, skipping");
        return;
      }
      
      if (evt.isFinal) {
        console.log("✅ Adding to final segments");
        state.segments.push(text);
        state.partial = '';
      } else {
        console.log("⏳ Updating partial transcript");
        state.partial = text;
      }
      
      const fullText = fullTranscript();
      console.log(`📊 Full transcript so far (${fullText.length} chars): "${fullText}"`);
      
      maybeAnalyze(evt.confidence);
    },
    save: async (options = {}) => persist(options),
    close: async (options = {}) => {
      state.closed = true;
      if (!state.saved) {
        try {
          return await persist(options);
        } catch (err) {
          socket.emit('error', { type: 'save', message: err?.message || 'Failed to store session' });
          return null;
        }
      }
      return state.record;
    },
  };
}

