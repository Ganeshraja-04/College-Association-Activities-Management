/**
 * Seed script: Populate description, guest, and topic fields for existing
 * approved events so the student event details modal has real data to display.
 * Only updates events whose optional fields are currently NULL.
 * Safe to run multiple times (idempotent).
 */
const db = require('./config/db');

const eventData = [
  {
    title: 'AI & ML Workshop 2026',
    description: 'An intensive hands-on workshop exploring modern Artificial Intelligence and Machine Learning techniques. Participants will build and train models using Python, TensorFlow, and scikit-learn. The workshop covers supervised and unsupervised learning, neural networks, and practical deployment strategies for real-world applications.',
    guest_name: 'Dr. Priya Nair',
    guest_designation: 'Associate Professor, AI Research Lab',
    guest_organization: 'IIT Madras',
    topic: 'Practical Deep Learning for Engineers',
    topic_description: 'This session focuses on applying deep learning concepts to solve engineering problems. Topics include convolutional neural networks (CNNs) for image recognition, recurrent neural networks (RNNs) for sequential data, and transfer learning strategies to accelerate model development.'
  },
  {
    title: 'Cyber Security Seminar 2026',
    description: 'A comprehensive seminar addressing emerging threats in the cybersecurity landscape. The session covers real-world case studies of data breaches, ethical hacking methodologies, network intrusion detection, and best practices for secure software development. Attendees will gain practical insight into protecting digital infrastructure.',
    guest_name: 'Mr. Karthik Rajan',
    guest_designation: 'Senior Security Engineer',
    guest_organization: 'Infosys Cyber Defense Centre',
    topic: 'Zero-Trust Architecture and Modern Threat Prevention',
    topic_description: 'Explores the zero-trust security model, where no entity inside or outside the network is trusted by default. Topics include identity verification, micro-segmentation, continuous monitoring, and how organizations can transition from perimeter-based security to a zero-trust approach.'
  }
];

async function seed() {
  try {
    // Get all approved events grouped by title
    const [events] = await db.query(
      "SELECT event_id, title FROM events WHERE status = 'APPROVED' ORDER BY event_id DESC"
    );

    console.log(`Found ${events.length} approved events. Updating...`);

    let updated = 0;
    for (const evt of events) {
      // Find matching seed data by title (partial match)
      const seed = eventData.find(d =>
        evt.title.toLowerCase().includes(d.title.split(' ').slice(0, 3).join(' ').toLowerCase()) ||
        d.title.toLowerCase().includes(evt.title.split(' ').slice(0, 3).join(' ').toLowerCase())
      );

      if (seed) {
        await db.query(
          `UPDATE events
           SET
             description      = COALESCE(description,      ?),
             guest_name       = COALESCE(guest_name,       ?),
             guest_designation= COALESCE(guest_designation,?),
             guest_organization=COALESCE(guest_organization,?),
             topic            = COALESCE(topic,            ?),
             topic_description= COALESCE(topic_description,?)
           WHERE event_id = ?`,
          [
            seed.description,
            seed.guest_name,
            seed.guest_designation,
            seed.guest_organization,
            seed.topic,
            seed.topic_description,
            evt.event_id
          ]
        );
        console.log(`  Updated event_id ${evt.event_id}: "${evt.title}"`);
        updated++;
      } else {
        // For events without specific seed data, add a generic description
        await db.query(
          `UPDATE events
           SET description = COALESCE(description, ?)
           WHERE event_id = ?`,
          [
            `${evt.title} is an approved department association activity. Participants will gain knowledge and practical experience through expert-led sessions and interactive discussions.`,
            evt.event_id
          ]
        );
        console.log(`  Added generic description for event_id ${evt.event_id}: "${evt.title}"`);
        updated++;
      }
    }

    console.log(`\nDone. ${updated} events updated.`);

    // Verify
    const [check] = await db.query(`
      SELECT COUNT(*) as total,
        SUM(description IS NOT NULL AND description != '') as has_desc,
        SUM(guest_name  IS NOT NULL AND guest_name  != '') as has_guest,
        SUM(topic       IS NOT NULL AND topic       != '') as has_topic
      FROM events WHERE status = 'APPROVED'
    `);
    console.log('Verification after seed:', check[0]);

  } catch(e) {
    console.error('Seed error:', e.message);
  } finally {
    process.exit(0);
  }
}

seed();
