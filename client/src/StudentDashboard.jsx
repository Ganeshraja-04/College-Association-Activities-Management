import { useEffect, useState } from "react";
import "./StudentDashboard.css";

const API = "http://localhost:5000";

// Graceful fallback for broken/missing images
const handleImgError = (e) => {
  e.target.onerror = null;
  e.target.src =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='90' viewBox='0 0 120 90'%3E%3Crect width='120' height='90' fill='%231e293b'/%3E%3Ctext x='60' y='50' text-anchor='middle' fill='%2364748b' font-size='11' font-family='sans-serif'%3EImage unavailable%3C/text%3E%3C/svg%3E";
};

function StudentDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("events");
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [members, setMembers] = useState([]);
  const [finance, setFinance] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  // Student Event Filter State
  const [viewMode, setViewMode] = useState("COMPLETE"); // COMPLETE | MONTHLY | YEARLY
  const [timeView, setTimeView] = useState("UPCOMING"); // UPCOMING | PAST
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("ALL");
  const [selectedMonth, setSelectedMonth] = useState("ALL");
  const [selectedCalendarYear, setSelectedCalendarYear] = useState("ALL");
  const [selectedCategory, setSelectedCategory] = useState("ALL"); // ALL | MAJOR | MINOR
  const [selectedType, setSelectedType] = useState("ALL");

  // Expenditure modal state
  const [showExpenditure, setShowExpenditure] = useState(false);
  const [expenditureData, setExpenditureData] = useState(null);
  const [expenditureLoading, setExpenditureLoading] = useState(false);
  const [expenditureError, setExpenditureError] = useState("");

  // Event photos for selected event (inside event detail modal)
  const [eventPhotos, setEventPhotos] = useState([]);

  // Gallery-specific filter state
  const [galleryAcademicYear, setGalleryAcademicYear] = useState("ALL");
  const [galleryCalendarYear, setGalleryCalendarYear] = useState("ALL");
  const [galleryMonth, setGalleryMonth] = useState("ALL");
  // Tracks which event card the student clicked to open the event gallery view
  const [selectedGalleryEvent, setSelectedGalleryEvent] = useState(null);

  useEffect(() => {
    fetchAcademicYears();
    fetchApprovedEvents();
    fetchAnnouncements();
    fetchGallery();
    fetchMembers();
    fetchFinance();
  }, []);

  const fetchAcademicYears = async () => {
    try {
      const res = await fetch(`${API}/api/academic-years`);
      const data = await res.json();
      if (data.success) {
        const currentYrStr = data.currentAcademicYear;
        const today = new Date();
        // Exclude future academic years so only current & past years appear
        const filteredYears = data.years.filter((yr) => {
          if (!yr.start_date) return true;
          const yearStartDate = new Date(yr.start_date);
          return yearStartDate <= today || yr.academic_year === currentYrStr;
        });
        setAcademicYears(filteredYears);
        if (currentYrStr) {
          setSelectedYear(currentYrStr);
        } else if (filteredYears.length > 0) {
          setSelectedYear(filteredYears[0].academic_year);
        }
      }
    } catch (err) {
      console.error("Fetch academic years error:", err);
    }
  };

  const fetchApprovedEvents = async () => {
    try {
      const res = await fetch(`${API}/api/events?for_role=STUDENT`);
      const data = await res.json();
      if (data.success) {
        // Deduplicate by event_id (safety net for any DB-level duplicate records)
        const seen = new Map();
        const unique = [];
        for (const evt of data.events) {
          if (!seen.has(evt.event_id)) {
            seen.set(evt.event_id, true);
            unique.push(evt);
          }
        }
        setEvents(unique);
      }
    } catch (err) {
      console.error("Fetch events error:", err);
    }
  };

  const fetchAnnouncements = async () => {
    try {
      const res = await fetch(`${API}/api/announcements`);
      const data = await res.json();
      if (data.success) {
        setAnnouncements(data.announcements);
      }
    } catch (err) {
      console.error("Fetch announcements error:", err);
    }
  };

  const fetchGallery = async () => {
    try {
      const res = await fetch(`${API}/api/gallery?for_role=STUDENT`);
      const data = await res.json();
      if (data.success) {
        setGallery(data.photos);
      }
    } catch (err) {
      console.error("Fetch gallery error:", err);
    }
  };

  const fetchMembers = async () => {
    try {
      // Fetch committee members from users table (Admin-created ASSOCIATION_MEMBER accounts)
      const res = await fetch(`${API}/api/admin/association-members/public`);
      const data = await res.json();
      if (data.success) {
        setMembers(data.members);
      }
    } catch (err) {
      console.error("Fetch members error:", err);
    }
  };

  const fetchFinance = async () => {
    try {
      const res = await fetch(`${API}/api/finance`);
      const data = await res.json();
      if (data.success) {
        setFinance(data.finance);
      }
    } catch (err) {
      console.error("Fetch finance error:", err);
    }
  };

  // Fetch finance for a specific event (read-only, student-safe endpoint)
  const fetchEventExpenditure = async (eventId) => {
    setExpenditureLoading(true);
    setExpenditureError("");
    setExpenditureData(null);
    try {
      const res = await fetch(`${API}/api/finance/event/${eventId}`);
      const data = await res.json();
      if (data.success) {
        setExpenditureData(data.finance); // may be null if no record
        if (!data.finance) {
          setExpenditureError(
            data.message ||
              "No expenditure details are available for this event yet."
          );
        }
      } else {
        setExpenditureError(
          data.message || "Failed to load expenditure details."
        );
      }
    } catch (err) {
      console.error("Fetch event expenditure error:", err);
      setExpenditureError("Unable to load expenditure. Please try again.");
    } finally {
      setExpenditureLoading(false);
    }
  };

  // Open event detail modal and load its photos from gallery
  const handleOpenEventDetail = (evt) => {
    setSelectedEvent(evt);
    setShowExpenditure(false);
    setExpenditureData(null);
    setExpenditureError("");
    // Filter gallery photos for this event
    const photos = gallery.filter((p) => p.event_id === evt.event_id);
    setEventPhotos(photos);
  };

  const handleCloseEventDetail = () => {
    setSelectedEvent(null);
    setShowExpenditure(false);
    setExpenditureData(null);
    setExpenditureError("");
    setEventPhotos([]);
  };

  const handleViewExpenditure = () => {
    if (!selectedEvent) return;
    setShowExpenditure(true);
    fetchEventExpenditure(selectedEvent.event_id);
  };

  const handleResetFilters = () => {
    setViewMode("COMPLETE");
    setSelectedAcademicYear("ALL");
    setSelectedMonth("ALL");
    setSelectedCalendarYear("ALL");
    setSelectedCategory("ALL");
    setSelectedType("ALL");
  };

  // -----------------------------------------------------------------------
  // Student Filtered Approved Events Logic
  // -----------------------------------------------------------------------
  const now = new Date();

  const filteredEvents = events.filter((evt) => {
    // 1. Strictly APPROVED events only
    if (evt.status !== "APPROVED") return false;

    // 2. Past / Upcoming time classification
    if (evt.event_date) {
      const evtDate = new Date(evt.event_date);
      if (timeView === "PAST" && evtDate >= now) return false;
      if (timeView === "UPCOMING" && evtDate < now) return false;
    }

    // 3. Academic Year filter
    if (
      selectedAcademicYear !== "ALL" &&
      evt.academic_year !== selectedAcademicYear
    ) {
      return false;
    }

    // 4. View Mode Specific checks
    if (viewMode === "MONTHLY") {
      if (evt.event_date) {
        const d = new Date(evt.event_date);
        if (
          selectedMonth !== "ALL" &&
          d.getMonth() + 1 !== parseInt(selectedMonth, 10)
        ) {
          return false;
        }
        if (
          selectedCalendarYear !== "ALL" &&
          d.getFullYear() !== parseInt(selectedCalendarYear, 10)
        ) {
          return false;
        }
      }
    } else if (viewMode === "YEARLY") {
      if (selectedCalendarYear !== "ALL" && evt.event_date) {
        const d = new Date(evt.event_date);
        if (d.getFullYear() !== parseInt(selectedCalendarYear, 10)) {
          return false;
        }
      }
    } else {
      // COMPLETE Mode: apply month or calendar year if manually set
      if (selectedMonth !== "ALL" && evt.event_date) {
        const d = new Date(evt.event_date);
        if (d.getMonth() + 1 !== parseInt(selectedMonth, 10)) return false;
      }
      if (selectedCalendarYear !== "ALL" && evt.event_date) {
        const d = new Date(evt.event_date);
        if (d.getFullYear() !== parseInt(selectedCalendarYear, 10))
          return false;
      }
    }

    // 5. Category filter
    if (selectedCategory !== "ALL") {
      const cat = evt.event_category || "MAJOR";
      if (cat !== selectedCategory) return false;
    }

    // 6. Type filter
    if (selectedType !== "ALL") {
      if (evt.event_type !== selectedType) return false;
    }

    return true;
  });

  // Helper filter by top bar Academic Year for non-event tabs
  const filterByYear = (items) => {
    if (!selectedYear) return items;
    return items.filter((item) => item.academic_year === selectedYear);
  };

  const filteredAnnouncements = filterByYear(announcements);
  // Committee members come from users table (no academic_year field) — show all
  const filteredMembers = members;
  const filteredFinance = filterByYear(finance);

  // -----------------------------------------------------------------------
  // Gallery Grouping & Filtering Logic
  // -----------------------------------------------------------------------

  // Step 1: Group all gallery photos by event_id
  const galleryEventMap = {};
  gallery.forEach((photo) => {
    const key = photo.event_id;
    if (!galleryEventMap[key]) {
      galleryEventMap[key] = {
        event_id: photo.event_id,
        event_title: photo.event_title,
        event_date: photo.event_date,
        academic_year: photo.academic_year,
        cover_photo: photo,   // first photo is the cover
        photos: [],
      };
    }
    galleryEventMap[key].photos.push(photo);
  });
  // Convert to array, sorted newest event first
  const galleryEvents = Object.values(galleryEventMap).sort(
    (a, b) => new Date(b.event_date) - new Date(a.event_date)
  );

  // Step 2: Derive unique calendar years from gallery events (no hardcoding)
  const galleryCalendarYears = [
    ...new Set(
      galleryEvents
        .filter((ge) => ge.event_date)
        .map((ge) => new Date(ge.event_date).getFullYear())
    ),
  ].sort((a, b) => b - a);

  // Step 3: Apply gallery filters
  const filteredGalleryEvents = galleryEvents.filter((ge) => {
    // Academic year filter
    if (galleryAcademicYear !== "ALL" && ge.academic_year !== galleryAcademicYear)
      return false;
    // Calendar year filter
    if (galleryCalendarYear !== "ALL" && ge.event_date) {
      if (new Date(ge.event_date).getFullYear() !== parseInt(galleryCalendarYear, 10))
        return false;
    }
    // Month filter
    if (galleryMonth !== "ALL" && ge.event_date) {
      if (new Date(ge.event_date).getMonth() + 1 !== parseInt(galleryMonth, 10))
        return false;
    }
    return true;
  });

  const MONTHS = [
    { value: "1",  label: "January" },
    { value: "2",  label: "February" },
    { value: "3",  label: "March" },
    { value: "4",  label: "April" },
    { value: "5",  label: "May" },
    { value: "6",  label: "June" },
    { value: "7",  label: "July" },
    { value: "8",  label: "August" },
    { value: "9",  label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" },
  ];

  const clearGalleryFilters = () => {
    setGalleryAcademicYear("ALL");
    setGalleryCalendarYear("ALL");
    setGalleryMonth("ALL");
  };

  const hasGalleryFilters =
    galleryAcademicYear !== "ALL" ||
    galleryCalendarYear !== "ALL" ||
    galleryMonth !== "ALL";

  const formatEventDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // -----------------------------------------------------------------------
  // Helpers
  // -----------------------------------------------------------------------
  const formatCurrency = (val) =>
    `₹${Number(val || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const isPastEvent = (evt) =>
    evt.event_date && new Date(evt.event_date) < now;

  return (
    <div className="student-layout">

      {/* Top Header */}
      <header className="student-header">
        <div className="student-brand">
          <div className="brand-badge">DA</div>
          <div className="brand-text">
            <h1>Department Association</h1>
            <span>Student Activities Portal</span>
          </div>
        </div>

        <div className="student-user-bar">
          {/* Academic Year Selector Filter */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <span style={{ fontSize: "0.85rem", color: "#94a3b8" }}>Year:</span>
            <select
              className="year-filter-select"
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(e.target.value);
                setSelectedAcademicYear(e.target.value);
              }}
            >
              {academicYears.map((yr) => (
                <option key={yr.year_id} value={yr.academic_year}>
                  {yr.academic_year} {yr.is_current ? "(Current)" : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="user-badge">
            <div className="user-avatar">
              {user?.name ? user.name.charAt(0).toUpperCase() : "S"}
            </div>
            <div className="user-info">
              <strong>{user?.name || "Student"}</strong>
              <span>Student</span>
            </div>
          </div>

          <button className="logout-btn" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>


      {/* Navigation Tabs */}
      <nav className="student-nav">
        <button
          className={`nav-tab ${activeTab === "events" ? "active" : ""}`}
          onClick={() => setActiveTab("events")}
        >
          <span>📅</span> Events ({filteredEvents.length})
        </button>

        <button
          className={`nav-tab ${activeTab === "announcements" ? "active" : ""}`}
          onClick={() => setActiveTab("announcements")}
        >
          <span>📢</span> Announcements ({filteredAnnouncements.length})
        </button>

        <button
          className={`nav-tab ${activeTab === "gallery" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("gallery");
            setSelectedGalleryEvent(null);
          }}
        >
          <span>🖼️</span> Event Gallery ({filteredGalleryEvents.length})
        </button>

        <button
          className={`nav-tab ${activeTab === "members" ? "active" : ""}`}
          onClick={() => setActiveTab("members")}
        >
          <span>👥</span> Association Members ({filteredMembers.length})
        </button>

        <button
          className={`nav-tab ${activeTab === "finance" ? "active" : ""}`}
          onClick={() => setActiveTab("finance")}
        >
          <span>💰</span> Finance & Budget ({filteredFinance.length})
        </button>
      </nav>


      {/* Content Body */}
      <main className="student-content">

        {/* EVENTS TAB */}
        {activeTab === "events" && (
          <div>
            <div className="section-header">
              <h2>Department Events &amp; Activities</h2>
              <p>Browse past and upcoming workshops, conferences, seminars, and activities approved by the department.</p>
            </div>

            {/* EVENT FILTERING & VIEW SYSTEM */}
            <div className="event-filter-card">

              {/* Row 1: Past / Upcoming toggle + View Mode + Clear */}
              <div className="filter-row mode-row">
                <div style={{ display: "flex", alignItems: "center", gap: "1.25rem", flexWrap: "wrap" }}>

                  {/* Past / Upcoming Toggle */}
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span className="filter-label">Show:</span>
                    <div className="button-group time-view-group">
                      <button
                        id="btn-upcoming-events"
                        className={`filter-tab-btn time-view-btn ${timeView === "UPCOMING" ? "active upcoming-active" : ""}`}
                        onClick={() => setTimeView("UPCOMING")}
                        title="Show only future approved events"
                      >
                        🔜 Upcoming
                      </button>
                      <button
                        id="btn-past-events"
                        className={`filter-tab-btn time-view-btn ${timeView === "PAST" ? "active past-active" : ""}`}
                        onClick={() => setTimeView("PAST")}
                        title="Show only completed past events"
                      >
                        🕐 Past Events
                      </button>
                    </div>
                  </div>

                  {/* Separator */}
                  <div className="filter-separator" aria-hidden="true" />

                  {/* View Mode (Complete / Monthly / Yearly) */}
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span className="filter-label">View:</span>
                    <div className="button-group">
                      <button
                        className={`filter-tab-btn ${viewMode === "COMPLETE" ? "active" : ""}`}
                        onClick={() => setViewMode("COMPLETE")}
                      >
                        Complete
                      </button>
                      <button
                        className={`filter-tab-btn ${viewMode === "MONTHLY" ? "active" : ""}`}
                        onClick={() => setViewMode("MONTHLY")}
                      >
                        Monthly
                      </button>
                      <button
                        className={`filter-tab-btn ${viewMode === "YEARLY" ? "active" : ""}`}
                        onClick={() => setViewMode("YEARLY")}
                      >
                        Yearly
                      </button>
                    </div>
                  </div>
                </div>

                <button className="clear-filters-btn" onClick={handleResetFilters}>
                  🔄 Clear Filters
                </button>
              </div>

              {/* Row 2: Detail Filters */}
              <div className="filter-grid">
                {/* Academic Year */}
                <div className="filter-control">
                  <label>Academic Year</label>
                  <select
                    value={selectedAcademicYear}
                    onChange={(e) => setSelectedAcademicYear(e.target.value)}
                  >
                    <option value="ALL">All Academic Years</option>
                    {academicYears.map((yr) => (
                      <option key={yr.year_id} value={yr.academic_year}>
                        {yr.academic_year}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Month */}
                <div className="filter-control">
                  <label>Month {viewMode === "MONTHLY" ? "*" : ""}</label>
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                  >
                    <option value="ALL">All Months</option>
                    <option value="1">January</option>
                    <option value="2">February</option>
                    <option value="3">March</option>
                    <option value="4">April</option>
                    <option value="5">May</option>
                    <option value="6">June</option>
                    <option value="7">July</option>
                    <option value="8">August</option>
                    <option value="9">September</option>
                    <option value="10">October</option>
                    <option value="11">November</option>
                    <option value="12">December</option>
                  </select>
                </div>

                {/* Calendar Year */}
                <div className="filter-control">
                  <label>Calendar Year</label>
                  <select
                    value={selectedCalendarYear}
                    onChange={(e) => setSelectedCalendarYear(e.target.value)}
                  >
                    <option value="ALL">All Years</option>
                    <option value="2025">2025</option>
                    <option value="2026">2026</option>
                    <option value="2027">2027</option>
                    <option value="2028">2028</option>
                  </select>
                </div>

                {/* Category Filter */}
                <div className="filter-control">
                  <label>Category</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => {
                      setSelectedCategory(e.target.value);
                      setSelectedType("ALL");
                    }}
                  >
                    <option value="ALL">All Categories</option>
                    <option value="MAJOR">Major</option>
                    <option value="MINOR">Minor</option>
                  </select>
                </div>

                {/* Event Type Filter */}
                <div className="filter-control">
                  <label>Event Type</label>
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                  >
                    <option value="ALL">
                      {selectedCategory === "MAJOR"
                        ? "All Major Events"
                        : selectedCategory === "MINOR"
                        ? "All Minor Events"
                        : "All Event Types"}
                    </option>

                    {(selectedCategory === "MAJOR" || selectedCategory === "ALL") && (
                      <optgroup label="Major Events">
                        <option value="Symposium">Symposium</option>
                        <option value="Conference">Conference</option>
                        <option value="FDP">FDP</option>
                        <option value="Workshop">Workshop</option>
                      </optgroup>
                    )}

                    {(selectedCategory === "MINOR" || selectedCategory === "ALL") && (
                      <optgroup label="Minor Events">
                        <option value="Quiz">Quiz</option>
                        <option value="Paper Presentation">Paper Presentation</option>
                        <option value="Seminar">Seminar</option>
                        <option value="Invited Talk">Invited Talk</option>
                        <option value="Special Lecture">Special Lecture</option>
                      </optgroup>
                    )}
                  </select>
                </div>
              </div>
            </div>

            {/* ------------------------------------------------------------------ */}
            {/* PAST EVENTS VIEW — compact list                                    */}
            {/* ------------------------------------------------------------------ */}
            {timeView === "PAST" && (
              <div>
                {/* Section label */}
                <div className="time-view-label past-label">
                  <span className="time-view-icon">🕐</span>
                  <span>Past Approved Events</span>
                  <span className="time-view-count">{filteredEvents.length} event{filteredEvents.length !== 1 ? "s" : ""}</span>
                </div>

                {filteredEvents.length === 0 ? (
                  <div className="no-records">
                    No past approved events found matching the current filters. Try adjusting or clearing your filters.
                  </div>
                ) : (
                  <div className="past-events-list">
                    {filteredEvents.map((evt) => (
                      <div
                        className="past-event-row"
                        key={evt.event_id}
                        onClick={() => handleOpenEventDetail(evt)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => e.key === "Enter" && handleOpenEventDetail(evt)}
                        aria-label={`View details for ${evt.title}`}
                      >
                        <div className="past-event-row-left">
                          <div className="past-event-pills">
                            <span className={`category-pill ${evt.event_category === "MINOR" ? "minor" : "major"}`}>
                              {evt.event_category || "MAJOR"}
                            </span>
                            <span className="type-pill">
                              {evt.event_type || "Event"}
                            </span>
                          </div>
                          <h3 className="past-event-title">{evt.title}</h3>
                          <div className="past-event-meta">
                            <span>📅 {new Date(evt.event_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                            <span className="past-event-year-badge">{evt.academic_year}</span>
                          </div>
                        </div>
                        <div className="past-event-row-right">
                          <span className="past-event-arrow" aria-hidden="true">›</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ------------------------------------------------------------------ */}
            {/* UPCOMING EVENTS VIEW — existing event cards                         */}
            {/* ------------------------------------------------------------------ */}
            {timeView === "UPCOMING" && (
              <div>
                {/* Section label */}
                <div className="time-view-label upcoming-label">
                  <span className="time-view-icon">🔜</span>
                  <span>Upcoming Approved Events</span>
                  <span className="time-view-count">{filteredEvents.length} event{filteredEvents.length !== 1 ? "s" : ""}</span>
                </div>

                {filteredEvents.length === 0 ? (
                  <div className="no-records">
                    No upcoming approved events found matching current filter combination. Try adjusting or clearing your filters.
                  </div>
                ) : (
                  <div className="student-cards-grid">
                    {filteredEvents.map((evt) => (
                      <div className="event-card" key={evt.event_id}>
                        <div>
                          <div className="event-card-header">
                            <div>
                              <h3>{evt.title}</h3>
                              <div style={{ display: "flex", gap: "0.4rem", marginTop: "0.4rem", flexWrap: "wrap" }}>
                                <span className={`category-pill ${evt.event_category === "MINOR" ? "minor" : "major"}`}>
                                  {evt.event_category || "MAJOR"}
                                </span>
                                <span className="type-pill">
                                  {evt.event_type || "Symposium"}
                                </span>
                              </div>
                            </div>
                            <span className="event-badge">{evt.academic_year}</span>
                          </div>

                          <div className="event-meta">
                            <div className="event-meta-item">
                              <span>📅</span> {new Date(evt.event_date).toLocaleString()}
                            </div>
                            <div className="event-meta-item">
                              <span>📍</span> {evt.venue}
                            </div>
                          </div>

                          {evt.guest_name && (
                            <div className="guest-box">
                              <strong>Guest Speaker: {evt.guest_name}</strong>
                              {evt.guest_designation && <span>{evt.guest_designation}</span>}
                              {evt.guest_organization && <span>, {evt.guest_organization}</span>}
                            </div>
                          )}

                          {evt.topic && (
                            <div className="topic-box">
                              <label>Topic:</label>
                              {evt.topic}
                            </div>
                          )}

                          {(evt.budget > 0 || evt.expenditure > 0) && (
                            <div className="finance-box">
                              <label>💰 Event Financial Breakdown</label>
                              <div className="finance-stats">
                                <div className="finance-stat-item">
                                  <span>Budget:</span>
                                  <strong>₹{Number(evt.budget).toLocaleString()}</strong>
                                </div>
                                <div className="finance-stat-item">
                                  <span>Expenditure:</span>
                                  <strong style={{ color: "#f87171" }}>₹{Number(evt.expenditure).toLocaleString()}</strong>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        <button
                          className="view-details-btn"
                          onClick={() => handleOpenEventDetail(evt)}
                        >
                          View Full Details →
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ANNOUNCEMENTS TAB */}
        {activeTab === "announcements" && (
          <div>
            <div className="section-header">
              <h2>Announcements &amp; Bulletins {selectedYear ? `(${selectedYear})` : ""}</h2>
              <p>Stay updated with key announcements and departmental notices.</p>
            </div>

            {filteredAnnouncements.length === 0 ? (
              <div className="no-records">No announcements found for {selectedYear ? `academic year ${selectedYear}` : "the current academic year"}.</div>
            ) : (
              <div className="announcement-cards-list">
                {filteredAnnouncements.map((ann) => (
                  <div className="student-announcement-card" key={ann.announcement_id}>
                    <h3>{ann.title}</h3>
                    <p>{ann.message}</p>
                    <div className="announcement-footer">
                      <span>Academic Year: {ann.academic_year}</span>
                      <span>Posted on: {new Date(ann.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* GALLERY TAB */}
        {activeTab === "gallery" && (
          <div>
            {/* ─── Event Gallery Detail View (when a card is clicked) ─── */}
            {selectedGalleryEvent ? (
              <div className="sg-event-view">
                {/* Back button + header */}
                <div className="sg-event-view-header">
                  <button
                    className="sg-back-btn"
                    onClick={() => setSelectedGalleryEvent(null)}
                  >
                    ← Back to Gallery
                  </button>
                  <div>
                    <h2 className="sg-event-view-title">
                      {selectedGalleryEvent.event_title}
                    </h2>
                    <p className="sg-event-view-meta">
                      📅 {formatEventDate(selectedGalleryEvent.event_date)}
                      &nbsp;·&nbsp;
                      {selectedGalleryEvent.photos.length} Photo
                      {selectedGalleryEvent.photos.length !== 1 ? "s" : ""}
                      &nbsp;·&nbsp;
                      {selectedGalleryEvent.academic_year}
                    </p>
                  </div>
                </div>

                {/* Full photo grid for this event */}
                <div className="sg-event-photo-grid">
                  {selectedGalleryEvent.photos.map((photo) => (
                    <div
                      key={photo.photo_id}
                      className="sg-event-photo-item"
                      onClick={() => setSelectedPhoto(photo)}
                      title={photo.caption || "Click to enlarge"}
                    >
                      <img
                        src={`${API}${photo.photo_url}`}
                        alt={photo.caption || selectedGalleryEvent.event_title}
                        onError={handleImgError}
                      />
                      {photo.caption && (
                        <div className="sg-event-photo-caption">{photo.caption}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* ─── Gallery List View (event cards) ─── */
              <div>
                <div className="section-header">
                  <h2>Event Photo Gallery</h2>
                  <p>Highlights and memories from our department association activities. Click an event to view all its photos.</p>
                </div>

                {/* Gallery Filters */}
                <div className="sg-filter-bar">
                  <div className="sg-filter-group">
                    <label className="sg-filter-label">Academic Year</label>
                    <select
                      className="sg-filter-select"
                      value={galleryAcademicYear}
                      onChange={(e) => setGalleryAcademicYear(e.target.value)}
                    >
                      <option value="ALL">All Years</option>
                      {academicYears.map((yr) => (
                        <option key={yr.year_id} value={yr.academic_year}>
                          {yr.academic_year} {yr.is_current ? "(Current)" : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sg-filter-group">
                    <label className="sg-filter-label">Calendar Year</label>
                    <select
                      className="sg-filter-select"
                      value={galleryCalendarYear}
                      onChange={(e) => setGalleryCalendarYear(e.target.value)}
                    >
                      <option value="ALL">All Years</option>
                      {galleryCalendarYears.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sg-filter-group">
                    <label className="sg-filter-label">Month</label>
                    <select
                      className="sg-filter-select"
                      value={galleryMonth}
                      onChange={(e) => setGalleryMonth(e.target.value)}
                    >
                      <option value="ALL">All Months</option>
                      {MONTHS.map((m) => (
                        <option key={m.value} value={m.value}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {hasGalleryFilters && (
                    <button
                      className="sg-clear-btn"
                      onClick={clearGalleryFilters}
                    >
                      ✕ Clear Filters
                    </button>
                  )}

                  <span className="sg-filter-count">
                    {filteredGalleryEvents.length} event
                    {filteredGalleryEvents.length !== 1 ? "s" : ""}
                  </span>
                </div>

                {/* Gallery Event Cards */}
                {filteredGalleryEvents.length === 0 ? (
                  <div className="no-records">
                    📷 No event galleries match the selected filters.
                    {hasGalleryFilters && (
                      <>
                        {" "}
                        <button
                          onClick={clearGalleryFilters}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#60a5fa",
                            cursor: "pointer",
                            textDecoration: "underline",
                            fontSize: "inherit",
                          }}
                        >
                          Clear filters
                        </button>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="student-gallery-grid">
                    {filteredGalleryEvents.map((ge) => (
                      <div
                        className="gallery-student-card sg-event-card"
                        key={ge.event_id}
                        onClick={() => setSelectedGalleryEvent(ge)}
                      >
                        <div className="sg-card-cover">
                          <img
                            src={`${API}${ge.cover_photo.photo_url}`}
                            alt={ge.event_title}
                            onError={handleImgError}
                          />
                          <div className="sg-photo-count-badge">
                            📷 {ge.photos.length} Photo
                            {ge.photos.length !== 1 ? "s" : ""}
                          </div>
                        </div>
                        <div className="gallery-student-info">
                          <h4>{ge.event_title}</h4>
                          <p className="sg-card-date">📅 {formatEventDate(ge.event_date)}</p>
                          <p className="sg-card-year">{ge.academic_year}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* MEMBERS TAB */}
        {activeTab === "members" && (
          <div>
            <div className="section-header">
              <h2>Association Committee Members</h2>
              <p>Meet the student leaders and coordinators of our department association.</p>
            </div>

            {filteredMembers.length === 0 ? (
              <div className="no-records">No committee members have been added yet. The Admin creates committee accounts from the Admin Dashboard.</div>
            ) : (
              <div className="members-student-grid">
                {filteredMembers.map((mbr) => (
                  <div className="member-student-card" key={mbr.user_id}>
                    <div className="member-avatar-placeholder">
                      {mbr.name.charAt(0).toUpperCase()}
                    </div>
                    <h3>{mbr.name}</h3>
                    <span className="member-position-pill">{mbr.position}</span>
                    <div className="member-meta-info">
                      <div>✉️ {mbr.email}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* FINANCE TAB */}
        {activeTab === "finance" && (
          <div>
            <div className="section-header">
              <h2>Event Finance &amp; Expenditure {selectedYear ? `(${selectedYear})` : ""}</h2>
              <p>Transparent financial records and budget allocations for approved department events.</p>
            </div>

            {filteredFinance.length === 0 ? (
              <div className="no-records">No financial records found for {selectedYear ? `academic year ${selectedYear}` : "the current academic year"}.</div>
            ) : (
              <div className="announcement-cards-list">
                {filteredFinance.map((item) => (
                  <div className="finance-student-card" key={item.finance_id}>
                    <h3>{item.event_title}</h3>
                    <div style={{ fontSize: "0.85rem", color: "#94a3b8" }}>
                      Academic Year: {item.academic_year}
                    </div>

                    <div className="finance-values-grid">
                      <div className="finance-val-box">
                        <span>Budget Allocated</span>
                        <strong>₹{Number(item.budget).toLocaleString()}</strong>
                      </div>
                      <div className="finance-val-box">
                        <span>Student Contribution</span>
                        <strong style={{ color: "#60a5fa" }}>₹{Number(item.contribution).toLocaleString()}</strong>
                      </div>
                      <div className="finance-val-box">
                        <span>Total Expenditure</span>
                        <strong style={{ color: "#f87171" }}>₹{Number(item.expenditure).toLocaleString()}</strong>
                      </div>
                    </div>

                    {item.notes && (
                      <p style={{ margin: "0", fontSize: "0.85rem", color: "#cbd5e1", background: "rgba(255,255,255,0.03)", padding: "0.6rem 0.8rem", borderRadius: "6px" }}>
                        <strong>Notes:</strong> {item.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}



      </main>

      {/* ============================================================ */}
      {/* EVENT DETAIL MODAL                                            */}
      {/* ============================================================ */}
      {selectedEvent && (
        <div className="event-modal" role="dialog" aria-modal="true" aria-labelledby="event-modal-title">
          <div className="event-modal-content">
            <button
              className="modal-close"
              onClick={handleCloseEventDetail}
              aria-label="Close event details"
            >
              ×
            </button>

            {/* Past event badge */}
            {isPastEvent(selectedEvent) && (
              <div className="past-event-modal-badge">🕐 Past Event</div>
            )}

            <h2 id="event-modal-title">{selectedEvent.title}</h2>

            <div className="event-detail">

              {/* ── Core Info Grid ── */}
              <div className="detail-section">
                <div className="detail-info-grid">

                  <div className="detail-info-row">
                    <div className="detail-field">
                      <span className="detail-field-icon">🏷️</span>
                      <div>
                        <span className="detail-field-label">Category</span>
                        <span className={`category-pill detail-category-pill ${selectedEvent.event_category === "MINOR" ? "minor" : "major"}`}>
                          {selectedEvent.event_category || "MAJOR"}
                        </span>
                      </div>
                    </div>

                    <div className="detail-field">
                      <span className="detail-field-icon">📋</span>
                      <div>
                        <span className="detail-field-label">Event Type</span>
                        <span className="detail-field-value">{selectedEvent.event_type || "—"}</span>
                      </div>
                    </div>
                  </div>

                  <div className="detail-info-row">
                    <div className="detail-field detail-field-full">
                      <span className="detail-field-icon">📅</span>
                      <div>
                        <span className="detail-field-label">Date &amp; Time</span>
                        <span className="detail-field-value">
                          {selectedEvent.event_date
                            ? new Date(selectedEvent.event_date).toLocaleString("en-IN", {
                                weekday: "long",
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : "—"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="detail-info-row">
                    <div className="detail-field">
                      <span className="detail-field-icon">📍</span>
                      <div>
                        <span className="detail-field-label">Venue</span>
                        <span className="detail-field-value">{selectedEvent.venue || "—"}</span>
                      </div>
                    </div>

                    <div className="detail-field">
                      <span className="detail-field-icon">🎓</span>
                      <div>
                        <span className="detail-field-label">Academic Year</span>
                        <span className="detail-field-value">{selectedEvent.academic_year || "—"}</span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              {/* ── Description ── */}
              {selectedEvent.description && (
                <div className="detail-section">
                  <div className="detail-section-title">📝 About This Event</div>
                  <div className="detail-description">
                    {selectedEvent.description}
                  </div>
                </div>
              )}

              {/* ── Guest / Speaker ── */}
              {(selectedEvent.guest_name || selectedEvent.guest_designation || selectedEvent.guest_organization) && (
                <div className="detail-section">
                  <div className="detail-section-title">👤 Guest Speaker</div>
                  <div className="detail-guest-card">
                    <div className="detail-guest-avatar">
                      {selectedEvent.guest_name
                        ? selectedEvent.guest_name.charAt(0).toUpperCase()
                        : "G"}
                    </div>
                    <div className="detail-guest-info">
                      {selectedEvent.guest_name && (
                        <div className="detail-guest-name">{selectedEvent.guest_name}</div>
                      )}
                      {selectedEvent.guest_designation && (
                        <div className="detail-guest-sub">{selectedEvent.guest_designation}</div>
                      )}
                      {selectedEvent.guest_organization && (
                        <div className="detail-guest-org">🏢 {selectedEvent.guest_organization}</div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ── Topic ── */}
              {(selectedEvent.topic || selectedEvent.topic_description) && (
                <div className="detail-section">
                  <div className="detail-section-title">💡 Topic</div>
                  {selectedEvent.topic && (
                    <div className="detail-topic-name">{selectedEvent.topic}</div>
                  )}
                  {selectedEvent.topic_description && (
                    <div className="detail-topic-desc">{selectedEvent.topic_description}</div>
                  )}
                </div>
              )}

              {/* ── Event Photos ── */}
              {eventPhotos.length > 0 && (
                <div className="detail-section">
                  <div className="detail-section-title">📷 Event Photos</div>
                  <div className="event-modal-photo-grid">
                    {eventPhotos.map((photo) => (
                      <img
                        key={photo.photo_id}
                        src={`${API}${photo.photo_url}`}
                        alt={photo.caption || selectedEvent.title}
                        className="event-modal-photo-thumb"
                        onClick={() => setSelectedPhoto(photo)}
                        title={photo.caption || "Click to enlarge"}
                        onError={handleImgError}
                      />
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* -------------------------------------------------------- */}
            {/* VIEW EXPENDITURE — only for past events                   */}
            {/* -------------------------------------------------------- */}
            {isPastEvent(selectedEvent) && (
              <div className="expenditure-section">
                {!showExpenditure && (
                  <button
                    id="btn-view-expenditure"
                    className="view-expenditure-btn"
                    onClick={handleViewExpenditure}
                  >
                    💰 View Expenditure
                  </button>
                )}

                {showExpenditure && (
                  <div className="expenditure-panel">
                    <div className="expenditure-panel-header">
                      <strong>💰 Event Expenditure Details</strong>
                      <button
                        className="expenditure-close-btn"
                        onClick={() => setShowExpenditure(false)}
                        aria-label="Close expenditure panel"
                      >
                        ×
                      </button>
                    </div>

                    {expenditureLoading && (
                      <div className="expenditure-loading">Loading expenditure details…</div>
                    )}

                    {!expenditureLoading && expenditureError && (
                      <div className="expenditure-empty">
                        <span className="expenditure-empty-icon">📋</span>
                        <p>{expenditureError}</p>
                      </div>
                    )}

                    {!expenditureLoading && !expenditureError && expenditureData && (
                      <div className="expenditure-data">
                        <div className="expenditure-event-name">{expenditureData.event_title}</div>
                        <div className="expenditure-academic-year">Academic Year: {expenditureData.academic_year}</div>

                        <div className="expenditure-grid">
                          <div className="expenditure-item budget">
                            <span className="expenditure-item-label">Total Budget</span>
                            <strong className="expenditure-item-value">{formatCurrency(expenditureData.budget)}</strong>
                          </div>
                          <div className="expenditure-item expenditure">
                            <span className="expenditure-item-label">Total Expenditure</span>
                            <strong className="expenditure-item-value spent">{formatCurrency(expenditureData.expenditure)}</strong>
                          </div>
                          <div className="expenditure-item remaining">
                            <span className="expenditure-item-label">Remaining Budget</span>
                            <strong className={`expenditure-item-value ${Number(expenditureData.budget) - Number(expenditureData.expenditure) >= 0 ? "positive" : "negative"}`}>
                              {formatCurrency(Number(expenditureData.budget) - Number(expenditureData.expenditure))}
                            </strong>
                          </div>
                          {Number(expenditureData.contribution) > 0 && (
                            <div className="expenditure-item contribution">
                              <span className="expenditure-item-label">Student Contribution</span>
                              <strong className="expenditure-item-value contrib">{formatCurrency(expenditureData.contribution)}</strong>
                            </div>
                          )}
                        </div>

                        {expenditureData.notes && (
                          <div className="expenditure-notes">
                            <strong>Finance Notes:</strong>
                            <p>{expenditureData.notes}</p>
                          </div>
                        )}

                        <div className="expenditure-readonly-notice">
                          🔒 Read-only view — financial records are managed by the Treasurer.
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      )}


      {/* PHOTO LIGHTBOX MODAL */}
      {selectedPhoto && (
        <div className="photo-modal" onClick={() => setSelectedPhoto(null)}>
          <div className="photo-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="photo-modal-close" onClick={() => setSelectedPhoto(null)}>×</button>
            <img
              src={`${API}${selectedPhoto.photo_url}`}
              alt={selectedPhoto.caption || selectedPhoto.event_title}
              onError={handleImgError}
            />
            <h2>{selectedPhoto.event_title}</h2>
            <p>{selectedPhoto.caption || "Department Activity Photo"}</p>
          </div>
        </div>
      )}

    </div>
  );
}

export default StudentDashboard;
