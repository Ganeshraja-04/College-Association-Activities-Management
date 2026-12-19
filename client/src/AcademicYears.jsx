import "./AcademicYears.css";

function AcademicYears({ onBack }) {
  return (
    <div className="academic-page">

      <div className="page-header" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {onBack && (
          <button className="primary-btn" style={{ background: '#64748b' }} onClick={onBack}>
            ← Back to Dashboard
          </button>
        )}
        <div>
          <h1>Academic Years</h1>
          <p>Manage academic years for the department association.</p>
        </div>

        <button className="primary-btn">
          + Add Academic Year
        </button>
      </div>

      <div className="year-card">

        <div className="table-header">
          <div>
            <h2>Academic Year List</h2>
            <p>Currently available academic years</p>
          </div>
        </div>

        <div className="year-table-wrapper">
          <table className="year-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Academic Year</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>01</td>
                <td><strong>2026-2027</strong></td>
                <td>01 Jun 2026</td>
                <td>31 May 2027</td>
                <td>
                  <span className="status-active">Active</span>
                </td>
                <td>
                  <button className="action-btn">Edit</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}

export default AcademicYears;