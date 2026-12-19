const db = require("../config/db");
const { getCurrentAcademicYear } = require("../utils/academicYearHelper");

// ADD ANNOUNCEMENT
const addAnnouncement = async (req, res) => {
  try {
    const { title, message } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: "Title and message are required.",
      });
    }

    const currentYear = await getCurrentAcademicYear(db);
    const year_id = currentYear.year_id;

    // Temporary admin user
    const created_by = 1;

    const [result] = await db.query(
      `INSERT INTO announcements
       (year_id, title, message, created_by)
       VALUES (?, ?, ?, ?)`,
      [year_id, title, message, created_by]
    );

    res.status(201).json({
      success: true,
      message: "Announcement added successfully.",
      announcement_id: result.insertId,
    });

  } catch (error) {
    console.error("Add Announcement Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to add announcement.",
    });
  }
};


// GET ANNOUNCEMENTS
const getAnnouncements = async (req, res) => {
  try {
    const [announcements] = await db.query(`
      SELECT
        a.announcement_id,
        a.title,
        a.message,
        a.created_at,
        y.academic_year
      FROM announcements a
      JOIN academic_years y
        ON a.year_id = y.year_id
      ORDER BY a.announcement_id DESC
    `);

    res.json({
      success: true,
      announcements,
    });

  } catch (error) {
    console.error("Get Announcements Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch announcements.",
    });
  }
};


// UPDATE ANNOUNCEMENT
const updateAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, message } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: "Title and message are required.",
      });
    }

    const [result] = await db.query(
      `UPDATE announcements
       SET title = ?, message = ?
       WHERE announcement_id = ?`,
      [title, message, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Announcement not found.",
      });
    }

    res.json({
      success: true,
      message: "Announcement updated successfully.",
    });

  } catch (error) {
    console.error("Update Announcement Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update announcement.",
    });
  }
};


// DELETE ANNOUNCEMENT
const deleteAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      `DELETE FROM announcements
       WHERE announcement_id = ?`,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Announcement not found.",
      });
    }

    res.json({
      success: true,
      message: "Announcement deleted successfully.",
    });

  } catch (error) {
    console.error("Delete Announcement Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete announcement.",
    });
  }
};


module.exports = {
  addAnnouncement,
  getAnnouncements,
  updateAnnouncement,
  deleteAnnouncement,
};