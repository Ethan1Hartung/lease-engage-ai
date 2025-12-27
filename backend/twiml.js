import express from 'express';
import twilio from 'twilio';

const router = express.Router();

router.post('/', (req, res) => {
  const twiml = new twilio.twiml.VoiceResponse();

  twiml.start().stream({
    url: 'wss://your-ws-endpoint.replit.dev/realtime',
  });

  twiml.say('You are now connected to the assistant');
  res.type('text/xml');
  res.send(twiml.toString());
});

export default router;
