import { useEffect, useState } from "react";
import "./Gallery.css";

const API = "http://localhost:5000";

// Fallback for broken image
const handleImgError = (e) => {
  e.target.onerror = null;
  e.target.style.background = "#1e293b";
  e.target.alt = "Image unavailable";
  e.target.src =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='80' viewBox='0 0 100 80'%3E%3Crect width='100' height='80' fill='%231e293b'/%3E%3Ctext x='50' y='44' text-anchor='middle' fill='%2364748b' font-size='11' font-family='sans-serif'%3EImage unavailable%3C/text%3E%3C/svg%3E";
};

function Gallery({ onBack }) {
  const [photos, setPhotos] = useState([]);
  const [events, setEvents] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  const [eventId, setEventId] = useState("");
  const [caption, setCaption] = useState("");
  const [photo, setPhoto] = useState(null);

  const [editingId, setEditingId] = useState(null);
  const [editCaption, setEditCaption] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // "success" | "error"

  const loadPhotos = async () => {
    try {
      // Admin/Association gallery: fetch all photos (no student filter)
      const response = await fetch(`${API}/api/gallery`);
      const data = await response.json();

      if (data.success) {
        setPhotos(data.photos);
      } else {
        setMessage(data.message || "Unable to load gallery.");
        setMessageType("error");
      }
    } catch (error) {
      console.error(error);
      setMessage("Unable to load gallery.");
      setMessageType("error");
    }
  };

  const loadEvents = async () => {
    try {
      const response = await fetch(`${API}/api/events`);
      const data = await response.json();

      if (data.success) {
        setEvents(data.events);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadPhotos();
    loadEvents();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    setMessage("");
    setMessageType("");

    if (!eventId || !photo) {
      setMessage("Please select an event and photo.");
      setMessageType("error");
      return;
    }

    try {
      const formData = new FormData();

      formData.append("event_id", eventId);
      formData.append("caption", caption);
      formData.append("photo", photo);

      const response = await fetch(`${API}/api/gallery`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setMessage("Photo uploaded successfully.");
        setMessageType("success");

        setEventId("");
        setCaption("");
        setPhoto(null);
        setShowForm(false);

        loadPhotos();
      } else {
        setMessage(data.message);
        setMessageType("error");
      }
    } catch (error) {
      console.error(error);
      setMessage("Unable to connect to server.");
      setMessageType("error");
    }
  };

  const handleEdit = (photo) => {
    setEditingId(photo.photo_id);
    setEditCaption(photo.caption || "");
  };

  const handleUpdate = async (id) => {
    try {
      const response = await fetch(`${API}/api/gallery/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          caption: editCaption,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setMessage("Photo updated successfully.");
        setMessageType("success");
        setEditingId(null);
        loadPhotos();
      } else {
        setMessage(data.message);
        setMessageType("error");
      }
    } catch (error) {
      console.error(error);
      setMessage("Unable to update photo.");
      setMessageType("error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this photo?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/api/gallery/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (data.success) {
        setMessage("Photo deleted successfully.");
        setMessageType("success");
        loadPhotos();
      } else {
        setMessage(data.message);
        setMessageType("error");
      }
    } catch (error) {
      console.error(error);
      setMessage("Unable to delete photo.");
      setMessageType("error");
    }
  };

  return (
    <div className="gallery-page">

      <header className="gallery-header">

        <div>
          <button className="back-button" onClick={onBack}>
            ← Dashboard
          </button>

          <h1>Manage Gallery</h1>

          <p>
            Upload and manage photographs of department association events.
          </p>
        </div>

        <button
          className="add-photo-button"
          onClick={() => setShowForm(!showForm)}
        >
          + Upload Photo
        </button>

      </header>

      {showForm && (
        <form className="gallery-form" onSubmit={handleUpload}>

          <h2>Upload Event Photo</h2>

          <div className="gallery-form-grid">

            <div>
              <label>Select Event</label>

              <select
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
                required
              >
                <option value="">Select event</option>

                {events.map((event) => (
                  <option
                    key={event.event_id}
                    value={event.event_id}
                  >
                    {event.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Photo</label>

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => setPhoto(e.target.files[0])}
                required
              />
            </div>

            <div className="gallery-caption-field">
              <label>Caption</label>

              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Enter photo caption"
              />
            </div>

          </div>

          <div className="gallery-form-buttons">

            <button
              type="submit"
              className="save-photo-button"
            >
              Upload Photo
            </button>

            <button
              type="button"
              className="cancel-photo-button"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>

          </div>

        </form>
      )}

      {message && (
        <div className={`gallery-message ${messageType}`}>
          {message}
        </div>
      )}

      <section className="gallery-list">

        <div className="gallery-list-header">
          <div>
            <h2>Event Gallery</h2>
            <p>{photos.length} photo(s) available</p>
          </div>
        </div>

        {photos.length === 0 ? (
          <div className="empty-gallery">
            📷 No photos have been uploaded yet. Click "+ Upload Photo" to add the first event photo.
          </div>
        ) : (
          <div className="gallery-grid">

            {photos.map((item) => (

              <div className="gallery-card" key={item.photo_id}>

                <div
                  className="gallery-image-container"
                  onClick={() => setSelectedPhoto(item)}
                >
                  <img
                    src={`${API}${item.photo_url}`}
                    alt={item.caption || item.event_title}
                    onError={handleImgError}
                  />
                </div>

                <div className="gallery-card-content">

                  {editingId === item.photo_id ? (
                    <>
                      <input
                        className="edit-caption-input"
                        value={editCaption}
                        onChange={(e) =>
                          setEditCaption(e.target.value)
                        }
                      />

                      <div className="gallery-actions">

                        <button
                          className="save-edit-button"
                          onClick={() =>
                            handleUpdate(item.photo_id)
                          }
                        >
                          Save
                        </button>

                        <button
                          className="cancel-edit-button"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </button>

                      </div>
                    </>
                  ) : (
                    <>
                      <h3>{item.event_title}</h3>

                      <p className="gallery-caption">
                        {item.caption || "Event photograph"}
                      </p>

                      <div className="gallery-actions">

                        <button
                          className="view-photo-button"
                          onClick={() => setSelectedPhoto(item)}
                        >
                          View
                        </button>

                        <button
                          className="edit-photo-button"
                          onClick={() => handleEdit(item)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-photo-button"
                          onClick={() =>
                            handleDelete(item.photo_id)
                          }
                        >
                          Delete
                        </button>

                      </div>
                    </>
                  )}

                </div>

              </div>

            ))}

          </div>
        )}

      </section>

      {selectedPhoto && (
        <div
          className="photo-modal"
          onClick={() => setSelectedPhoto(null)}
        >

          <div
            className="photo-modal-content"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="photo-modal-close"
              onClick={() => setSelectedPhoto(null)}
            >
              ×
            </button>

            <img
              src={`${API}${selectedPhoto.photo_url}`}
              alt={selectedPhoto.caption || selectedPhoto.event_title}
              onError={handleImgError}
            />

            <h2>{selectedPhoto.event_title}</h2>

            <p>
              {selectedPhoto.caption || "Event photograph"}
            </p>

          </div>

        </div>
      )}

    </div>
  );
}

export default Gallery;