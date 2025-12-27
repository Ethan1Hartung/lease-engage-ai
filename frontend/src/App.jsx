import React, { useEffect, useState } from 'react';
import UploadAudio from './components/UploadAudio.jsx';
import ResponseCard from './components/ResponseCard.jsx';
import Dashboard from './components/Dashboard.jsx';
import LiveCall from './components/LiveCall.jsx';
import { getCalls } from './api.js';

export default function App() {
  const [calls, setCalls] = useState([]);
  const [latest, setLatest] = useState(null);
  const [loadingCalls, setLoadingCalls] = useState(false);
  const [error, setError] = useState('');

  const refreshCalls = async () => {
    try {
      setLoadingCalls(true);
      const data = await getCalls();
      setCalls(data);
    } catch (e) {
      setError(e.message || 'Failed to load calls');
    } finally {
      setLoadingCalls(false);
    }
  };

  useEffect(() => {
    refreshCalls();
  }, []);

  const handleProcessed = (record) => {
    setLatest(record);
    refreshCalls();
  };

  return (
    <div className="min-h-screen text-gray-900">
      <header className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold">LeaseEngageAI</h1>
          <div className="text-sm text-gray-500">AI Leasing Call Assistant</div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-8">
        <section className="bg-white rounded-lg shadow p-4 md:p-6">
          <h2 className="text-lg font-semibold mb-2">Live Call Mode</h2>
          <p className="text-sm text-gray-600 mb-4">Start a real-time session to stream your mic, see live transcription, and get instant objection handling suggestions.</p>
          <LiveCall />
        </section>

        <section className="bg-white rounded-lg shadow p-4 md:p-6">
          <h2 className="text-lg font-semibold mb-2">Upload Call Recording</h2>
          <p className="text-sm text-gray-600 mb-4">Upload an .mp3 or .wav file. We will transcribe and analyze objections.</p>
          <UploadAudio onProcessed={handleProcessed} />
        </section>

        {latest && (
          <section className="bg-white rounded-lg shadow p-4 md:p-6">
            <h2 className="text-lg font-semibold mb-4">Latest Result</h2>
            <ResponseCard record={latest} />
          </section>
        )}

        <section className="bg-white rounded-lg shadow p-4 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Dashboard</h2>
            <button
              onClick={refreshCalls}
              className="text-sm px-3 py-1.5 rounded bg-gray-100 hover:bg-gray-200"
              disabled={loadingCalls}
            >
              {loadingCalls ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
          {error && (
            <div className="mb-3 text-sm text-red-600">{error}</div>
          )}
          <Dashboard calls={calls} />
        </section>
      </main>

      <footer className="text-center text-xs text-gray-500 py-6">© {new Date().getFullYear()} LeaseEngageAI</footer>
    </div>
  );
}
