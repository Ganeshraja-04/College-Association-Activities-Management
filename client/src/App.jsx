import { useState } from "react";
import AdminDashboard from "./AdminDashboard";
import "./App.css";
import Events from "./Events";
import Members from "./Members";
import Gallery from "./Gallery";
import Announcements from "./Announcements";
import Finance from "./Finance";
import AcademicYears from "./AcademicYears";
import StudentApprovals from "./StudentApprovals";
import AssociationAccounts from "./AssociationAccounts";
import TreasurerDashboard from "./TreasurerDashboard";
import StudentDashboard from "./StudentDashboard";
import AssociationDashboard from "./AssociationDashboard";

function App() {
  const [user, setUser] = useState(null);

  // Authentication State
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Student Self-Registration State
  const [regForm, setRegForm] = useState({
    name: "",
    roll_number: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [regMessage, setRegMessage] = useState("");
  const [regError, setRegError] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState("dashboard");

  const handleLogin = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setUser(data.user);
        setCurrentPage("dashboard");
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterStudent = async (e) => {
    e.preventDefault();
    setRegMessage("");
    setRegError("");

    if (regForm.password !== regForm.confirmPassword) {
      setRegError("Passwords do not match.");
      return;
    }

    setRegLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(regForm),
      });

      const data = await response.json();

      if (data.success) {
        setRegMessage("Registration successful. Your account is pending admin approval.");
        setRegForm({
          name: "",
          roll_number: "",
          email: "",
          username: "",
          password: "",
          confirmPassword: "",
        });
      } else {
        setRegError(data.message || "Registration failed.");
      }
    } catch (error) {
      console.error("Student registration error:", error);
      setRegError("Unable to connect to server.");
    } finally {
      setRegLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setUsername("");
    setPassword("");
    setMessage("");
    setRegMessage("");
    setRegError("");
    setCurrentPage("dashboard");
  };

  const setQuickLogin = (usr, pwd) => {
    setIsRegistering(false);
    setUsername(usr);
    setPassword(pwd);
  };

  // STUDENT DASHBOARD
  if (user && user.role === "STUDENT") {
    return (
      <StudentDashboard
        user={user}
        onLogout={handleLogout}
      />
    );
  }

  // ASSOCIATION MEMBER DASHBOARD
  if (user && user.role === "ASSOCIATION_MEMBER") {
    if (currentPage === "finance") {
      return (
        <Finance
          user={user}
          onBack={() => setCurrentPage("dashboard")}
        />
      );
    }

    return (
      <AssociationDashboard
        user={user}
        onLogout={handleLogout}
        onNavigate={setCurrentPage}
      />
    );
  }

  // TREASURER DASHBOARD
  if (user && user.role === "TREASURER") {
    if (currentPage === "finance") {
      return (
        <Finance
          user={user}
          onBack={() => setCurrentPage("dashboard")}
        />
      );
    }

    return (
      <TreasurerDashboard
        user={user}
        onFinance={() => setCurrentPage("finance")}
        onLogout={handleLogout}
      />
    );
  }

  /* ADMIN DASHBOARD */
  if (user && user.role === "ADMIN") {
    if (currentPage === "events") {
      return (
        <Events
          user={user}
          onBack={() => setCurrentPage("dashboard")}
        />
      );
    }

    if (currentPage === "members") {
      return (
        <Members
          user={user}
          onBack={() => setCurrentPage("dashboard")}
        />
      );
    }

    if (currentPage === "gallery") {
      return (
        <Gallery
          user={user}
          onBack={() => setCurrentPage("dashboard")}
        />
      );
    }

    if (currentPage === "announcements") {
      return (
        <Announcements
          user={user}
          onBack={() => setCurrentPage("dashboard")}
        />
      );
    }

    if (currentPage === "finance") {
      return (
        <Finance
          user={user}
          onBack={() => setCurrentPage("dashboard")}
        />
      );
    }

    if (currentPage === "academic-years") {
      return (
        <AcademicYears
          user={user}
          onBack={() => setCurrentPage("dashboard")}
        />
      );
    }

    if (currentPage === "student-approvals") {
      return (
        <StudentApprovals
          user={user}
          onBack={() => setCurrentPage("dashboard")}
        />
      );
    }

    if (currentPage === "association-accounts") {
      return (
        <AssociationAccounts
          user={user}
          onBack={() => setCurrentPage("dashboard")}
        />
      );
    }

    return (
      <AdminDashboard
        user={user}
        onLogout={handleLogout}
        onNavigate={setCurrentPage}
      />
    );
  }

  /* AUTHENTICATION PAGES (LOGIN / REGISTRATION) */
  return (
    <div className="login-page">
      <div className="login-container">

        <div className="login-header">
          <h1>Department Association</h1>
          <h2>Activity Management Portal</h2>
          <p>{isRegistering ? "Student Account Self-Registration" : "Sign in to continue"}</p>
        </div>

        {/* Tab Toggle between Login and Registration */}
        <div style={{ display: "flex", gap: "10px", marginBottom: "1.5rem", borderBottom: "1px solid #e2e8f0", paddingBottom: "10px" }}>
          <button
            type="button"
            onClick={() => { setIsRegistering(false); setMessage(""); }}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "6px",
              border: "none",
              background: !isRegistering ? "#2563eb" : "#f1f5f9",
              color: !isRegistering ? "#ffffff" : "#475569",
              fontWeight: "600",
              cursor: "pointer"
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setIsRegistering(true); setRegMessage(""); setRegError(""); }}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "6px",
              border: "none",
              background: isRegistering ? "#2563eb" : "#f1f5f9",
              color: isRegistering ? "#ffffff" : "#475569",
              fontWeight: "600",
              cursor: "pointer"
            }}
          >
            Student Self-Registration
          </button>
        </div>

        {!isRegistering ? (
          /* LOGIN FORM */
          <form onSubmit={handleLogin} className="login-form">

            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </button>

          </form>
        ) : (
          /* STUDENT SELF-REGISTRATION FORM */
          <form onSubmit={handleRegisterStudent} className="login-form">

            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={regForm.name}
                onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Roll Number *</label>
              <input
                type="text"
                placeholder="Enter roll number (e.g. 21CS042)"
                value={regForm.roll_number}
                onChange={(e) => setRegForm({ ...regForm, roll_number: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address *</label>
              <input
                type="email"
                placeholder="Enter email address"
                value={regForm.email}
                onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Username *</label>
              <input
                type="text"
                placeholder="Choose a username"
                value={regForm.username}
                onChange={(e) => setRegForm({ ...regForm, username: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Password *</label>
              <input
                type="password"
                placeholder="Create password"
                value={regForm.password}
                onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Confirm Password *</label>
              <input
                type="password"
                placeholder="Re-enter password"
                value={regForm.confirmPassword}
                onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                required
              />
            </div>

            <button type="submit" disabled={regLoading}>
              {regLoading ? "Registering..." : "Register Account"}
            </button>

          </form>
        )}

        {/* Quick Demo Login Credentials Selector */}
        {!isRegistering && (
          <div style={{ marginTop: "1.2rem", paddingTop: "1rem", borderTop: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: "12px", color: "#64748b", marginBottom: "8px", fontWeight: "600", textAlign: "center" }}>
              QUICK DEMO ACCOUNTS (CLICK TO AUTO-FILL)
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
              <button
                type="button"
                onClick={() => setQuickLogin("admin", "admin123")}
                style={{ padding: "6px 8px", fontSize: "11px", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "6px", cursor: "pointer" }}
              >
                👑 Admin (admin / admin123)
              </button>

              <button
                type="button"
                onClick={() => setQuickLogin("member", "member123")}
                style={{ padding: "6px 8px", fontSize: "11px", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "6px", cursor: "pointer" }}
              >
                📝 Committee Member (member / member123)
              </button>

              <button
                type="button"
                onClick={() => setQuickLogin("student", "student123")}
                style={{ padding: "6px 8px", fontSize: "11px", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "6px", cursor: "pointer" }}
              >
                🎓 Student (student / student123)
              </button>

              <button
                type="button"
                onClick={() => setQuickLogin("treasurer", "treasurer123")}
                style={{ padding: "6px 8px", fontSize: "11px", background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "6px", cursor: "pointer" }}
              >
                ₹ Treasurer (treasurer / treasurer123)
              </button>
            </div>
          </div>
        )}

        {/* Messages */}
        {message && (
          <div className="login-message" style={{ color: '#dc2626', background: '#fef2f2', border: '1px solid #fecaca', padding: '10px 14px', borderRadius: '6px', marginTop: '1rem', fontWeight: '500' }}>
            {message}
          </div>
        )}

        {regMessage && (
          <div className="login-message" style={{ color: '#166534', background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '10px 14px', borderRadius: '6px', marginTop: '1rem', fontWeight: '500' }}>
            {regMessage}
          </div>
        )}

        {regError && (
          <div className="login-message" style={{ color: '#dc2626', background: '#fef2f2', border: '1px solid #fecaca', padding: '10px 14px', borderRadius: '6px', marginTop: '1rem', fontWeight: '500' }}>
            {regError}
          </div>
        )}

        <div className="login-footer">
          Department of Computer Science and Engineering
        </div>

      </div>
    </div>
  );
}

export default App;