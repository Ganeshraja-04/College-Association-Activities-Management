import { useEffect, useState } from "react";
import "./Finance.css";

function Finance({ user, onBack }) {
  const [finance, setFinance] = useState([]);
  const [events, setEvents] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const isAdmin = user?.role === "ADMIN";
  const isTreasurer =
    user?.role === "TREASURER" ||
    (user?.role === "ASSOCIATION_MEMBER" &&
      (user?.position === "Treasurer" || user?.position === "Joint Treasurer"));

  const [form, setForm] = useState({
    event_id: "",
    budget: "",
    contribution: "",
    expenditure: "",
    notes: "",
  });

  const getHeaders = () => {
    const headers = { "Content-Type": "application/json" };
    if (user?.id) headers["x-user-id"] = user.id;
    if (user?.role) headers["x-user-role"] = user.role;
    return headers;
  };

  const fetchFinance = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/finance", {
        headers: getHeaders(),
      });
      const data = await response.json();

      if (data.success) {
        setFinance(data.finance);
      }
    } catch (error) {
      console.error("Fetch finance error:", error);
    }
  };

  const fetchEvents = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/events", {
        headers: getHeaders(),
      });
      const data = await response.json();

      if (data.success) {
        setEvents(data.events);
      }
    } catch (error) {
      console.error("Fetch events error:", error);
    }
  };

  useEffect(() => {
    fetchFinance();
    fetchEvents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const url = editingId
      ? `http://localhost:5000/api/finance/${editingId}`
      : "http://localhost:5000/api/finance";

    const method = editingId ? "PUT" : "POST";

    // If Admin is submitting, include flag and only budget/notes
    const payload = isAdmin
      ? {
          event_id: form.event_id,
          budget: form.budget,
          notes: form.notes,
          is_admin_action: true,
        }
      : form;

    try {
      const response = await fetch(url, {
        method,
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.success) {
        setMessage(data.message);

        setForm({
          event_id: "",
          budget: "",
          contribution: "",
          expenditure: "",
          notes: "",
        });

        setEditingId(null);
        fetchFinance();
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error("Save finance error:", error);
      alert("Failed to save finance details.");
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.finance_id);

    setForm({
      event_id: item.event_id,
      budget: item.budget,
      contribution: item.contribution,
      expenditure: item.expenditure,
      notes: item.notes || "",
    });
  };

  return (
    <div className="finance-page">

      <div className="finance-header">
        <button className="back-btn" onClick={onBack}>
          ← Back to Dashboard
        </button>

        <div>
          <h1>Finance Management</h1>
          <p>
            {isAdmin
              ? "View event finances and update budget details"
              : "Manage event budget, contribution and expenditure records"}
          </p>
        </div>
      </div>

      {message && <div className="status-banner" style={{ marginBottom: '1rem', background: '#f0fdf4', color: '#166534', padding: '10px 16px', borderRadius: '6px' }}>{message}</div>}

      {/* Show Form Card if Treasurer or if Admin is Editing */}
      {(isTreasurer || (isAdmin && editingId !== null)) && (
        <div className="finance-form-card">
          <h2>
            {isAdmin
              ? "Edit Event Budget"
              : editingId
              ? "Edit Finance Record"
              : "Add Finance Record"}
          </h2>

          <form onSubmit={handleSubmit}>

            <div className="form-group">
              <label>Event *</label>
              <select
                value={form.event_id}
                onChange={(e) =>
                  setForm({
                    ...form,
                    event_id: e.target.value,
                  })
                }
                disabled={editingId !== null}
                required
              >
                <option value="">Select Event</option>

                {events.map((event) => (
                  <option key={event.event_id} value={event.event_id}>
                    {event.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Budget Amount (₹) *</label>
              <input
                type="number"
                placeholder="Budget Amount"
                min="0"
                value={form.budget}
                onChange={(e) =>
                  setForm({
                    ...form,
                    budget: e.target.value,
                  })
                }
                required
              />
            </div>

            {/* Treasurer can edit Student Contribution & Expenditure. Admin CANNOT */}
            {isTreasurer && (
              <>
                <div className="form-group">
                  <label>Student Contribution (₹)</label>
                  <input
                    type="number"
                    placeholder="Student Contribution Amount"
                    min="0"
                    value={form.contribution}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        contribution: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Expenditure Amount (₹) *</label>
                  <input
                    type="number"
                    placeholder="Expenditure Amount"
                    min="0"
                    value={form.expenditure}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        expenditure: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label>Notes & Remarks</label>
              <textarea
                placeholder="Notes or financial details"
                rows="3"
                value={form.notes}
                onChange={(e) =>
                  setForm({
                    ...form,
                    notes: e.target.value,
                  })
                }
              />
            </div>

            <div className="finance-buttons">
              <button type="submit">
                {isAdmin
                  ? "Update Budget"
                  : editingId
                  ? "Update Finance"
                  : "Add Finance"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => {
                    setEditingId(null);
                    setForm({
                      event_id: "",
                      budget: "",
                      contribution: "",
                      expenditure: "",
                      notes: "",
                    });
                  }}
                >
                  Cancel
                </button>
              )}
            </div>

          </form>
        </div>
      )}

      {/* Admin Notice when not editing */}
      {isAdmin && editingId === null && (
        <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', color: '#1e40af', padding: '12px 16px', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          ℹ️ <strong>Admin Access:</strong> You can view all event finances and click <strong>"Edit Budget"</strong> on any record to update budget amounts. Creation of new finance records and expenditure edits are managed exclusively by the Treasurer.
        </div>
      )}

      <div className="finance-list">
        <h2>Finance Records</h2>

        {finance.length === 0 ? (
          <div className="no-data">
            No finance records available.
          </div>
        ) : (
          finance.map((item) => (
            <div className="finance-card" key={item.finance_id}>

              <div className="finance-info">
                <h3>{item.event_title}</h3>

                <p>
                  Academic Year: <strong>{item.academic_year}</strong>
                </p>

                <div className="finance-values">
                  <span>
                    Budget: ₹{Number(item.budget).toFixed(2)}
                  </span>

                  <span>
                    Contribution: ₹
                    {Number(item.contribution).toFixed(2)}
                  </span>

                  <span>
                    Expenditure: ₹
                    {Number(item.expenditure).toFixed(2)}
                  </span>
                </div>

                {item.notes && (
                  <p className="finance-notes">
                    Notes: {item.notes}
                  </p>
                )}
              </div>

              {/* Edit button: Allowed for Treasurer and Admin */}
              {(isTreasurer || isAdmin) && (
                <button
                  className="edit-btn"
                  onClick={() => handleEdit(item)}
                >
                  {isAdmin ? "Edit Budget" : "Edit"}
                </button>
              )}

            </div>
          ))
        )}
      </div>

    </div>
  );
}

export default Finance;