import { useEffect, useState } from "react";
import "./Members.css";

const API = "http://localhost:5000";

function Members({ onBack }) {
  const emptyForm = {
    name: "",
    roll_number: "",
    batch: "",
    position: "",
    photo: null,
  };

  const [members, setMembers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [message, setMessage] = useState("");

  const loadMembers = async () => {
    try {
      const response = await fetch(`${API}/api/members`);
      const data = await response.json();

      if (data.success) {
        setMembers(data.members);
      }
    } catch (error) {
      console.error(error);
      setMessage("Unable to load members.");
    }
  };

  useEffect(() => {
    loadMembers();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    setForm({
      ...form,
      [name]: files ? files[0] : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const formData = new FormData();

      formData.append("name", form.name);
      formData.append("roll_number", form.roll_number);
      formData.append("batch", form.batch);
      formData.append("position", form.position);

      if (form.photo) {
        formData.append("photo", form.photo);
      }

      const url = editingId
        ? `${API}/api/members/${editingId}`
        : `${API}/api/members`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setMessage(
          editingId
            ? "Member updated successfully."
            : "Member added successfully."
        );

        setForm(emptyForm);
        setEditingId(null);
        setShowForm(false);
        loadMembers();
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to server.");
    }
  };

  const handleEdit = (member) => {
    setEditingId(member.member_id);

    setForm({
      name: member.name || "",
      roll_number: member.roll_number || "",
      batch: member.batch || "",
      position: member.position || "",
      photo: null,
    });

    setShowForm(true);
    setSelectedMember(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this member?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/api/members/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (data.success) {
        setMessage("Member deleted successfully.");
        loadMembers();
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      console.error(error);
      setMessage("Unable to delete member.");
    }
  };

  const handleCancel = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="members-page">

      <header className="members-header">

        <div>
          <button className="back-button" onClick={onBack}>
            ← Dashboard
          </button>

          <h1>Manage Members</h1>

          <p>
            Manage association members, batches, positions and profiles.
          </p>
        </div>

        <button
          className="add-member-button"
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            setForm(emptyForm);
          }}
        >
          + Add Member
        </button>

      </header>

      {showForm && (
        <form className="member-form" onSubmit={handleSubmit}>

          <h2>
            {editingId ? "Update Member" : "Add Member"}
          </h2>

          <div className="member-form-grid">

            <div>
              <label>Member Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter member name"
                required
              />
            </div>

            <div>
              <label>Roll Number</label>
              <input
                name="roll_number"
                value={form.roll_number}
                onChange={handleChange}
                placeholder="Enter roll number"
                required
              />
            </div>

            <div>
              <label>Batch</label>
              <input
                name="batch"
                value={form.batch}
                onChange={handleChange}
                placeholder="Example: 2025-2027"
                required
              />
            </div>

            <div>
              <label>Position</label>
              <select
                name="position"
                value={form.position}
                onChange={handleChange}
                required
              >
                <option value="">Select position</option>
                <option value="President">President</option>
                <option value="Vice President">Vice President</option>
                <option value="Secretary">Secretary</option>
                <option value="Joint Secretary">Joint Secretary</option>
                <option value="Treasurer">Treasurer</option>
                <option value="Member">Member</option>
              </select>
            </div>

            <div className="photo-field">
              <label>Member Photo</label>
              <input
                type="file"
                name="photo"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleChange}
              />
            </div>

          </div>

          <div className="member-form-buttons">

            <button type="submit" className="save-member-button">
              {editingId ? "Update Member" : "Save Member"}
            </button>

            <button
              type="button"
              className="cancel-member-button"
              onClick={handleCancel}
            >
              Cancel
            </button>

          </div>

        </form>
      )}

      {message && (
        <div className="member-message">
          {message}
        </div>
      )}

      <section className="members-list">

        <div className="members-list-header">
          <div>
            <h2>Member Details</h2>
            <p>{members.length} member(s) registered</p>
          </div>
        </div>

        {members.length === 0 ? (
          <div className="empty-members">
            No members available.
          </div>
        ) : (
          <div className="member-table-container">

            <table>

              <thead>
                <tr>
                  <th>Photo</th>
                  <th>Name</th>
                  <th>Roll Number</th>
                  <th>Batch</th>
                  <th>Position</th>
                  <th>Year</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {members.map((member) => (

                  <tr key={member.member_id}>

                    <td>
                      {member.photo_url ? (
                        <img
                          className="member-photo"
                          src={`${API}${member.photo_url}`}
                          alt={member.name}
                        />
                      ) : (
                        <div className="member-photo-placeholder">
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </td>

                    <td className="member-name">
                      {member.name}
                    </td>

                    <td>{member.roll_number}</td>

                    <td>{member.batch}</td>

                    <td>
                      <span className="position-badge">
                        {member.position}
                      </span>
                    </td>

                    <td>{member.academic_year}</td>

                    <td className="member-actions">

                      <button
                        className="view-member-button"
                        onClick={() => setSelectedMember(member)}
                      >
                        View
                      </button>

                      <button
                        className="edit-member-button"
                        onClick={() => handleEdit(member)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-member-button"
                        onClick={() =>
                          handleDelete(member.member_id)
                        }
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

      {selectedMember && (

        <div className="member-modal">

          <div className="member-modal-content">

            <button
              className="member-modal-close"
              onClick={() => setSelectedMember(null)}
            >
              ×
            </button>

            <div className="member-profile">

              {selectedMember.photo_url ? (
                <img
                  src={`${API}${selectedMember.photo_url}`}
                  alt={selectedMember.name}
                  className="member-large-photo"
                />
              ) : (
                <div className="member-large-placeholder">
                  {selectedMember.name.charAt(0).toUpperCase()}
                </div>
              )}

              <h2>{selectedMember.name}</h2>

              <span className="modal-position">
                {selectedMember.position}
              </span>

            </div>

            <div className="member-details">

              <p>
                <strong>Roll Number</strong>
                <span>{selectedMember.roll_number}</span>
              </p>

              <p>
                <strong>Batch</strong>
                <span>{selectedMember.batch}</span>
              </p>

              <p>
                <strong>Academic Year</strong>
                <span>{selectedMember.academic_year}</span>
              </p>

              <p>
                <strong>Position</strong>
                <span>{selectedMember.position}</span>
              </p>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default Members;