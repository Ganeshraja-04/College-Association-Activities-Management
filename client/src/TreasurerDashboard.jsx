import "./TreasurerDashboard.css";

function TreasurerDashboard({ user, onFinance, onLogout }) {
  return (
    <div className="treasurer-dashboard">

      <aside className="treasurer-sidebar">
        <div className="treasurer-logo">
          <h2>Department</h2>
          <span>Association Portal</span>
        </div>

        <nav>
          <button className="treasurer-nav active">
            <span>⌂</span>
            Dashboard
          </button>

          <button
            className="treasurer-nav"
            onClick={onFinance}
          >
            <span>₹</span>
            Finance
          </button>
        </nav>

        <button
          className="treasurer-logout"
          onClick={onLogout}
        >
          Logout
        </button>
      </aside>

      <main className="treasurer-main">

        <header className="treasurer-header">
          <div>
            <h1>Treasurer Dashboard</h1>
            <p>Manage department association financial records</p>
          </div>

          <div className="treasurer-user">
            <strong>{user?.name || "Treasurer"}</strong>
            <span>Treasurer</span>
          </div>
        </header>

        <section className="treasurer-welcome">
          <h2>Welcome, {user?.name || "Treasurer"}</h2>
          <p>
            You have access to the Finance Management module.
          </p>
        </section>

        <section className="treasurer-cards">

          <div className="treasurer-card">
            <div className="card-icon">₹</div>

            <div>
              <h3>Finance Management</h3>
              <p>
                Add budget, expenditure and contribution
                details for department events.
              </p>
            </div>

            <button onClick={onFinance}>
              Open Finance →
            </button>
          </div>

        </section>

      </main>
    </div>
  );
}

export default TreasurerDashboard;
