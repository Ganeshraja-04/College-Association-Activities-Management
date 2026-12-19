import "./AdminDashboard.css";

function AdminDashboard({ user, onLogout, onNavigate }) {
  return (
    <div className="admin-layout">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="sidebar-brand">
          <div className="brand-mark">DA</div>

          <div>
            <h2>Department</h2>
            <span>Association Portal</span>
          </div>
        </div>

        <nav className="sidebar-nav">

          <p className="nav-title">MAIN</p>

          <button className="nav-item active">
            <span>⌂</span>
            Dashboard
          </button>

          <p className="nav-title">USER MANAGEMENT</p>

          <button
            className="nav-item"
            onClick={() => onNavigate("student-approvals")}
          >
            <span>🎓</span>
            Student Approvals
          </button>

          <button
            className="nav-item"
            onClick={() => onNavigate("association-accounts")}
          >
            <span>👔</span>
            Association Accounts
          </button>

          <p className="nav-title">MANAGEMENT</p>

          <button
            className="nav-item"
            onClick={() => onNavigate("academic-years")}
          >
            <span>▣</span>
            Academic Years
          </button>

          <button
            className="nav-item"
            onClick={() => onNavigate("members")}
          >
            <span>♙</span>
            Members
          </button>

          <button
            className="nav-item"
            onClick={() => onNavigate("events")}
          >
            <span>◫</span>
            Events
          </button>

          <button
            className="nav-item"
            onClick={() => onNavigate("announcements")}
          >
            <span>▤</span>
            Announcements
          </button>

          <button
            className="nav-item"
            onClick={() => onNavigate("gallery")}
          >
            <span>▧</span>
            Gallery
          </button>

          <button
            className="nav-item"
            onClick={() => onNavigate("finance")}
          >
            <span>₹</span>
            Finance
          </button>

        </nav>

        <div className="sidebar-bottom">
          <button className="logout-sidebar" onClick={onLogout}>
            <span>↪</span>
            Logout
          </button>
        </div>

      </aside>

      {/* Main Area */}
      <div className="admin-main">

        {/* Top Header */}
        <header className="top-header">

          <div>
            <h1>Dashboard</h1>
            <p>Department Association Activity Management</p>
          </div>

          <div className="admin-profile">
            <div className="profile-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>

            <div className="profile-details">
              <strong>{user.name}</strong>
              <span>Administrator</span>
            </div>
          </div>

        </header>

        {/* Dashboard Content */}
        <main className="dashboard-main">

          <section className="welcome-area">
            <div>
              <h2>Welcome back, {user.name.split(" ")[0]}!</h2>
              <p>
                Here's an overview of your department association activities.
              </p>
            </div>
          </section>

          {/* Statistics */}
          <section className="stats-grid">

            <div className="stat-card">
              <div className="stat-icon">Y</div>
              <div>
                <span>Academic Years</span>
                <strong>01</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">M</div>
              <div>
                <span>Total Members</span>
                <strong>00</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">E</div>
              <div>
                <span>Total Events</span>
                <strong>00</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">A</div>
              <div>
                <span>Announcements</span>
                <strong>00</strong>
              </div>
            </div>

          </section>

          {/* Modules */}
          <section className="module-section">

            <div className="section-heading">
              <div>
                <h2>Management Modules</h2>
                <p>Manage your association activities and user accounts from one place.</p>
              </div>
            </div>

            <div className="module-grid">

              <div className="module-card">
                <div className="module-number">01</div>
                <h3>Student Approvals</h3>
                <p>
                  Review and approve or reject student self-registration requests.
                </p>
                <button onClick={() => onNavigate("student-approvals")}>
                  Open Module →
                </button>
              </div>

              <div className="module-card">
                <div className="module-number">02</div>
                <h3>Association Accounts</h3>
                <p>
                  Create and manage official accounts for Association Members.
                </p>
                <button onClick={() => onNavigate("association-accounts")}>
                  Open Module →
                </button>
              </div>

              <div className="module-card">
                <div className="module-number">03</div>
                <h3>Academic Years</h3>
                <p>
                  Create and manage academic years for association activities.
                </p>
                <button onClick={() => onNavigate("academic-years")}>
                  Open Module →
                </button>
              </div>

              <div className="module-card">
                <div className="module-number">04</div>
                <h3>Members</h3>
                <p>
                  Manage association members, batches and positions.
                </p>
                <button onClick={() => onNavigate("members")}>
                  Open Module →
                </button>
              </div>

              <div className="module-card">
                <div className="module-number">05</div>
                <h3>Events</h3>
                <p>
                  Organize events, guests, topics, venues and schedules.
                </p>
                <button onClick={() => onNavigate("events")}>
                  Open Module →
                </button>
              </div>

              <div className="module-card">
                <div className="module-number">06</div>
                <h3>Announcements</h3>
                <p>
                  Publish important association announcements and updates.
                </p>
                <button onClick={() => onNavigate("announcements")}>
                  Open Module →
                </button>
              </div>

              <div className="module-card">
                <div className="module-number">07</div>
                <h3>Gallery</h3>
                <p>
                  Manage event photographs and association memories.
                </p>
                <button onClick={() => onNavigate("gallery")}>
                  Open Module →
                </button>
              </div>

              <div className="module-card">
                <div className="module-number">08</div>
                <h3>Finance</h3>
                <p>
                  View event budgets and update budget allocations.
                </p>
                <button onClick={() => onNavigate("finance")}>
                  Open Module →
                </button>
              </div>

            </div>

          </section>

        </main>

      </div>
    </div>
  );
}

export default AdminDashboard;