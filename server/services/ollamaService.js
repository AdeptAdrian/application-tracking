async function parseEmail(emailText) {
  const db = require('../db');
  const endpointRow = db.prepare("SELECT value FROM settings WHERE key = 'ollama_endpoint'").get();
  const modelRow = db.prepare("SELECT value FROM settings WHERE key = 'ollama_model'").get();
  const endpoint = endpointRow ? JSON.parse(endpointRow.value) : 'http://localhost:11434';
  const model = modelRow ? JSON.parse(modelRow.value) : 'gemma3';

  const prompt = `You are a job application parser. Extract the following from this email if present.
Return ONLY valid JSON with these fields:
- company: string (the company name)
- position: string (the job title)
- status: one of "applied", "interviewing", "offer", "rejected", "no_response"
- date: string (the date mentioned, ISO format, or null)
- location: string or null
- salary: string or null
- contact: string or null

If this email is NOT related to a job application, return: {"relevant": false}

Email:
---
${emailText}
---`;

  const response = await fetch(`${endpoint}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, prompt, stream: false }),
  });

  if (!response.ok) throw new Error('Ollama request failed');

  const data = await response.json();
  const text = data.response || '';
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON found in Ollama response');

  return JSON.parse(jsonMatch[0]);
}

module.exports = { parseEmail };
