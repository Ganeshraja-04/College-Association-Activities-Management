import { useEffect, useState } from "react";
import "./AssociationAccounts.css";

const API = "http://localhost:5000";

const POSITIONS = [
  "President",
  "Vice President",
  "Secretary",
  "Joint Secretary",
  "Treasurer",
  "Joint Treasurer",
];

function AssociationAccounts({ user, onBack }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    position: "President",
  });

  const fetchAssociationMembers = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API}/api/admin/association-members`, {
        headers: {
          "x-user-id": user?.id,
          "x-user-role": user?.role,
        },
      });
      const data = await response.json();
      if (data.success) {
        setMembers(data.members);
      }
    } catch (err) {
      console.error("Fetch association members error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssociationMembers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!form.name || !form.username || !form.email || !form.password || !form.position) {
      setError("All fields are required.");
      return;
    }

    try {
      const response = await fetch(`${API}/api/admin/association-members`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": user?.id,
          "x-user-role": user?.role,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (data.success) {
        setMessage(data.message);
        setForm({
          name: "",
          username: "",
          email: "",
          password: "",
          position: "President",
        });
        fetchAssociationMembers();
      } else {
        setError(data.message);
      }
    } catch (err) {
      console.error("Create association member error:", err);
      setError("Server error while creating account.");
    }
  };

  return (
    <div className="assoc-page">
      <div className="assoc-header">
        <button className="back-btn" onClick={onBack}>
          ← Back to Dashboard
        </button>
        <div>
          <h1>Association Member Accounts</h1>
          <p>Create and manage official department association position accounts</p>
        </div>
      </div>

      {message && <div className="banner success">{message}</div>}
      {error && <div className="banner error">{error}</div>}

      <div className="assoc-layout">
        {/* Create Account Form Card */}
        <div className="assoc-form-card">
          <h2>Create Association Member Account</h2>
          <p className="subtitle">
            Admin creates official accounts for designated committee positions.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                placeholder="e.g. John Doe"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Username / User ID *</label>
              <input
                type="text"
                placeholder="e.g. president01"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address *</label>
              <input
                type="email"
                placeholder="e.g. president@dept.edu"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Password *</label>
              <input
                type="password"
                placeholder="Set account password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Association Position *</label>
              <select
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
                required
              >
                {POSITIONS.map((pos) => (
                  <option key={pos} value={pos}>
                    {pos}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="submit-btn">
              Create Association Account
            </button>
          </form>
        </div>

        {/* Existing Accounts List */}
        <div className="assoc-list-card">
          <h2>Created Member Accounts ({members.length})</h2>

          {loading ? (
            <div className="loading">Loading accounts...</div>
          ) : members.length === 0 ? (
            <div className="no-data">No Association Member accounts created yet.</div>
          ) : (
            <div className="members-grid">
              {members.map((m) => (
                <div key={m.user_id} className="member-item">
                  <div className="position-badge">{m.position}</div>
                  <div className="member-info">
                    <h3>{m.name}</h3>
                    <p>Username: <code>@{m.username}</code></p>
                    <p>Email: {m.email}</p>
                    <span className="role-tag">ROLE: ASSOCIATION_MEMBER</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AssociationAccounts;
