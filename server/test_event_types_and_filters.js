const API = "http://localhost:5000";

async function runTests() {
  console.log("==================================================");
  console.log("STARTING AUTOMATED VERIFICATION FOR ALL 15 TEST CASES");
  console.log("==================================================\n");

  let passed = 0;
  const total = 15;

  try {
    // Admin Login
    const adminLoginRes = await fetch(`${API}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "admin", password: "admin123" }),
    });
    const adminLoginData = await adminLoginRes.json();
    const adminUser = adminLoginData.user;
    const adminHeaders = {
      "Content-Type": "application/json",
      "x-user-id": adminUser.id.toString(),
      "x-user-role": "ADMIN",
    };

    // Association Member Login
    const assocLoginRes = await fetch(`${API}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "member", password: "member123" }),
    });
    const assocLoginData = await assocLoginRes.json();
    const assocUser = assocLoginData.user;
    const assocHeaders = {
      "Content-Type": "application/json",
      "x-user-id": assocUser.id.toString(),
      "x-user-role": "ASSOCIATION_MEMBER",
    };

    // --- TEST 1: Admin creates Major → Symposium ---
    console.log("[TEST 1] Admin creating Major -> Symposium event...");
    const t1Res = await fetch(`${API}/api/events`, {
      method: "POST",
      headers: adminHeaders,
      body: JSON.stringify({
        title: "National Tech Symposium 2026",
        event_category: "MAJOR",
        event_type: "Symposium",
        event_date: "2026-10-15T10:00",
        venue: "Main Auditorium",
        user_role: "ADMIN",
        created_by: adminUser.id,
      }),
    });
    const t1Data = await t1Res.json();
    console.log("Response:", t1Data);
    if (t1Data.success && t1Data.status === "APPROVED") {
      console.log("✅ TEST 1 PASSED: Admin created Major -> Symposium event successfully.\n");
      passed++;
    } else {
      console.error("❌ TEST 1 FAILED:", t1Data);
    }

    // --- TEST 2: Admin creates Major → Workshop ---
    console.log("[TEST 2] Admin creating Major -> Workshop event...");
    const t2Res = await fetch(`${API}/api/events`, {
      method: "POST",
      headers: adminHeaders,
      body: JSON.stringify({
        title: "AI & ML Workshop 2026",
        event_category: "MAJOR",
        event_type: "Workshop",
        event_date: "2026-10-20T09:00",
        venue: "CS Lab 1",
        user_role: "ADMIN",
        created_by: adminUser.id,
      }),
    });
    const t2Data = await t2Res.json();
    console.log("Response:", t2Data);
    if (t2Data.success && t2Data.status === "APPROVED") {
      console.log("✅ TEST 2 PASSED: Admin created Major -> Workshop event successfully.\n");
      passed++;
    } else {
      console.error("❌ TEST 2 FAILED:", t2Data);
    }

    // --- TEST 3: Admin tries Major → Quiz (Invalid combination) ---
    console.log("[TEST 3] Admin attempting invalid combination (Major -> Quiz)...");
    const t3Res = await fetch(`${API}/api/events`, {
      method: "POST",
      headers: adminHeaders,
      body: JSON.stringify({
        title: "Invalid Quiz Event",
        event_category: "MAJOR",
        event_type: "Quiz",
        event_date: "2026-10-25T14:00",
        venue: "Hall A",
        user_role: "ADMIN",
        created_by: adminUser.id,
      }),
    });
    const t3Data = await t3Res.json();
    console.log("Response:", t3Data);
    if (t3Res.status === 400 && !t3Data.success && t3Data.message.includes("Invalid Event Type")) {
      console.log("✅ TEST 3 PASSED: Backend correctly rejected invalid Major -> Quiz combination.\n");
      passed++;
    } else {
      console.error("❌ TEST 3 FAILED:", t3Data);
    }

    // --- TEST 4: Association Member creates Minor → Seminar proposal ---
    console.log("[TEST 4] Association Member proposing Minor -> Seminar event...");
    const t4Res = await fetch(`${API}/api/events`, {
      method: "POST",
      headers: assocHeaders,
      body: JSON.stringify({
        title: "Cyber Security Seminar 2026",
        event_category: "MINOR",
        event_type: "Seminar",
        event_date: "2026-10-28T11:00",
        venue: "Seminar Hall 2",
        user_role: "ASSOCIATION_MEMBER",
        created_by: assocUser.id,
      }),
    });
    const t4Data = await t4Res.json();
    console.log("Response:", t4Data);
    const proposalId = t4Data.event_id;
    if (t4Data.success && t4Data.status === "PENDING") {
      console.log("✅ TEST 4 PASSED: Association Member created Minor -> Seminar proposal (status PENDING).\n");
      passed++;
    } else {
      console.error("❌ TEST 4 FAILED:", t4Data);
    }

    // --- TEST 5: Admin approves the proposal ---
    console.log(`[TEST 5] Admin approving proposal ID ${proposalId}...`);
    const t5Res = await fetch(`${API}/api/events/${proposalId}/approve`, {
      method: "PUT",
      headers: adminHeaders,
    });
    const t5Data = await t5Res.json();
    console.log("Response:", t5Data);
    if (t5Data.success) {
      console.log("✅ TEST 5 PASSED: Admin approved proposal successfully.\n");
      passed++;
    } else {
      console.error("❌ TEST 5 FAILED:", t5Data);
    }

    // Fetch student approved events
    const studentEventsRes = await fetch(`${API}/api/events?for_role=STUDENT`);
    const studentEventsData = await studentEventsRes.json();
    const approvedEvents = studentEventsData.events;

    // --- TEST 6: Student selects Complete / All Events ---
    console.log("[TEST 6] Student viewing complete approved events list...");
    console.log(`Total approved events fetched: ${approvedEvents ? approvedEvents.length : 0}`);
    const containsT1 = approvedEvents && approvedEvents.some((e) => e.event_id === t1Data.event_id);
    const containsT2 = approvedEvents && approvedEvents.some((e) => e.event_id === t2Data.event_id);
    const containsT4 = approvedEvents && approvedEvents.some((e) => e.event_id === proposalId);
    if (containsT1 && containsT2 && containsT4) {
      console.log("✅ TEST 6 PASSED: All approved events are returned in Complete view.\n");
      passed++;
    } else {
      console.error("❌ TEST 6 FAILED: Missing expected events.");
    }

    // --- TEST 7: Student Monthly View → October 2026 ---
    console.log("[TEST 7] Student Monthly View (Month = 10, Year = 2026)...");
    const t7Res = await fetch(`${API}/api/events?for_role=STUDENT&month=10&year=2026`);
    const t7Data = await t7Res.json();
    console.log(`October 2026 events count: ${t7Data.events.length}`);
    const octEventsValid = t7Data.events.every((e) => {
      const d = new Date(e.event_date);
      return d.getMonth() + 1 === 10 && d.getFullYear() === 2026;
    });
    if (t7Data.success && octEventsValid && t7Data.events.length >= 3) {
      console.log("✅ TEST 7 PASSED: Only October 2026 approved events returned.\n");
      passed++;
    } else {
      console.error("❌ TEST 7 FAILED:", t7Data);
    }

    // --- TEST 8: Student Yearly View ---
    console.log("[TEST 8] Student Yearly View (Year = 2026)...");
    const t8Res = await fetch(`${API}/api/events?for_role=STUDENT&year=2026`);
    const t8Data = await t8Res.json();
    const yearEventsValid = t8Data.events.every((e) => new Date(e.event_date).getFullYear() === 2026);
    if (t8Data.success && yearEventsValid) {
      console.log("✅ TEST 8 PASSED: Events for selected year 2026 returned.\n");
      passed++;
    } else {
      console.error("❌ TEST 8 FAILED:", t8Data);
    }

    // --- TEST 9: Student Category = Major Filter ---
    console.log("[TEST 9] Student filtering by Category = MAJOR...");
    const t9Res = await fetch(`${API}/api/events?for_role=STUDENT&event_category=MAJOR`);
    const t9Data = await t9Res.json();
    const allMajor = t9Data.events.every((e) => e.event_category === "MAJOR");
    if (t9Data.success && allMajor && t9Data.events.length >= 2) {
      console.log("✅ TEST 9 PASSED: Only MAJOR category events returned.\n");
      passed++;
    } else {
      console.error("❌ TEST 9 FAILED:", t9Data);
    }

    // --- TEST 10: Student Category = Minor Filter ---
    console.log("[TEST 10] Student filtering by Category = MINOR...");
    const t10Res = await fetch(`${API}/api/events?for_role=STUDENT&event_category=MINOR`);
    const t10Data = await t10Res.json();
    const allMinor = t10Data.events.every((e) => e.event_category === "MINOR");
    if (t10Data.success && allMinor && t10Data.events.length >= 1) {
      console.log("✅ TEST 10 PASSED: Only MINOR category events returned.\n");
      passed++;
    } else {
      console.error("❌ TEST 10 FAILED:", t10Data);
    }

    // --- TEST 11: Student Type = Workshop Filter ---
    console.log("[TEST 11] Student filtering by Type = Workshop...");
    const t11Res = await fetch(`${API}/api/events?for_role=STUDENT&event_type=Workshop`);
    const t11Data = await t11Res.json();
    const allWorkshop = t11Data.events.every((e) => e.event_type === "Workshop");
    if (t11Data.success && allWorkshop && t11Data.events.some((e) => e.event_id === t2Data.event_id)) {
      console.log("✅ TEST 11 PASSED: Only Workshop events returned.\n");
      passed++;
    } else {
      console.error("❌ TEST 11 FAILED:", t11Data);
    }

    // --- TEST 12: Combined Filter (Academic Year + Month + Category + Type) ---
    console.log("[TEST 12] Combining Academic Year + Month + Category + Type (2026-2027, Oct, MAJOR, Workshop)...");
    const t12Res = await fetch(`${API}/api/events?for_role=STUDENT&academic_year=2026-2027&month=10&year=2026&event_category=MAJOR&event_type=Workshop`);
    const t12Data = await t12Res.json();
    const t12Valid = t12Data.success && t12Data.events.length >= 1 && t12Data.events.every((e) =>
      e.event_category === "MAJOR" &&
      e.event_type === "Workshop" &&
      e.academic_year === "2026-2027" &&
      new Date(e.event_date).getMonth() + 1 === 10
    );
    if (t12Valid) {
      console.log("✅ TEST 12 PASSED: Combined filter correctly isolated matching Workshop events.\n");
      passed++;
    } else {
      console.error("❌ TEST 12 FAILED:", t12Data);
    }

    // --- TEST 13: Verify Pending/Rejected proposals never shown to students ---
    console.log("[TEST 13] Verifying pending/rejected proposals are hidden from students...");
    // Create a pending proposal
    const pRes = await fetch(`${API}/api/events`, {
      method: "POST",
      headers: assocHeaders,
      body: JSON.stringify({
        title: "Secret Unapproved Event",
        event_category: "MINOR",
        event_type: "Quiz",
        event_date: "2026-11-01T10:00",
        venue: "Room 101",
        user_role: "ASSOCIATION_MEMBER",
        created_by: assocUser.id,
      }),
    });
    const pData = await pRes.json();

    const checkStudentRes = await fetch(`${API}/api/events?for_role=STUDENT`);
    const checkStudentData = await checkStudentRes.json();
    const hasUnapproved = checkStudentData.events.some((e) => e.event_id === pData.event_id);

    if (pData.success && !hasUnapproved) {
      console.log("✅ TEST 13 PASSED: Pending proposal is strictly hidden from student event view.\n");
      passed++;
    } else {
      console.error("❌ TEST 13 FAILED: Pending proposal visible to student!");
    }

    // --- TEST 14: Existing Event CRUD operations still work ---
    console.log("[TEST 14] Testing Update and Delete on Admin created event...");
    const updateRes = await fetch(`${API}/api/events/${t1Data.event_id}`, {
      method: "PUT",
      headers: adminHeaders,
      body: JSON.stringify({
        title: "Updated Tech Symposium 2026",
        event_category: "MAJOR",
        event_type: "Symposium",
        event_date: "2026-10-16T10:00",
        venue: "Grand Hall",
      }),
    });
    const updateData = await updateRes.json();

    const deleteRes = await fetch(`${API}/api/events/${t1Data.event_id}`, {
      method: "DELETE",
      headers: adminHeaders,
    });
    const deleteData = await deleteRes.json();

    if (updateData.success && deleteData.success) {
      console.log("✅ TEST 14 PASSED: Event Update and Delete functions work perfectly.\n");
      passed++;
    } else {
      console.error("❌ TEST 14 FAILED:", { updateData, deleteData });
    }

    // --- TEST 15: Existing Modules (Finance, Gallery, Announcements, Members) check ---
    console.log("[TEST 15] Verifying existing modules (Finance, Gallery, Announcements, Members)...");
    const [finRes, galRes, annRes, memRes] = await Promise.all([
      fetch(`${API}/api/finance`),
      fetch(`${API}/api/gallery?for_role=STUDENT`),
      fetch(`${API}/api/announcements`),
      fetch(`${API}/api/members`),
    ]);

    const [finData, galData, annData, memData] = await Promise.all([
      finRes.json(),
      galRes.json(),
      annRes.json(),
      memRes.json(),
    ]);

    if (finData.success && galData.success && annData.success && memData.success) {
      console.log("✅ TEST 15 PASSED: All surrounding modules intact and responding clean JSON.\n");
      passed++;
    } else {
      console.error("❌ TEST 15 FAILED:", { finData, galData, annData, memData });
    }

    console.log("==================================================");
    console.log(`SUMMARY: ${passed}/${total} TEST CASES PASSED`);
    console.log("==================================================");

  } catch (err) {
    console.error("Test execution error:", err);
  }
}

runTests();
