import React from 'react';

export default function ResponseCard({ record }) {
  if (!record) return null;
  const { leadName, objection, response, transcript, createdAt } = record;

  return (
    <div className="border rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="font-medium">Lead: {leadName}</div>
        <div className="text-xs text-gray-500">{new Date(createdAt).toLocaleString()}</div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <div className="text-sm font-semibold mb-1">Detected Objection</div>
          <div className="text-sm text-gray-800 bg-red-50 border border-red-100 rounded p-3 whitespace-pre-wrap">{objection}</div>
        </div>
        <div>
          <div className="text-sm font-semibold mb-1">Suggested AI Response</div>
          <div className="text-sm text-gray-800 bg-green-50 border border-green-100 rounded p-3 whitespace-pre-wrap">{response}</div>
        </div>
      </div>
      <details className="mt-4">
        <summary className="text-sm text-gray-600 cursor-pointer">View transcript</summary>
        <div className="mt-2 text-sm text-gray-700 whitespace-pre-wrap bg-gray-50 p-3 rounded border">{transcript}</div>
      </details>
    </div>
  );
}
