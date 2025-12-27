import express from 'express';
import { analyzeObjection } from '../utils/openai.js';
import { addCallRecord } from '../utils/db.js';

const router = express.Router();

router.post('/', async (req, res) => {
  const { transcript, leadName } = req.body || {};
  if (!transcript || typeof transcript !== 'string') {
    return res.status(400).json({ success: false, error: 'transcript is required' });
  }
  try {
    const { objection, response } = await analyzeObjection(transcript);
    const saved = await addCallRecord({ leadName: leadName || 'Prospect', transcript, objection, response });
    res.json({ success: true, data: saved });
  } catch (err) {
    console.error('Respond route error:', err);
    res.status(500).json({ success: false, error: 'Response generation failed' });
  }
});

export default router;
