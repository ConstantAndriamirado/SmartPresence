import 'dotenv/config';
import app from './app.js';
import markMissingAttendances from './cron/markMissingAttendance.js';

const PORT = process.env.PORT || 4000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Serveur démarré sur le réseau sur le port ${PORT}`);

  // Schedule missing-attendance marker to run every minute
  // It marks students as absent for sessions that ended in the last 15 minutes
  const interval = Number(process.env.MARK_ABSENT_INTERVAL_MS) || 60 * 1000; // default 1 minute
  // run once immediately, then on interval
  (async () => {
    try {
      await markMissingAttendances();
    } catch (err) {
      console.error('Initial markMissingAttendances run failed:', err.message || err);
    }
  })();

  setInterval(() => {
    markMissingAttendances().catch(err => console.error('markMissingAttendances error:', err.message || err));
  }, interval);
});
