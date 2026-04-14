require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const app = require('./app');
const db = require('./db');

const PORT = process.env.PORT || 3001;

let scanInterval = null;

function setupPolling() {
  if (scanInterval) clearInterval(scanInterval);

  const intervalRow = db.prepare("SELECT value FROM settings WHERE key = 'polling_interval'").get();
  const minutes = intervalRow ? JSON.parse(intervalRow.value) : 30;
  if (minutes <= 0) return;

  const tokensRow = db.prepare("SELECT value FROM settings WHERE key = 'gmail_tokens'").get();
  if (!tokensRow) return;

  scanInterval = setInterval(async () => {
    try {
      const scanService = require('./services/scanService');
      const result = await scanService.runScan();
      if (result.apps_created > 0) {
        console.log(`Auto-scan: found ${result.apps_created} new applications`);
      }
    } catch (err) {
      console.error('Auto-scan error:', err.message);
    }
  }, minutes * 60 * 1000);

  console.log(`Polling enabled: scanning every ${minutes} minutes`);
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  setupPolling();
});
