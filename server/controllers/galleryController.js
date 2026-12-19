const db = require("../config/db");

// ADD / UPLOAD PHOTO
const addPhoto = async (req, res) => {
  try {
    const { event_id, caption } = req.body;

    if (!event_id || !req.file) {
      return res.status(400).json({
        success: false,
        message: "Event and photo are required.",
      });
    }

    // Validate that the event exists
    const [events] = await db.query(
      `SELECT event_id, title, status FROM events WHERE event_id = ?`,
      [event_id]
    );

    if (events.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    const photo_url = `/uploads/${req.file.filename}`;

    const [result] = await db.query(
      `INSERT INTO event_photos
       (event_id, photo_url, caption)
       VALUES (?, ?, ?)`,
      [event_id, photo_url, caption || null]
    );

    // Return the newly inserted photo with event info for immediate display
    const [newPhoto] = await db.query(
      `SELECT
         p.photo_id,
         p.event_id,
         p.photo_url,
         p.caption,
         p.uploaded_at,
         e.title AS event_title,
         e.event_date,
         a.academic_year
       FROM event_photos p
       JOIN events e ON p.event_id = e.event_id
       JOIN academic_years a ON e.year_id = a.year_id
       WHERE p.photo_id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: "Photo uploaded successfully.",
      photo_id: result.insertId,
      photo: newPhoto[0] || null,
    });

  } catch (error) {
    console.error("Add Photo Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to upload photo.",
    });
  }
};


// GET ALL PHOTOS
const getPhotos = async (req, res) => {
  try {
    const { for_role } = req.query;

    let query = `
      SELECT
        p.photo_id,
        p.event_id,
        p.photo_url,
        p.caption,
        p.uploaded_at,
        e.title AS event_title,
        e.event_date,
        a.academic_year
      FROM event_photos p
      JOIN events e
        ON p.event_id = e.event_id
      JOIN academic_years a
        ON e.year_id = a.year_id
    `;

    const params = [];
    if (for_role === "STUDENT") {
      query += " WHERE e.status = 'APPROVED'";
    }

    query += " ORDER BY p.photo_id DESC";

    const [photos] = await db.query(query, params);

    res.json({
      success: true,
      photos,
    });

  } catch (error) {
    console.error("Get Photos Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch photos.",
    });
  }
};


// UPDATE PHOTO CAPTION
const updatePhoto = async (req, res) => {
  try {
    const { id } = req.params;
    const { caption } = req.body;

    const [result] = await db.query(
      `UPDATE event_photos
       SET caption = ?
       WHERE photo_id = ?`,
      [caption || null, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Photo not found.",
      });
    }

    res.json({
      success: true,
      message: "Photo updated successfully.",
    });

  } catch (error) {
    console.error("Update Photo Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update photo.",
    });
  }
};


// DELETE PHOTO
const deletePhoto = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      `DELETE FROM event_photos
       WHERE photo_id = ?`,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Photo not found.",
      });
    }

    res.json({
      success: true,
      message: "Photo deleted successfully.",
    });

  } catch (error) {
    console.error("Delete Photo Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete photo.",
    });
  }
};


module.exports = {
  addPhoto,
  getPhotos,
  updatePhoto,
  deletePhoto,
};