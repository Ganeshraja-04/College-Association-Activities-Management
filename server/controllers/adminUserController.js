const db = require("../config/db");
const bcrypt = require("bcryptjs");

const ALLOWED_POSITIONS = [
  "President",
  "Vice President",
  "Secretary",
  "Joint Secretary",
  "Treasurer",
  "Joint Treasurer",
];

// GET ALL STUDENT REGISTRATION REQUESTS (For Admin Dashboard)
const getStudentRequests = async (req, res) => {
  try {
    const [students] = await db.query(
      `SELECT user_id, name, roll_number, email, username, status, created_at
       FROM users
       WHERE role = 'STUDENT'
       ORDER BY created_at DESC`
    );

    return res.json({
      success: true,
      students,
    });
  } catch (error) {
    console.error("Get student requests error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch student requests.",
    });
  }
};

// APPROVE STUDENT ACCOUNT
const approveStudent = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      `UPDATE users
       SET status = 'APPROVED'
       WHERE user_id = ? AND role = 'STUDENT'`,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Student record not found.",
      });
    }

    return res.json({
      success: true,
      message: "Student account approved successfully.",
    });
  } catch (error) {
    console.error("Approve student error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to approve student account.",
    });
  }
};

// REJECT STUDENT ACCOUNT
const rejectStudent = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      `UPDATE users
       SET status = 'REJECTED'
       WHERE user_id = ? AND role = 'STUDENT'`,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Student record not found.",
      });
    }

    return res.json({
      success: true,
      message: "Student account rejected successfully.",
    });
  } catch (error) {
    console.error("Reject student error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to reject student account.",
    });
  }
};

// CREATE ASSOCIATION MEMBER ACCOUNT (ADMIN ONLY)
const createAssociationMember = async (req, res) => {
  try {
    const { name, username, password, email, position } = req.body;

    if (!name || !username || !password || !email || !position) {
      return res.status(400).json({
        success: false,
        message: "All fields are required (Name, Username, Password, Email, Position).",
      });
    }

    // Validate position against allowed list
    const matchedPosition = ALLOWED_POSITIONS.find(
      (pos) => pos.toLowerCase() === position.trim().toLowerCase()
    );

    if (!matchedPosition) {
      return res.status(400).json({
        success: false,
        message: `Invalid position. Allowed positions are: ${ALLOWED_POSITIONS.join(", ")}`,
      });
    }

    // Check username uniqueness
    const [existingUser] = await db.query(
      "SELECT user_id FROM users WHERE username = ?",
      [username]
    );

    if (existingUser.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Username is already taken.",
      });
    }

    // Check email uniqueness
    const [existingEmail] = await db.query(
      "SELECT user_id FROM users WHERE email = ?",
      [email]
    );

    if (existingEmail.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Email is already registered.",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user with role ASSOCIATION_MEMBER, status APPROVED, and specific position
    const [result] = await db.query(
      `INSERT INTO users
       (name, username, email, password_hash, role, status, position)
       VALUES (?, ?, ?, ?, 'ASSOCIATION_MEMBER', 'APPROVED', ?)`,
      [name, username, email, hashedPassword, matchedPosition]
    );

    return res.status(201).json({
      success: true,
      message: `Association Member (${matchedPosition}) account created successfully.`,
      user_id: result.insertId,
    });
  } catch (error) {
    console.error("Create association member error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create Association Member account.",
    });
  }
};

// GET ALL ASSOCIATION MEMBERS CREATED BY ADMIN
const getAssociationMembers = async (req, res) => {
  try {
    const [members] = await db.query(
      `SELECT user_id, name, username, email, role, status, position, created_at
       FROM users
       WHERE role = 'ASSOCIATION_MEMBER'
       ORDER BY created_at DESC`
    );

    return res.json({
      success: true,
      members,
    });
  } catch (error) {
    console.error("Get association members error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch Association Members.",
    });
  }
};

// GET APPROVED ASSOCIATION MEMBERS — PUBLIC READ-ONLY (for Student Dashboard)
const getAssociationMembersPublic = async (req, res) => {
  try {
    const [members] = await db.query(
      `SELECT user_id, name, email, role, position, created_at
       FROM users
       WHERE role = 'ASSOCIATION_MEMBER'
         AND status = 'APPROVED'
         AND position IS NOT NULL
       ORDER BY
         FIELD(position,
           'President', 'Vice President', 'Secretary',
           'Joint Secretary', 'Treasurer', 'Joint Treasurer'
         ),
         name ASC`
    );

    return res.json({
      success: true,
      members,
    });
  } catch (error) {
    console.error("Get public association members error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch Association Members.",
    });
  }
};

module.exports = {
  getStudentRequests,
  approveStudent,
  rejectStudent,
  createAssociationMember,
  getAssociationMembers,
  getAssociationMembersPublic,
};
