const db = require("../config/db");
const { getCurrentAcademicYear } = require("../utils/academicYearHelper");

const MAJOR_TYPES = ["Symposium", "Conference", "FDP", "Workshop"];
const MINOR_TYPES = ["Quiz", "Paper Presentation", "Seminar", "Invited Talk", "Special Lecture"];

const validateCategoryAndType = (category, type) => {
  if (!category || !type) {
    return { valid: false, message: "Event Category and Event Type are required." };
  }
  if (category === "MAJOR") {
    if (!MAJOR_TYPES.includes(type)) {
      return {
        valid: false,
        message: `Invalid Event Type '${type}' for Category 'MAJOR'. Allowed types: ${MAJOR_TYPES.join(", ")}.`,
      };
    }
  } else if (category === "MINOR") {
    if (!MINOR_TYPES.includes(type)) {
      return {
        valid: false,
        message: `Invalid Event Type '${type}' for Category 'MINOR'. Allowed types: ${MINOR_TYPES.join(", ")}.`,
      };
    }
  } else {
    return { valid: false, message: "Event Category must be MAJOR or MINOR." };
  }
  return { valid: true };
};

// ADD EVENT (OR SUBMIT EVENT PROPOSAL)
const addEvent = async (req, res) => {
  try {
    const {
      title,
      event_category,
      event_type,
      description,
      event_date,
      venue,
      guest_name,
      guest_designation,
      guest_organization,
      topic,
      topic_description,
      created_by,
      user_role,
    } = req.body;

    if (!title || !event_date || !venue) {
      return res.status(400).json({
        success: false,
        message: "Title, date and venue are required.",
      });
    }

    const validation = validateCategoryAndType(event_category, event_type);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const currentYear = await getCurrentAcademicYear(db);
    const year_id = currentYear.year_id;
    const creatorId = created_by || 1;
    // Association members submit events as PENDING; Admins submit directly as APPROVED
    const status = user_role === "ASSOCIATION_MEMBER" ? "PENDING" : "APPROVED";

    const [result] = await db.query(
      `INSERT INTO events
      (
        year_id,
        title,
        event_category,
        event_type,
        description,
        event_date,
        venue,
        guest_name,
        guest_designation,
        guest_organization,
        topic,
        topic_description,
        status,
        created_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        year_id,
        title,
        event_category,
        event_type,
        description || null,
        event_date,
        venue,
        guest_name || null,
        guest_designation || null,
        guest_organization || null,
        topic || null,
        topic_description || null,
        status,
        creatorId,
      ]
    );

    res.status(201).json({
      success: true,
      message: status === "PENDING"
        ? "Event proposal submitted for admin review."
        : "Event added successfully.",
      event_id: result.insertId,
      status,
    });

  } catch (error) {
    console.error("Add Event Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to add event.",
    });
  }
};


// GET EVENTS (Supports status, category, type, date & role filtering + includes finance details)
const getEvents = async (req, res) => {
  try {
    const {
      status,
      for_role,
      created_by,
      academic_year,
      month,
      year,
      event_category,
      event_type,
    } = req.query;

    let query = `
      SELECT
        e.event_id,
        e.title,
        e.event_category,
        e.event_type,
        e.description,
        e.event_date,
        e.venue,
        e.guest_name,
        e.guest_designation,
        e.guest_organization,
        e.topic,
        e.topic_description,
        e.status,
        e.rejection_reason,
        e.created_by,
        MAX(u.name) AS creator_name,
        a.academic_year,
        MAX(f.budget) AS budget,
        MAX(f.contribution) AS contribution,
        MAX(f.expenditure) AS expenditure,
        MAX(f.notes) AS finance_notes
      FROM events e
      JOIN academic_years a ON e.year_id = a.year_id
      LEFT JOIN users u ON e.created_by = u.user_id
      LEFT JOIN event_finance f ON e.event_id = f.event_id
    `;

    const whereClauses = [];
    const params = [];

    // Filter by role view requirements
    if (for_role === "STUDENT") {
      whereClauses.push("e.status = 'APPROVED'");
    } else if (for_role === "ASSOCIATION_MEMBER" && created_by) {
      // Association Member sees APPROVED events + their own proposals
      whereClauses.push("(e.status = 'APPROVED' OR e.created_by = ?)");
      params.push(created_by);
    } else if (status) {
      whereClauses.push("e.status = ?");
      params.push(status);
    }

    if (academic_year && academic_year !== "ALL") {
      whereClauses.push("a.academic_year = ?");
      params.push(academic_year);
    }

    if (month && month !== "ALL") {
      whereClauses.push("MONTH(e.event_date) = ?");
      params.push(parseInt(month, 10));
    }

    if (year && year !== "ALL") {
      whereClauses.push("YEAR(e.event_date) = ?");
      params.push(parseInt(year, 10));
    }

    if (event_category && event_category !== "ALL") {
      whereClauses.push("e.event_category = ?");
      params.push(event_category);
    }

    if (event_type && event_type !== "ALL") {
      whereClauses.push("e.event_type = ?");
      params.push(event_type);
    }

    if (whereClauses.length > 0) {
      query += " WHERE " + whereClauses.join(" AND ");
    }

    query += " GROUP BY e.event_id, e.title, e.event_category, e.event_type, e.description, e.event_date, e.venue, e.guest_name, e.guest_designation, e.guest_organization, e.topic, e.topic_description, e.status, e.rejection_reason, e.created_by, a.academic_year";
    query += " ORDER BY e.event_date DESC";

    const [events] = await db.query(query, params);

    res.json({
      success: true,
      events,
    });

  } catch (error) {
    console.error("Get Events Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch events.",
    });
  }
};



// APPROVE EVENT (Admin action)
const approveEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      `UPDATE events
       SET status = 'APPROVED', rejection_reason = NULL
       WHERE event_id = ?`,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    res.json({
      success: true,
      message: "Event approved successfully.",
    });

  } catch (error) {
    console.error("Approve Event Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to approve event.",
    });
  }
};


// REJECT EVENT (Admin action)
const rejectEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejection_reason } = req.body;

    const [result] = await db.query(
      `UPDATE events
       SET status = 'REJECTED', rejection_reason = ?
       WHERE event_id = ?`,
      [rejection_reason || "Proposal rejected by Administrator.", id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    res.json({
      success: true,
      message: "Event rejected.",
    });

  } catch (error) {
    console.error("Reject Event Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to reject event.",
    });
  }
};


// UPDATE EVENT (Supports resubmission if previously rejected)
const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      event_category,
      event_type,
      description,
      event_date,
      venue,
      guest_name,
      guest_designation,
      guest_organization,
      topic,
      topic_description,
      resubmit,
    } = req.body;

    if (!title || !event_date || !venue) {
      return res.status(400).json({
        success: false,
        message: "Title, date and venue are required.",
      });
    }

    if (event_category || event_type) {
      const validation = validateCategoryAndType(event_category, event_type);
      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          message: validation.message,
        });
      }
    }

    let updateQuery = `
      UPDATE events
      SET
        title = ?,
        event_category = ?,
        event_type = ?,
        description = ?,
        event_date = ?,
        venue = ?,
        guest_name = ?,
        guest_designation = ?,
        guest_organization = ?,
        topic = ?,
        topic_description = ?
    `;

    const params = [
      title,
      event_category || null,
      event_type || null,
      description || null,
      event_date,
      venue,
      guest_name || null,
      guest_designation || null,
      guest_organization || null,
      topic || null,
      topic_description || null,
    ];

    if (resubmit) {
      updateQuery += `, status = 'PENDING', rejection_reason = NULL`;
    }

    updateQuery += ` WHERE event_id = ?`;
    params.push(id);

    const [result] = await db.query(updateQuery, params);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    res.json({
      success: true,
      message: resubmit
        ? "Event proposal resubmitted for approval."
        : "Event updated successfully.",
    });

  } catch (error) {
    console.error("Update Event Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update event.",
    });
  }
};


// DELETE EVENT
const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      `DELETE FROM events
       WHERE event_id = ?`,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    res.json({
      success: true,
      message: "Event deleted successfully.",
    });

  } catch (error) {
    console.error("Delete Event Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete event.",
    });
  }
};


module.exports = {
  addEvent,
  getEvents,
  approveEvent,
  rejectEvent,
  updateEvent,
  deleteEvent,
};