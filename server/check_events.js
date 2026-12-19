const db = require('./config/db');

async function run() {
  try {
    const [rows] = await db.query(`
      SELECT
        e.event_id, e.title, e.event_category, e.event_type,
        e.description, e.event_date, e.venue,
        e.guest_name, e.guest_designation, e.guest_organization,
        e.topic, e.topic_description, e.status,
        a.academic_year
      FROM events e
      JOIN academic_years a ON e.year_id = a.year_id
      WHERE e.status = 'APPROVED'
      ORDER BY e.event_id DESC
      LIMIT 5
    `);

    if (rows.length === 0) {
      console.log('No approved events found in DB');
    } else {
      rows.forEach((r, i) => {
        console.log('=== EVENT', i + 1, '===');
        Object.entries(r).forEach(([k, v]) => {
          const display = v === null ? '[NULL]' : (v === '' ? '[EMPTY STRING]' : String(v).substring(0, 120));
          console.log(`  ${k}: ${display}`);
        });
        console.log('');
      });
    }

    // Also check if any events have data in optional fields
    const [withData] = await db.query(`
      SELECT COUNT(*) as total,
        SUM(description IS NOT NULL AND description != '') as has_desc,
        SUM(guest_name IS NOT NULL AND guest_name != '') as has_guest,
        SUM(topic IS NOT NULL AND topic != '') as has_topic
      FROM events
      WHERE status = 'APPROVED'
    `);
    console.log('Field population stats (APPROVED events):', withData[0]);

  } catch(e) {
    console.error('DB Error:', e.message);
  } finally {
    process.exit(0);
  }
}
run();
