import { useEffect, useState } from "react";
import "./AssociationDashboard.css";

const API = "http://localhost:5000";
const MAJOR_TYPES = ["Symposium", "Conference", "FDP", "Workshop"];
const MINOR_TYPES = ["Quiz", "Paper Presentation", "Seminar", "Invited Talk", "Special Lecture"];

function AssociationDashboard({ user, onLogout, onNavigate }) {
  const [activeTab, setActiveTab] = useState("my-proposals");
  const [myProposals, setMyProposals] = useState([]);
  const [approvedEvents, setApprovedEvents] = useState([]);
  const [editingEvent, setEditingEvent] = useState(null);
  const [message, setMessage] = useState("");

  // Proposal Form State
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

  const [form, setForm] = useState(emptyForm);

  // Photo Upload State
  const [photoEventId, setPhotoEventId] = useState("");
  const [photoCaption, setPhotoCaption] = useState("");
  const [photoFile, setPhotoFile] = useState(null);

  useEffect(() => {
    loadMyProposals();
    loadApprovedEvents();
  }, [user]);

  const loadMyProposals = async () => {
    try {
      const res = await fetch(`${API}/api/events?for_role=ASSOCIATION_MEMBER&created_by=${user?.id || 1}`);
      const data = await res.json();
      if (data.success) {
        setMyProposals(data.events);
      }
    } catch (err) {
      console.error("Load proposals error:", err);
    }
  };

  const loadApprovedEvents = async () => {
    try {
      const res = await fetch(`${API}/api/events?status=APPROVED`);
      const data = await res.json();
      if (data.success) {
        setApprovedEvents(data.events);
      }
    } catch (err) {
      console.error("Load approved events error:", err);
    }
  };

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

  const handleSubmitProposal = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const payload = {
        ...form,
        created_by: user?.id || 2,
        user_role: "ASSOCIATION_MEMBER",
        resubmit: editingEvent ? true : false,
      };

      const url = editingEvent
        ? `${API}/api/events/${editingEvent.event_id}`
        : `${API}/api/events`;

      const method = editingEvent ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        setMessage(data.message);
        setForm(emptyForm);
        setEditingEvent(null);
        setActiveTab("my-proposals");
        loadMyProposals();
      } else {
        setMessage(data.message);
      }
    } catch (err) {
      console.error("Submit proposal error:", err);
      setMessage("Unable to submit proposal.");
    }
  };

  const handleStartResubmit = (evt) => {
    setEditingEvent(evt);
    const cat = evt.event_category || "MAJOR";
    const validTypes = cat === "MAJOR" ? MAJOR_TYPES : MINOR_TYPES;
    const type = validTypes.includes(evt.event_type)
      ? evt.event_type
      : cat === "MAJOR"
      ? "Symposium"
      : "Quiz";

    setForm({
      title: evt.title || "",
      event_category: cat,
      event_type: type,
      description: evt.description || "",
      event_date: evt.event_date ? new Date(evt.event_date).toISOString().slice(0, 16) : "",
      venue: evt.venue || "",
      guest_name: evt.guest_name || "",
      guest_designation: evt.guest_designation || "",
      guest_organization: evt.guest_organization || "",
      topic: evt.topic || "",
      topic_description: evt.topic_description || "",
    });
    setActiveTab("propose");
  };

  const handleUploadPhoto = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!photoEventId || !photoFile) {
      setMessage("Please select an event and photo file.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("event_id", photoEventId);
      formData.append("caption", photoCaption);
      formData.append("photo", photoFile);

      const res = await fetch(`${API}/api/gallery`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (data.success) {
        setMessage("Event photo uploaded successfully to Gallery!");
        setPhotoEventId("");
        setPhotoCaption("");
        setPhotoFile(null);
      } else {
        setMessage(data.message);
      }
    } catch (err) {
      console.error("Upload photo error:", err);
      setMessage("Failed to upload event photo.");
    }
  };

  return (
    <div className="assoc-layout">

      {/* Header */}
      <header className="assoc-header">
        <div className="assoc-brand">
          <div className="assoc-brand-badge">AC</div>
          <div className="assoc-brand-text">
            <h1>Association Portal</h1>
            <span>Committee Member Dashboard</span>
          </div>
        </div>

        <div className="assoc-user-bar">
          <div className="assoc-user-badge">
            <div className="assoc-avatar">
              {user?.name ? user.name.charAt(0).toUpperCase() : "A"}
            </div>
            <div className="assoc-info">
              <strong>{user?.name || "Committee Member"}</strong>
              <span>{user?.position ? `${user.position} (Association Member)` : "Association Member"}</span>
            </div>
          </div>

          <button className="logout-btn" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="assoc-nav">
        <button
          className={`assoc-tab ${activeTab === "my-proposals" ? "active" : ""}`}
          onClick={() => setActiveTab("my-proposals")}
        >
          <span>📋</span> My Event Proposals ({myProposals.length})
        </button>

        <button
          className={`assoc-tab ${activeTab === "propose" ? "active" : ""}`}
          onClick={() => {
            setEditingEvent(null);
            setForm(emptyForm);
            setActiveTab("propose");
          }}
        >
          <span>➕</span> Propose New Event
        </button>

        <button
          className={`assoc-tab ${activeTab === "upload-photo" ? "active" : ""}`}
          onClick={() => setActiveTab("upload-photo")}
        >
          <span>📸</span> Upload Event Photos
        </button>

        {(user?.position === "Treasurer" || user?.position === "Joint Treasurer" || user?.role === "TREASURER") && (
          <button
            className="assoc-tab"
            style={{ background: '#16a34a', color: '#ffffff' }}
            onClick={() => onNavigate && onNavigate("finance")}
          >
            <span>₹</span> Finance Management
          </button>
        )}
      </nav>

      {/* Main Content */}
      <main className="assoc-content">

        {message && <div className="alert-message">{message}</div>}

        {/* MY PROPOSALS TAB */}
        {activeTab === "my-proposals" && (
          <div>
            <div className="section-header">
              <h2>My Submitted Proposals</h2>
              <p>Track event proposal approvals, administrative feedback, and resubmit status.</p>
            </div>

            {myProposals.length === 0 ? (
              <div className="no-records">
                You haven't submitted any event proposals yet. Click "Propose New Event" to get started.
              </div>
            ) : (
              <div className="proposals-grid">
                {myProposals.map((prop) => (
                  <div className="proposal-card" key={prop.event_id}>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.75rem" }}>
                        <span className={`status-badge ${prop.status.toLowerCase()}`}>
                          {prop.status}
                        </span>
                        <small style={{ color: "#94a3b8" }}>
                          {new Date(prop.event_date).toLocaleDateString()}
                        </small>
                      </div>

                      <h3 style={{ margin: "0 0 0.5rem 0", color: "#f8fafc" }}>{prop.title}</h3>
                      <div style={{ fontSize: "0.8rem", color: "#60a5fa", fontWeight: "600", marginBottom: "0.5rem" }}>
                        🏷️ Category: {prop.event_category || "MAJOR"} | Type: {prop.event_type || "Symposium"}
                      </div>
                      <p style={{ color: "#cbd5e1", fontSize: "0.9rem", margin: "0 0 1rem 0" }}>
                        {prop.description || "No description provided."}
                      </p>

                      <div style={{ fontSize: "0.85rem", color: "#94a3b8", marginBottom: "0.75rem" }}>
                        <div>📍 Venue: {prop.venue}</div>
                        {prop.guest_name && <div>👤 Speaker: {prop.guest_name}</div>}
                        {prop.topic && <div>💡 Topic: {prop.topic}</div>}
                      </div>

                      {prop.status === "REJECTED" && (
                        <div className="rejection-banner">
                          <strong>Admin Feedback / Reason:</strong>
                          {prop.rejection_reason || "Proposal rejected by Admin."}
                        </div>
                      )}
                    </div>

                    {prop.status === "REJECTED" && (
                      <button
                        className="resubmit-btn"
                        onClick={() => handleStartResubmit(prop)}
                      >
                        ✏️ Edit & Resubmit Proposal
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROPOSE / EDIT EVENT TAB */}
        {activeTab === "propose" && (
          <div className="form-proposal-card">
            <h2>{editingEvent ? "Edit & Resubmit Event Proposal" : "Submit New Event Proposal"}</h2>
            <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
              {editingEvent
                ? "Update your proposal details and click resubmit to send it back to the Admin for approval."
                : "Event proposals start in PENDING status until reviewed and approved by the Department Admin."}
            </p>

            <form onSubmit={handleSubmitProposal}>
              <div className="proposal-form-grid">

                <div className="field-group full-width">
                  <label>Event Title *</label>
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Enter event title"
                    required
                  />
                </div>

                <div className="field-group">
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

                <div className="field-group">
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

                <div className="field-group">
                  <label>Event Date & Time *</label>
                  <input
                    type="datetime-local"
                    name="event_date"
                    value={form.event_date}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="field-group">
                  <label>Venue *</label>
                  <input
                    name="venue"
                    value={form.venue}
                    onChange={handleChange}
                    placeholder="Enter venue"
                    required
                  />
                </div>

                <div className="field-group">
                  <label>Guest Speaker Name</label>
                  <input
                    name="guest_name"
                    value={form.guest_name}
                    onChange={handleChange}
                    placeholder="Speaker full name"
                  />
                </div>

                <div className="field-group">
                  <label>Guest Designation</label>
                  <input
                    name="guest_designation"
                    value={form.guest_designation}
                    onChange={handleChange}
                    placeholder="Designation"
                  />
                </div>

                <div className="field-group">
                  <label>Guest Organization</label>
                  <input
                    name="guest_organization"
                    value={form.guest_organization}
                    onChange={handleChange}
                    placeholder="Organization"
                  />
                </div>

                <div className="field-group">
                  <label>Topic Title</label>
                  <input
                    name="topic"
                    value={form.topic}
                    onChange={handleChange}
                    placeholder="Topic title"
                  />
                </div>

                <div className="field-group full-width">
                  <label>Event Description</label>
                  <textarea
                    name="description"
                    rows="3"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe the event purpose and target audience..."
                  />
                </div>

                <div className="field-group full-width">
                  <label>Topic Overview</label>
                  <textarea
                    name="topic_description"
                    rows="2"
                    value={form.topic_description}
                    onChange={handleChange}
                    placeholder="Detailed topic outline..."
                  />
                </div>

              </div>

              <div style={{ display: "flex", gap: "1rem" }}>
                <button type="submit" className="submit-proposal-btn">
                  {editingEvent ? "Resubmit Proposal for Review" : "Submit Proposal"}
                </button>

                {editingEvent && (
                  <button
                    type="button"
                    style={{ padding: "0.8rem 1.5rem", background: "transparent", border: "1px solid rgba(255,255,255,0.2)", color: "#ffffff", borderRadius: "8px", cursor: "pointer" }}
                    onClick={() => {
                      setEditingEvent(null);
                      setForm(emptyForm);
                      setActiveTab("my-proposals");
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {/* PHOTO UPLOAD TAB */}
        {activeTab === "upload-photo" && (
          <div className="form-proposal-card">
            <h2>Upload Approved Event Photos</h2>
            <p style={{ color: "#94a3b8", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
              Upload event photographs for official approved association events.
            </p>

            <form onSubmit={handleUploadPhoto}>
              <div className="proposal-form-grid">

                <div className="field-group full-width">
                  <label>Select Approved Event *</label>
                  <select
                    value={photoEventId}
                    onChange={(e) => setPhotoEventId(e.target.value)}
                    required
                  >
                    <option value="">Select event</option>
                    {approvedEvents.map((evt) => (
                      <option key={evt.event_id} value={evt.event_id}>
                        {evt.title} ({new Date(evt.event_date).toLocaleDateString()})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group full-width">
                  <label>Select Image File (JPG, PNG, WEBP) *</label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => setPhotoFile(e.target.files[0])}
                    required
                  />
                </div>

                <div className="field-group full-width">
                  <label>Caption / Photo Description</label>
                  <input
                    type="text"
                    value={photoCaption}
                    onChange={(e) => setPhotoCaption(e.target.value)}
                    placeholder="Enter photo caption"
                  />
                </div>

              </div>

              <button type="submit" className="submit-proposal-btn">
                Upload Photo to Gallery
              </button>
            </form>
          </div>
        )}

      </main>
    </div>
  );
}

export default AssociationDashboard;
