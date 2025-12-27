import OpenAI from 'openai';
import fs from 'fs';
import { formatPropertyInfo } from '../config/propertyConfig.js';

function getClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY not configured');
  }
  return new OpenAI({ apiKey });
}

export async function transcribeAudio(filePath) {
  try {
    const fileStream = fs.createReadStream(filePath);
    const client = getClient();
    const transcription = await client.audio.transcriptions.create({
      file: fileStream,
      model: 'whisper-1',
    });
    // SDK returns { text: string }
    return transcription?.text || '';
  } catch (error) {
    console.error('OpenAI transcription error:', error?.response?.data || error.message);
    throw new Error('Transcription failed');
  }
}

export async function analyzeObjection(transcriptText) {
  const propertyInfo = formatPropertyInfo();
  
  const systemPrompt = `You are an expert leasing assistant for a specific property. Use the following property information to provide accurate, specific responses:

${propertyInfo}

When responding to objections:
- Reference actual floor plans, pricing, and amenities from the property info above
- Don't invent details - use only what's provided
- Be confident and empathetic
- Keep responses conversational and natural

Identify any leasing objection in the transcript and generate a response. Return ONLY a compact JSON object with keys objection and response.`;

  const userPrompt = `Transcript:\n${transcriptText}`;

  try {
    const client = getClient();
    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.4,
    });

    const content = completion?.choices?.[0]?.message?.content || '{}';
    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch (e) {
      parsed = {};
    }

    const objection = typeof parsed.objection === 'string' ? parsed.objection : 'Unknown or unclear objection';
    const response = typeof parsed.response === 'string' ? parsed.response : 'We would be happy to discuss options that best fit your needs and budget.';

    return { objection, response };
  } catch (error) {
    console.error('OpenAI objection analysis error:', error?.response?.data || error.message);
    throw new Error('Objection analysis failed');
  }
}

export async function extractChecklistData(transcriptText, existingData = {}) {
  const systemPrompt = `You are a data extraction assistant for apartment leasing calls. Extract prospect information from the conversation transcript.

Extract any mentioned:
- firstName, lastName
- phone, email
- preferredContact (Call/Text/Email)
- leadSource (Google/Apartments.com/Drive By/Referral/Social Media/Other)
- desiredFloorPlan
- bedrooms, bathrooms (as numbers)
- budget (extract dollar amount or range)
- moveInDate (extract as YYYY-MM-DD if possible, or text like "end of May")
- moveInFlexible (Yes/No/Somewhat)
- leaseTerm (number of months: 6, 9, 12, 15, or 18)
- hasPets (Yes/No)
- petDetails (type, breed, weight)
- occupants (number)
- hasTouredBefore (Yes/No)
- hasApplied (Applied/Shopping/Deciding)
- leadTemperature (Hot/Warm/Cold) - assess based on their urgency and commitment level
- decisionFactors (what matters to them: location, price, schools, etc)
- dealBreakers (what would make them not choose this property)

Return ONLY a JSON object with the extracted fields. Include only fields that were mentioned. Return empty object {} if nothing new found.`;

  const userPrompt = `Existing data: ${JSON.stringify(existingData)}

Transcript:
${transcriptText}`;

  try {
    const client = getClient();
    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.2,
    });

    const content = completion?.choices?.[0]?.message?.content || '{}';
    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch (e) {
      parsed = {};
    }

    return parsed;
  } catch (error) {
    console.error('OpenAI checklist extraction error:', error?.response?.data || error.message);
    return {};
  }
}
