const db = require("../config/db");
const { getCurrentAcademicYear } = require("../utils/academicYearHelper");

// ADD MEMBER
const addMember = async (req, res) => {
  try {
    const { name, roll_number, batch, position } = req.body;

    if (!name || !roll_number || !batch || !position) {
      return res.status(400).json({
        success: false,
        message: "All member details are required.",
      });
    }

    const currentYear = await getCurrentAcademicYear(db);
    const year_id = currentYear.year_id;

    const photo_url = req.file
      ? `/uploads/${req.file.filename}`
      : null;

    const [result] = await db.query(
      `INSERT INTO members
       (year_id, name, roll_number, batch, position, photo_url)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [year_id, name, roll_number, batch, position, photo_url]
    );

    res.status(201).json({
      success: true,
      message: "Member added successfully.",
      member_id: result.insertId,
    });

  } catch (error) {
    console.error("Add Member Error:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({
        success: false,
        message: "Roll number already exists for this academic year.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to add member.",
    });
  }
};


// GET MEMBERS
const getMembers = async (req, res) => {
  try {
    const [members] = await db.query(`
      SELECT
        m.member_id,
        m.name,
        m.roll_number,
        m.batch,
        m.position,
        m.photo_url,
        a.academic_year
      FROM members m
      JOIN academic_years a
        ON m.year_id = a.year_id
      ORDER BY m.member_id DESC
    `);

    res.json({
      success: true,
      members,
    });

  } catch (error) {
    console.error("Get Members Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch members.",
    });
  }
};


// UPDATE MEMBER
const updateMember = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, roll_number, batch, position } = req.body;

    if (!name || !roll_number || !batch || !position) {
      return res.status(400).json({
        success: false,
        message: "All member details are required.",
      });
    }

    let query;
    let values;

    if (req.file) {
      const photo_url = `/uploads/${req.file.filename}`;

      query = `
        UPDATE members
        SET name = ?, roll_number = ?, batch = ?, position = ?, photo_url = ?
        WHERE member_id = ?
      `;

      values = [
        name,
        roll_number,
        batch,
        position,
        photo_url,
        id,
      ];
    } else {
      query = `
        UPDATE members
        SET name = ?, roll_number = ?, batch = ?, position = ?
        WHERE member_id = ?
      `;

      values = [
        name,
        roll_number,
        batch,
        position,
        id,
      ];
    }

    const [result] = await db.query(query, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    res.json({
      success: true,
      message: "Member updated successfully.",
    });

  } catch (error) {
    console.error("Update Member Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update member.",
    });
  }
};


// DELETE MEMBER
const deleteMember = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      `DELETE FROM members WHERE member_id = ?`,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    res.json({
      success: true,
      message: "Member deleted successfully.",
    });

  } catch (error) {
    console.error("Delete Member Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete member.",
    });
  }
};


module.exports = {
  addMember,
  getMembers,
  updateMember,
  deleteMember,
};