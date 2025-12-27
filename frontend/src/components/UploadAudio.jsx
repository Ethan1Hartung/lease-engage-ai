import React, { useState } from 'react';
import { postTranscribe, postRespond } from '../api.js';

export default function UploadAudio({ onProcessed }) {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;
    setError('');
    setLoading(true);
    setStatus('Uploading and transcribing...');

    try {
      const { transcript } = await postTranscribe(file);
      setStatus('Analyzing objection and generating response...');
      const saved = await postRespond(transcript, 'Prospect (Demo)');
      setStatus('Completed');
      onProcessed?.(saved);
      setFile(null);
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
      setTimeout(() => setStatus(''), 2000);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex items-center gap-3">
        <input
          type="file"
          accept="audio/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
        />
        <button
          type="submit"
          disabled={!file || loading}
          className="px-4 py-2 rounded bg-indigo-600 text-white disabled:opacity-50"
        >
          {loading ? 'Processing...' : 'Upload & Analyze'}
        </button>
      </div>
      {status && <div className="text-sm text-gray-600">{status}</div>}
      {error && <div className="text-sm text-red-600">{error}</div>}
    </form>
  );
}
