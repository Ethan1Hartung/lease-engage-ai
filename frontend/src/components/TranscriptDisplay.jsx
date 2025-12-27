import React, { useEffect, useRef } from 'react';

export default function TranscriptDisplay({ lines }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  return (
    <div className="h-48 overflow-y-auto bg-gray-50 border rounded p-3 text-sm">
      {lines?.length ? (
        lines.map((l, idx) => (
          <div key={idx} className="mb-1">
            <span className="text-gray-700">{l.text}</span>
            {typeof l.confidence === 'number' && (
              <span className="ml-2 text-[10px] text-gray-400">({(l.confidence * 100).toFixed(0)}%)</span>
            )}
          </div>
        ))
      ) : (
        <div className="text-gray-400">No transcript yet. Start speaking…</div>
      )}
      <div ref={endRef} />
    </div>
  );
}


