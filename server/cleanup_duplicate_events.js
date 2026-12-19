/**
 * One-time cleanup script: removes duplicate events from the database.
 * Keeps only the event with the lowest event_id for each (title, event_date) pair.
 * Safe to run multiple times — idempotent after first run.
 */
const db = require('./config/db');

async function deduplicateEvents() {
  try {
    // Find all groups of duplicates
    const [dupGroups] = await db.query(`
      SELECT MIN(event_id) AS keep_id, title, event_date, COUNT(*) AS cnt
      FROM events
      GROUP BY title, event_date
      HAVING COUNT(*) > 1
    `);

    console.log(`Found ${dupGroups.length} duplicate event group(s).`);
    if (dupGroups.length === 0) {
      console.log('No duplicates to remove.');
      process.exit(0);
    }

    console.log('\nDuplicate groups:');
    dupGroups.forEach(g => {
      console.log(`  event_id to keep: ${g.keep_id} | title: "${g.title}" | cnt: ${g.cnt}`);
    });

    let totalDeleted = 0;
    for (const g of dupGroups) {
      const [result] = await db.query(
        'DELETE FROM events WHERE title = ? AND event_date = ? AND event_id != ?',
        [g.title, g.event_date, g.keep_id]
      );
      console.log(`  Deleted ${result.affectedRows} duplicate(s) for: "${g.title}"`);
      totalDeleted += result.affectedRows;
    }

    console.log(`\nDone. Total ${totalDeleted} duplicate event record(s) removed.`);

    const [remaining] = await db.query(
      'SELECT event_id, title, status, event_date FROM events ORDER BY event_id'
    );
    console.log('\nRemaining events:');
    remaining.forEach(e => {
      console.log(`  [${e.event_id}] ${e.title} (${e.status}) — ${new Date(e.event_date).toLocaleDateString()}`);
    });

  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    process.exit(0);
  }
}

deduplicateEvents();
