## LeaseEngageAI

AI-powered real-time(ish) call assistant for apartment leasing. Upload call recordings, get Whisper transcriptions, detect objections, and generate confident, empathetic responses using GPT-4o-mini.

### Tech Stack
- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js (Express)
- **Database**: Local JSON (MVP). Ready to swap to Postgres later.
- **AI**: OpenAI Whisper for transcription, GPT-4o-mini for objection/response

### Monorepo Layout
```
lease-engage-ai/
 ┣ backend/
 ┃ ┣ index.js
 ┃ ┣ routes/
 ┃ ┃ ┣ transcribe.js
 ┃ ┃ ┗ respond.js
 ┃ ┣ utils/
 ┃ ┃ ┣ openai.js
 ┃ ┃ ┗ db.js
 ┃ ┣ uploads/  (temp files)
 ┃ ┣ db.json    (local persistence)
 ┃ ┗ .env.example
 ┣ frontend/
 ┃ ┣ index.html
 ┃ ┣ vite.config.js
 ┃ ┣ tailwind.config.js
 ┃ ┣ postcss.config.js
 ┃ ┗ src/
 ┃   ┣ App.jsx
 ┃   ┣ api.js
 ┃   ┗ components/
 ┃     ┣ UploadAudio.jsx
 ┃     ┣ ResponseCard.jsx
 ┃     ┗ Dashboard.jsx
 ┗ package.json (workspace runner)
```

### Prerequisites
- Node.js 18+ recommended
- OpenAI API key

### Setup
1) Clone repo and create backend env file
```
cp backend/.env.example backend/.env
# then open backend/.env and set OPENAI_API_KEY
```

2) Install dependencies (root, backend, frontend)
```
npm install         # installs root dev deps (concurrently)
npm run install-all # installs backend and frontend deps
```

3) Run both servers (concurrently)
```
npm run dev
```
- Backend: http://localhost:5000
- Frontend: http://localhost:5173

### Usage Flow
1) Upload an .mp3 or .wav call recording.
2) Backend uses Whisper to transcribe.
3) Transcript is sent to GPT-4o-mini to detect objections and generate a response.
4) Results are saved to `backend/db.json` and shown on the dashboard.

### API Endpoints
- `POST /api/transcribe` (multipart form-data, field: `audio`)
  - Response: `{ success: true, data: { transcript } }`
- `POST /api/respond` (JSON: `{ transcript, leadName }`)
  - Response: `{ success: true, data: { id, leadName, transcript, objection, response, createdAt } }`
- `GET /api/calls`
  - Response: `{ success: true, data: [ ...records ] }`

### Environment Variables
- `OPENAI_API_KEY` (required)
- `PORT` (default 5000)
- `CORS_ORIGIN` (default `*` for dev; set to frontend URL in prod)

### Tailwind
Tailwind is configured for Vite. CSS entry at `frontend/src/index.css` imports Tailwind layers.

### Replit Notes
- Set the secret `OPENAI_API_KEY`.
- Replit may allow only a single exposed web server per Repl. If so:
  - Option A: Use the root `npm run dev` (two processes). If not supported, run backend and frontend in two Repls.
  - Option B: Run just the backend in Replit and develop frontend locally pointing to your Replit backend URL. Update `vite.config.js` proxy target to your Repl URL if needed.

### Production Considerations
- Swap `backend/utils/db.js` with a Postgres adapter; honor `DATABASE_URL`.
- Add auth, multi-user tenancy, and S3 for file storage.
- Add streaming UI for true real-time assistance.

### License
MIT
