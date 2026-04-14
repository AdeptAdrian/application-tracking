const { google } = require('googleapis');

function createClient(tokens) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
  oauth2Client.setCredentials(tokens);
  return oauth2Client;
}

async function fetchJobEmails(tokens, since) {
  const auth = createClient(tokens);
  const gmail = google.gmail({ version: 'v1', auth });

  let query = 'subject:(application OR applied OR interview OR offer OR rejected OR "thank you for applying" OR "we received your application")';
  if (since) {
    const date = new Date(since);
    const formatted = `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`;
    query += ` after:${formatted}`;
  } else {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    const formatted = `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
    query += ` after:${formatted}`;
  }

  const listRes = await gmail.users.messages.list({ userId: 'me', q: query, maxResults: 50 });
  const messages = listRes.data.messages || [];
  const emails = [];

  for (const msg of messages) {
    const full = await gmail.users.messages.get({ userId: 'me', id: msg.id, format: 'full' });
    const headers = full.data.payload.headers || [];
    const subject = headers.find((h) => h.name.toLowerCase() === 'subject')?.value || '';
    const dateHeader = headers.find((h) => h.name.toLowerCase() === 'date')?.value || '';

    let text = full.data.snippet || '';
    const parts = full.data.payload.parts || [];
    for (const part of parts) {
      if (part.mimeType === 'text/plain' && part.body?.data) {
        text = Buffer.from(part.body.data, 'base64').toString('utf-8');
        break;
      }
    }

    emails.push({ subject, date: dateHeader, text });
  }

  return emails;
}

module.exports = { fetchJobEmails };
