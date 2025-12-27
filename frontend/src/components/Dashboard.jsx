import React from 'react';
import ResponseCard from './ResponseCard.jsx';

export default function Dashboard({ calls }) {
  if (!calls?.length) {
    return <div className="text-sm text-gray-600">No calls yet. Upload an audio file to get started.</div>;
  }
  return (
    <div className="space-y-4">
      {calls.map((call) => (
        <ResponseCard key={call.id} record={call} />
      ))}
    </div>
  );
}
