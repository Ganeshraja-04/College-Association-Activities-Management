const db = require("../config/db");

// Helper to determine role & treasurer status
const getUserDetails = async (req) => {
  if (req.user) {
    return req.user;
  }

  const userId = req.headers["x-user-id"] || req.body.current_user_id || req.body.user_id;
  const userRoleHeader = req.headers["x-user-role"] || req.body.user_role;
  const userPositionHeader = req.headers["x-user-position"];

  if (userId) {
    const [users] = await db.query(
      `SELECT user_id, role, status, position FROM users WHERE user_id = ?`,
      [userId]
    );
    if (users.length > 0) {
      return users[0];
    }
  }

  return {
    role: userRoleHeader || "STUDENT",
    position: userPositionHeader || null,
  };
};

const isTreasurerUser = (user) => {
  if (!user) return false;
  if (user.role === "TREASURER") return true;
  if (
    user.role === "ASSOCIATION_MEMBER" &&
    (user.position === "Treasurer" || user.position === "Joint Treasurer")
  ) {
    return true;
  }
  return false;
};

// GET FINANCE FOR A SINGLE EVENT (Read-only, students may call this)
// Returns finance data only if the event is APPROVED.
const getFinanceByEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    // Verify the event exists and is APPROVED before exposing finance
    const [eventRows] = await db.query(
      `SELECT event_id, title, status FROM events WHERE event_id = ?`,
      [eventId]
    );

    if (eventRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    if (eventRows[0].status !== "APPROVED") {
      return res.status(403).json({
        success: false,
        message: "Finance details are only available for approved events.",
      });
    }

    const [rows] = await db.query(
      `SELECT
         f.finance_id,
         f.event_id,
         e.title AS event_title,
         e.event_date,
         y.academic_year,
         f.budget,
         f.contribution,
         f.expenditure,
         f.notes
       FROM event_finance f
       JOIN events e ON f.event_id = e.event_id
       JOIN academic_years y ON e.year_id = y.year_id
       WHERE f.event_id = ?`,
      [eventId]
    );

    if (rows.length === 0) {
      return res.json({
        success: true,
        finance: null,
        message: "No expenditure details are available for this event yet.",
      });
    }

    res.json({
      success: true,
      finance: rows[0],
    });
  } catch (error) {
    console.error("Get Finance By Event Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch event finance details.",
    });
  }
};

// GET ALL FINANCE DETAILS
const getFinance = async (req, res) => {
  try {
    const [finance] = await db.query(`
      SELECT
        f.finance_id,
        f.event_id,
        e.title AS event_title,
        e.event_date,
        y.academic_year,
        f.budget,
        f.contribution,
        f.expenditure,
        f.notes
      FROM event_finance f
      JOIN events e ON f.event_id = e.event_id
      JOIN academic_years y ON e.year_id = y.year_id
      ORDER BY f.finance_id DESC
    `);

    res.json({
      success: true,
      finance,
    });
  } catch (error) {
    console.error("Get Finance Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch finance details.",
    });
  }
};

// ADD FINANCE
// Restricted: Only Treasurer can add new finance/budget records. Admin is forbidden.
const addFinance = async (req, res) => {
  try {
    const user = await getUserDetails(req);

    // ADMIN cannot add budget or expenditure
    if (user.role === "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Admins are not allowed to create new budget or expenditure records.",
      });
    }

    // Must be Treasurer to add
    if (!isTreasurerUser(user)) {
      return res.status(403).json({
        success: false,
        message: "Only the Treasurer is authorized to add finance records.",
      });
    }

    const {
      event_id,
      budget,
      contribution,
      expenditure,
      notes,
    } = req.body;

    if (!event_id) {
      return res.status(400).json({
        success: false,
        message: "Event is required.",
      });
    }

    const [result] = await db.query(
      `INSERT INTO event_finance
       (event_id, budget, contribution, expenditure, notes)
       VALUES (?, ?, ?, ?, ?)`,
      [
        event_id,
        budget || 0,
        contribution || 0,
        expenditure || 0,
        notes || null,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Finance details added successfully.",
      finance_id: result.insertId,
    });
  } catch (error) {
    console.error("Add Finance Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to add finance details.",
    });
  }
};

// UPDATE FINANCE
// Restricted: Admin CAN update budget & notes, but CANNOT add/edit expenditure or contribution.
// Treasurer CAN update budget, contribution, expenditure, and notes.
const updateFinance = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await getUserDetails(req);

    const {
      budget,
      contribution,
      expenditure,
      notes,
      is_admin_action,
    } = req.body;

    // Fetch existing finance record to compare expenditure changes if Admin
    const [existing] = await db.query(
      "SELECT budget, contribution, expenditure, notes FROM event_finance WHERE finance_id = ?",
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Finance record not found.",
      });
    }

    const currentRecord = existing[0];

    if (user.role === "ADMIN" || is_admin_action) {
      // Check if Admin tried to modify expenditure or contribution
      const expAttempt = Number(expenditure ?? currentRecord.expenditure);
      const contribAttempt = Number(contribution ?? currentRecord.contribution);

      if (
        expAttempt !== Number(currentRecord.expenditure) ||
        contribAttempt !== Number(currentRecord.contribution)
      ) {
        return res.status(403).json({
          success: false,
          message: "Admins are restricted from creating or editing expenditure and contribution records.",
        });
      }

      // Admin update: Only update budget and notes
      await db.query(
        `UPDATE event_finance
         SET budget = ?,
             notes = ?
         WHERE finance_id = ?`,
        [
          budget !== undefined ? budget : currentRecord.budget,
          notes !== undefined ? notes : currentRecord.notes,
          id,
        ]
      );

      return res.json({
        success: true,
        message: "Budget details updated successfully by Admin.",
      });
    }

    // For Treasurer / Association Treasurer
    if (isTreasurerUser(user)) {
      const [result] = await db.query(
        `UPDATE event_finance
         SET budget = ?,
             contribution = ?,
             expenditure = ?,
             notes = ?
         WHERE finance_id = ?`,
        [
          budget || 0,
          contribution || 0,
          expenditure || 0,
          notes || null,
          id,
        ]
      );

      return res.json({
        success: true,
        message: "Finance details updated successfully.",
      });
    }

    return res.status(403).json({
      success: false,
      message: "You are not authorized to edit finance records.",
    });

  } catch (error) {
    console.error("Update Finance Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update finance details.",
    });
  }
};

module.exports = {
  getFinance,
  getFinanceByEvent,
  addFinance,
  updateFinance,
};