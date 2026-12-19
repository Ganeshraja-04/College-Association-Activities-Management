import { useEffect, useState } from "react";
import "./StudentApprovals.css";

const API = "http://localhost:5000";

function StudentApprovals({ user, onBack }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [message, setMessage] = useState("");

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API}/api/admin/students`, {
        headers: {
          "x-user-id": user?.id,
          "x-user-role": user?.role,
        },
      });
      const data = await response.json();
      if (data.success) {
        setStudents(data.students);
      } else {
        setMessage(data.message || "Failed to fetch student requests.");
      }
    } catch (error) {
      console.error("Fetch student requests error:", error);
      setMessage("Server connection error.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleApprove = async (studentId) => {
    try {
      const response = await fetch(`${API}/api/admin/students/${studentId}/approve`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": user?.id,
          "x-user-role": user?.role,
        },
      });
      const data = await response.json();
      if (data.success) {
        setMessage(`Student account approved successfully.`);
        fetchStudents();
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error("Approve error:", error);
      alert("Failed to approve student.");
    }
  };

  const handleReject = async (studentId) => {
    try {
      const response = await fetch(`${API}/api/admin/students/${studentId}/reject`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": user?.id,
          "x-user-role": user?.role,
        },
      });
      const data = await response.json();
      if (data.success) {
        setMessage(`Student account rejected.`);
        fetchStudents();
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error("Reject error:", error);
      alert("Failed to reject student.");
    }
  };

  const filteredStudents = students.filter((s) => {
    if (filter === "ALL") return true;
    return s.status === filter;
  });

  const pendingCount = students.filter((s) => s.status === "PENDING").length;

  return (
    <div className="approvals-page">
      <div className="approvals-header">
        <button className="back-btn" onClick={onBack}>
          ← Back to Dashboard
        </button>
        <div>
          <h1>Student Account Approvals</h1>
          <p>Review and approve student self-registration requests</p>
        </div>
      </div>

      {message && <div className="status-banner">{message}</div>}

      <div className="filter-bar">
        <button
          className={`filter-btn ${filter === "ALL" ? "active" : ""}`}
          onClick={() => setFilter("ALL")}
        >
          All Students ({students.length})
        </button>
        <button
          className={`filter-btn pending ${filter === "PENDING" ? "active" : ""}`}
          onClick={() => setFilter("PENDING")}
        >
          Pending Approval ({pendingCount})
        </button>
        <button
          className={`filter-btn approved ${filter === "APPROVED" ? "active" : ""}`}
          onClick={() => setFilter("APPROVED")}
        >
          Approved
        </button>
        <button
          className={`filter-btn rejected ${filter === "REJECTED" ? "active" : ""}`}
          onClick={() => setFilter("REJECTED")}
        >
          Rejected
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading student registration requests...</div>
      ) : filteredStudents.length === 0 ? (
        <div className="no-data">No student requests found for selected filter.</div>
      ) : (
        <div className="table-container">
          <table className="approvals-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Roll Number</th>
                <th>Email</th>
                <th>Username</th>
                <th>Registration Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((st, idx) => (
                <tr key={st.user_id}>
                  <td>{idx + 1}</td>
                  <td className="font-semibold">{st.name}</td>
                  <td><code className="roll-badge">{st.roll_number || "N/A"}</code></td>
                  <td>{st.email}</td>
                  <td>@{st.username}</td>
                  <td>{new Date(st.created_at).toLocaleDateString()}</td>
                  <td>
                    <span className={`status-pill ${st.status.toLowerCase()}`}>
                      {st.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      {st.status !== "APPROVED" && (
                        <button
                          className="btn-approve"
                          onClick={() => handleApprove(st.user_id)}
                        >
                          Approve
                        </button>
                      )}
                      {st.status !== "REJECTED" && (
                        <button
                          className="btn-reject"
                          onClick={() => handleReject(st.user_id)}
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default StudentApprovals;
