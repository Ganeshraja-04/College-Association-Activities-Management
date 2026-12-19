const db = require('./config/db');
db.query('UPDATE events SET status = "APPROVED", rejection_reason = NULL WHERE event_id = 3')
  .then(([r]) => { console.log('Updated rows:', r.affectedRows); process.exit(0); })
  .catch(e => { console.error(e.message); process.exit(1); });
