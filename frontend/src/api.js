export async function postTranscribe(file) {
  const form = new FormData();
  form.append('audio', file);

  const res = await fetch('/api/transcribe', {
    method: 'POST',
    body: form,
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Transcription failed');
  }
  return json.data; // { transcript }
}

export async function postRespond(transcript, leadName) {
  const res = await fetch('/api/respond', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript, leadName }),
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error || 'Response generation failed');
  }
  return json.data; // saved record
}

export async function getCalls() {
  const res = await fetch('/api/calls');
  let json;

  try {
    json = await res.json();
  } catch (err) {
    throw new Error('Invalid JSON returned from /api/calls');
  }

  if (!res.ok || !json?.success) {
    throw new Error(json?.error || 'Failed to fetch calls');
  }

  return json.data;
}

