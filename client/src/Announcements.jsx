import { useEffect, useState } from "react";
import "./Announcements.css";

function Announcements({ onBack }) {
  const [announcements, setAnnouncements] = useState([]);
  const [form, setForm] = useState({
    title: "",
    message: "",
  });
  const [editingId, setEditingId] = useState(null);

  const fetchAnnouncements = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/announcements");
      const data = await response.json();

      if (data.success) {
        setAnnouncements(data.announcements);
      }
    } catch (error) {
      console.error("Fetch announcements error:", error);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const url = editingId
      ? `http://localhost:5000/api/announcements/${editingId}`
      : "http://localhost:5000/api/announcements";

    const method = editingId ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (data.success) {
        alert(data.message);

        setForm({
          title: "",
          message: "",
        });

        setEditingId(null);
        fetchAnnouncements();
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error("Save announcement error:", error);
      alert("Failed to save announcement.");
    }
  };

  const handleEdit = (announcement) => {
    setEditingId(announcement.announcement_id);

    setForm({
      title: announcement.title,
      message: announcement.message,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this announcement?")) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/announcements/${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (data.success) {
        alert(data.message);
        fetchAnnouncements();
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error("Delete announcement error:", error);
      alert("Failed to delete announcement.");
    }
  };

  return (
    <div className="announcements-page">

      <div className="announcements-header">
        <button className="back-btn" onClick={onBack}>
          ← Back to Dashboard
        </button>

        <div>
          <h1>Announcements</h1>
          <p>Manage department association announcements</p>
        </div>
      </div>

      <div className="announcement-form-card">
        <h2>{editingId ? "Update Announcement" : "Add Announcement"}</h2>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Announcement Title"
            value={form.title}
            onChange={(e) =>
              setForm({ ...form, title: e.target.value })
            }
            required
          />

          <textarea
            placeholder="Announcement Message"
            value={form.message}
            onChange={(e) =>
              setForm({ ...form, message: e.target.value })
            }
            rows="5"
            required
          />

          <div className="form-buttons">
            <button type="submit">
              {editingId ? "Update Announcement" : "Add Announcement"}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-btn"
                onClick={() => {
                  setEditingId(null);
                  setForm({
                    title: "",
                    message: "",
                  });
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="announcement-list">
        <h2>All Announcements</h2>

        {announcements.length === 0 ? (
          <p className="no-data">No announcements available.</p>
        ) : (
          announcements.map((announcement) => (
            <div
              className="announcement-card"
              key={announcement.announcement_id}
            >
              <div className="announcement-content">
                <h3>{announcement.title}</h3>

                <p>{announcement.message}</p>

                <span>
                  Academic Year: {announcement.academic_year}
                </span>

                <small>
                  Created:{" "}
                  {new Date(
                    announcement.created_at
                  ).toLocaleString()}
                </small>
              </div>

              <div className="announcement-actions">
                <button onClick={() => handleEdit(announcement)}>
                  Edit
                </button>

                <button
                  className="delete-btn"
                  onClick={() =>
                    handleDelete(announcement.announcement_id)
                  }
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}

export default Announcements;