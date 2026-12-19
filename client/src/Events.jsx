import { useEffect, useState } from "react";
import "./Events.css";

const MAJOR_TYPES = ["Symposium", "Conference", "FDP", "Workshop"];
const MINOR_TYPES = ["Quiz", "Paper Presentation", "Seminar", "Invited Talk", "Special Lecture"];

function Events({ onBack }) {
  const emptyForm = {
    title: "",
    event_category: "MAJOR",
    event_type: "Symposium",
    description: "",
    event_date: "",
    venue: "",
    guest_name: "",
    guest_designation: "",
    guest_organization: "",
    topic: "",
    topic_description: "",
  };

  const [events, setEvents] = useState([]);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");

  const loadEvents = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/events");
      const data = await response.json();

      if (data.success) {
        setEvents(data.events);
      }
    } catch (error) {
      console.error(error);
      setMessage("Unable to load events.");
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleCategoryChange = (e) => {
    const selectedCat = e.target.value;
    const defaultType = selectedCat === "MAJOR" ? "Symposium" : "Quiz";
    setForm({
      ...form,
      event_category: selectedCat,
      event_type: defaultType,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const url = editingId
        ? `http://localhost:5000/api/events/${editingId}`
        : "http://localhost:5000/api/events";

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (data.success) {
        setMessage(
          editingId
            ? "Event updated successfully."
            : "Event added successfully."
        );

        setForm(emptyForm);
        setEditingId(null);
        setShowForm(false);
        loadEvents();
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to server.");
    }
  };

  const handleApprove = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/events/${id}/approve`, {
        method: "PUT",
      });
      const data = await response.json();
      if (data.success) {
        setMessage("Event proposal approved!");
        loadEvents();
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      console.error(error);
      setMessage("Failed to approve event.");
    }
  };

  const handleReject = async (id) => {
    const reason = window.prompt("Enter rejection feedback / reason for the committee member:");
    if (reason === null) return;

    try {
      const response = await fetch(`http://localhost:5000/api/events/${id}/reject`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rejection_reason: reason }),
      });
      const data = await response.json();
      if (data.success) {
        setMessage("Event proposal rejected.");
        loadEvents();
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      console.error(error);
      setMessage("Failed to reject event.");
    }
  };

  const handleEdit = (event) => {
    setEditingId(event.event_id);

    const cat = event.event_category || "MAJOR";
    const validTypes = cat === "MAJOR" ? MAJOR_TYPES : MINOR_TYPES;
    const type = validTypes.includes(event.event_type)
      ? event.event_type
      : cat === "MAJOR"
      ? "Symposium"
      : "Quiz";

    setForm({
      title: event.title || "",
      event_category: cat,
      event_type: type,
      description: event.description || "",
      event_date: event.event_date
        ? new Date(event.event_date).toISOString().slice(0, 16)
        : "",
      venue: event.venue || "",
      guest_name: event.guest_name || "",
      guest_designation: event.guest_designation || "",
      guest_organization: event.guest_organization || "",
      topic: event.topic || "",
      topic_description: event.topic_description || "",
    });

    setShowForm(true);
    setSelectedEvent(null);
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/events/${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (data.success) {
        setMessage("Event deleted successfully.");
        loadEvents();
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      console.error(error);
      setMessage("Unable to delete event.");
    }
  };

  const handleCancel = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const filteredEvents = events.filter((e) => {
    if (filterStatus === "ALL") return true;
    return e.status === filterStatus;
  });

  const pendingCount = events.filter((e) => e.status === "PENDING").length;

  return (
    <div className="events-page">

      <header className="events-header">
        <div>
          <button className="back-button" onClick={onBack}>
            ← Dashboard
          </button>

          <h1>Manage Events & Proposals</h1>
          <p>Add, approve, update, delete and view department events.</p>
        </div>

        <button
          className="add-event-button"
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            setForm(emptyForm);
          }}
        >
          + Add Event
        </button>
      </header>

      {showForm && (
        <form className="event-form" onSubmit={handleSubmit}>

          <h2>{editingId ? "Update Event" : "Add Event"}</h2>

          <div className="form-grid">

            <div>
              <label>Event Title *</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter event title"
                required
              />
            </div>

            <div>
              <label>Event Category *</label>
              <select
                name="event_category"
                value={form.event_category}
                onChange={handleCategoryChange}
                required
              >
                <option value="MAJOR">Major</option>
                <option value="MINOR">Minor</option>
              </select>
            </div>

            <div>
              <label>Event Type *</label>
              <select
                name="event_type"
                value={form.event_type}
                onChange={handleChange}
                required
              >
                {form.event_category === "MAJOR" ? (
                  <>
                    <option value="Symposium">Symposium</option>
                    <option value="Conference">Conference</option>
                    <option value="FDP">FDP</option>
                    <option value="Workshop">Workshop</option>
                  </>
                ) : (
                  <>
                    <option value="Quiz">Quiz</option>
                    <option value="Paper Presentation">Paper Presentation</option>
                    <option value="Seminar">Seminar</option>
                    <option value="Invited Talk">Invited Talk</option>
                    <option value="Special Lecture">Special Lecture</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label>Event Date *</label>
              <input
                type="datetime-local"
                name="event_date"
                value={form.event_date}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Venue *</label>
              <input
                name="venue"
                value={form.venue}
                onChange={handleChange}
                placeholder="Enter venue"
                required
              />
            </div>

            <div>
              <label>Guest Name</label>
              <input
                name="guest_name"
                value={form.guest_name}
                onChange={handleChange}
                placeholder="Guest / Speaker name"
              />
            </div>

            <div>
              <label>Guest Designation</label>
              <input
                name="guest_designation"
                value={form.guest_designation}
                onChange={handleChange}
                placeholder="Designation"
              />
            </div>

            <div>
              <label>Guest Organization</label>
              <input
                name="guest_organization"
                value={form.guest_organization}
                onChange={handleChange}
                placeholder="Organization"
              />
            </div>

            <div>
              <label>Topic</label>
              <input
                name="topic"
                value={form.topic}
                onChange={handleChange}
                placeholder="Event topic"
              />
            </div>

          </div>

          <div>
            <label>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Event description"
            />
          </div>

          <div>
            <label>Topic Description</label>
            <textarea
              name="topic_description"
              value={form.topic_description}
              onChange={handleChange}
              placeholder="Describe the topic"
            />
          </div>

          <div className="form-buttons">
            <button type="submit" className="save-button">
              {editingId ? "Update Event" : "Save Event"}
            </button>

            <button
              type="button"
              className="cancel-button"
              onClick={handleCancel}
            >
              Cancel
            </button>
          </div>

        </form>
      )}

      {message && <div className="event-message">{message}</div>}

      <section className="events-list">

        <h2>Event List & Proposals</h2>

        <div className="event-filter-bar">
          <button
            className={`filter-btn ${filterStatus === "ALL" ? "active" : ""}`}
            onClick={() => setFilterStatus("ALL")}
          >
            All ({events.length})
          </button>

          <button
            className={`filter-btn ${filterStatus === "PENDING" ? "active" : ""}`}
            onClick={() => setFilterStatus("PENDING")}
          >
            Pending Review ({pendingCount})
          </button>

          <button
            className={`filter-btn ${filterStatus === "APPROVED" ? "active" : ""}`}
            onClick={() => setFilterStatus("APPROVED")}
          >
            Approved
          </button>

          <button
            className={`filter-btn ${filterStatus === "REJECTED" ? "active" : ""}`}
            onClick={() => setFilterStatus("REJECTED")}
          >
            Rejected
          </button>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="empty-events">
            No events found matching current filter.
          </div>
        ) : (
          <div className="event-table-container">

            <table>
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Category & Type</th>
                  <th>Event Title</th>
                  <th>Date</th>
                  <th>Venue</th>
                  <th>Guest Speaker</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredEvents.map((event) => (
                  <tr key={event.event_id}>

                    <td>
                      <span className={`status-pill ${event.status ? event.status.toLowerCase() : "approved"}`}>
                        {event.status || "APPROVED"}
                      </span>
                    </td>

                    <td>
                      <div>
                        <strong>{event.event_category || "MAJOR"}</strong>
                      </div>
                      <div style={{ fontSize: "12px", color: "#64748b" }}>
                        {event.event_type || "Symposium"}
                      </div>
                    </td>

                    <td>
                      <strong>{event.title}</strong>
                      {event.creator_name && (
                        <div style={{ fontSize: "11px", color: "#64748b" }}>
                          Submitted by: {event.creator_name}
                        </div>
                      )}
                    </td>

                    <td>
                      {new Date(event.event_date).toLocaleString()}
                    </td>

                    <td>{event.venue}</td>

                    <td>{event.guest_name || "-"}</td>

                    <td className="action-buttons">

                      {event.status === "PENDING" && (
                        <>
                          <button
                            className="approve-button"
                            onClick={() => handleApprove(event.event_id)}
                          >
                            ✓ Approve
                          </button>

                          <button
                            className="reject-button"
                            onClick={() => handleReject(event.event_id)}
                          >
                            ✕ Reject
                          </button>
                        </>
                      )}

                      <button
                        className="view-button"
                        onClick={() => setSelectedEvent(event)}
                      >
                        View
                      </button>

                      <button
                        className="edit-button"
                        onClick={() => handleEdit(event)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => handleDelete(event.event_id)}
                      >
                        Delete
                      </button>

                    </td>

                  </tr>
                ))}
              </tbody>
            </table>

          </div>
        )}

      </section>

      {/* VIEW EVENT DETAILS */}

      {selectedEvent && (
        <div className="event-modal">

          <div className="event-modal-content">

            <button
              className="modal-close"
              onClick={() => setSelectedEvent(null)}
            >
              ×
            </button>

            <h2>{selectedEvent.title}</h2>

            <div className="event-detail">

              <p>
                <strong>Status:</strong>{" "}
                <span className={`status-pill ${selectedEvent.status ? selectedEvent.status.toLowerCase() : "approved"}`}>
                  {selectedEvent.status || "APPROVED"}
                </span>
              </p>

              <p>
                <strong>Category:</strong>{" "}
                <span style={{ fontWeight: "600", color: selectedEvent.event_category === "MINOR" ? "#8b5cf6" : "#2563eb" }}>
                  {selectedEvent.event_category || "MAJOR"}
                </span>
              </p>

              <p>
                <strong>Type:</strong>{" "}
                <span>{selectedEvent.event_type || "-"}</span>
              </p>

              {selectedEvent.rejection_reason && (
                <p style={{ color: "#dc2626" }}>
                  <strong>Rejection Reason:</strong> {selectedEvent.rejection_reason}
                </p>
              )}

              <p>
                <strong>Date:</strong>{" "}
                {new Date(selectedEvent.event_date).toLocaleString()}
              </p>

              <p>
                <strong>Academic Year:</strong>{" "}
                {selectedEvent.academic_year || "-"}
              </p>

              <p>
                <strong>Venue:</strong>{" "}
                {selectedEvent.venue || "-"}
              </p>

              <p>
                <strong>Description:</strong>{" "}
                {selectedEvent.description || "-"}
              </p>

              <p>
                <strong>Guest Name:</strong>{" "}
                {selectedEvent.guest_name || "-"}
              </p>

              <p>
                <strong>Designation:</strong>{" "}
                {selectedEvent.guest_designation || "-"}
              </p>

              <p>
                <strong>Organization:</strong>{" "}
                {selectedEvent.guest_organization || "-"}
              </p>

              <p>
                <strong>Topic:</strong>{" "}
                {selectedEvent.topic || "-"}
              </p>

              <p>
                <strong>Topic Description:</strong>{" "}
                {selectedEvent.topic_description || "-"}
              </p>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default Events;