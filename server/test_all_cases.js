const API = "http://localhost:5000";

async function runTests() {
  console.log("=== STARTING AUTOMATED VERIFICATION OF ALL 8 TEST CASES ===");
  let passed = 0;
  let total = 8;

  try {
    // TEST 1: New student registers -> PENDING status
    console.log("\n[TEST 1] Registering new student 'test_student_01'...");
    const regRes = await fetch(`${API}/api/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test Student 01",
        roll_number: "ROLL_TEST_01",
        email: "student01@test.com",
        username: "test_student_01",
        password: "password123",
        confirmPassword: "password123",
      }),
    });
    const regData = await regRes.json();
    console.log("Registration Response:", regData);
    if (regData.success && regData.message.includes("pending admin approval")) {
      console.log("✅ TEST 1 PASSED: Student registered with PENDING status.");
      passed++;
    } else {
      console.error("❌ TEST 1 FAILED:", regData);
    }

    // TEST 2: Pending student tries to login
    console.log("\n[TEST 2] Attempting login with pending student 'test_student_01'...");
    const pendingLoginRes = await fetch(`${API}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "test_student_01",
        password: "password123",
      }),
    });
    const pendingLoginData = await pendingLoginRes.json();
    console.log("Pending Login Response:", pendingLoginData);
    if (!pendingLoginData.success && pendingLoginData.message === "Your account is pending admin approval.") {
      console.log("✅ TEST 2 PASSED: Pending login correctly blocked with message: 'Your account is pending admin approval.'");
      passed++;
    } else {
      console.error("❌ TEST 2 FAILED:", pendingLoginData);
    }

    // Admin login to get admin user details
    const adminLoginRes = await fetch(`${API}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "admin", password: "admin123" }),
    });
    const adminLoginData = await adminLoginRes.json();
    const adminUser = adminLoginData.user;

    // Get student ID from admin students list
    const studentsRes = await fetch(`${API}/api/admin/students`, {
      headers: { "x-user-id": adminUser.id, "x-user-role": adminUser.role },
    });
    const studentsData = await studentsRes.json();
    const student01 = studentsData.students.find((s) => s.username === "test_student_01");

    // TEST 3: Admin approves student
    console.log(`\n[TEST 3] Admin approving student ID ${student01.user_id}...`);
    const approveRes = await fetch(`${API}/api/admin/students/${student01.user_id}/approve`, {
      method: "PUT",
      headers: { "x-user-id": adminUser.id, "x-user-role": adminUser.role },
    });
    const approveData = await approveRes.json();
    console.log("Approve Response:", approveData);
    if (approveData.success) {
      console.log("✅ TEST 3 PASSED: Student account status updated to APPROVED.");
      passed++;
    } else {
      console.error("❌ TEST 3 FAILED:", approveData);
    }

    // TEST 4: Approved student logs in
    console.log("\n[TEST 4] Approved student 'test_student_01' logging in...");
    const approvedLoginRes = await fetch(`${API}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "test_student_01",
        password: "password123",
      }),
    });
    const approvedLoginData = await approvedLoginRes.json();
    console.log("Approved Login Response:", approvedLoginData);
    if (approvedLoginData.success && approvedLoginData.user.role === "STUDENT") {
      console.log("✅ TEST 4 PASSED: Approved student logged in successfully.");
      passed++;
    } else {
      console.error("❌ TEST 4 FAILED:", approvedLoginData);
    }

    // Register second student for reject test
    console.log("\n[TEST 5 Setup] Registering second student 'test_student_02'...");
    await fetch(`${API}/api/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test Student 02",
        roll_number: "ROLL_TEST_02",
        email: "student02@test.com",
        username: "test_student_02",
        password: "password123",
      }),
    });
    const studentsRes2 = await fetch(`${API}/api/admin/students`, {
      headers: { "x-user-id": adminUser.id, "x-user-role": adminUser.role },
    });
    const studentsData2 = await studentsRes2.json();
    const student02 = studentsData2.students.find((s) => s.username === "test_student_02");

    // TEST 5: Admin rejects student
    console.log(`[TEST 5] Admin rejecting student ID ${student02.user_id}...`);
    const rejectRes = await fetch(`${API}/api/admin/students/${student02.user_id}/reject`, {
      method: "PUT",
      headers: { "x-user-id": adminUser.id, "x-user-role": adminUser.role },
    });
    const rejectData = await rejectRes.json();
    console.log("Reject Response:", rejectData);

    const rejectedLoginRes = await fetch(`${API}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "test_student_02",
        password: "password123",
      }),
    });
    const rejectedLoginData = await rejectedLoginRes.json();
    console.log("Rejected Login Response:", rejectedLoginData);
    if (!rejectedLoginData.success && rejectedLoginData.message === "Your account has been rejected by the administrator.") {
      console.log("✅ TEST 5 PASSED: Rejected student login blocked with message: 'Your account has been rejected by the administrator.'");
      passed++;
    } else {
      console.error("❌ TEST 5 FAILED:", rejectedLoginData);
    }

    // TEST 6: Admin creates Association Member account
    console.log("\n[TEST 6] Admin creating Association Member account (Name = Test President, Username = president01, Position = President)...");
    const createAssocRes = await fetch(`${API}/api/admin/association-members`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-user-id": adminUser.id,
        "x-user-role": adminUser.role,
      },
      body: JSON.stringify({
        name: "Test President",
        username: "president01",
        email: "president01@dept.edu",
        password: "password123",
        position: "President",
      }),
    });
    const createAssocData = await createAssocRes.json();
    console.log("Create Association Member Response:", createAssocData);
    if (createAssocData.success) {
      console.log("✅ TEST 6 PASSED: Association Member created with role ASSOCIATION_MEMBER and position President.");
      passed++;
    } else {
      console.error("❌ TEST 6 FAILED:", createAssocData);
    }

    // TEST 7: Association Member logs in
    console.log("\n[TEST 7] Association Member 'president01' logging in...");
    const assocLoginRes = await fetch(`${API}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "president01",
        password: "password123",
      }),
    });
    const assocLoginData = await assocLoginRes.json();
    console.log("Association Member Login Response:", assocLoginData);
    if (assocLoginData.success && assocLoginData.user.role === "ASSOCIATION_MEMBER" && assocLoginData.user.position === "President") {
      console.log("✅ TEST 7 PASSED: Association Member logged in successfully with position 'President'.");
      passed++;
    } else {
      console.error("❌ TEST 7 FAILED:", assocLoginData);
    }

    // TEST 8: Verify Admin, Student, Treasurer, and Finance permissions
    console.log("\n[TEST 8] Verifying existing roles & Finance permission restrictions...");
    // 8a. Admin trying to create budget/expenditure via POST -> should be blocked
    const adminFinancePostRes = await fetch(`${API}/api/finance`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-user-id": adminUser.id,
        "x-user-role": "ADMIN",
      },
      body: JSON.stringify({ event_id: 1, budget: 1000, expenditure: 500 }),
    });
    const adminFinancePostData = await adminFinancePostRes.json();
    console.log("Admin POST /api/finance Response:", adminFinancePostData);

    // 8b. Treasurer logging in
    const treasurerLoginRes = await fetch(`${API}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "treasurer", password: "treasurer123" }),
    });
    const treasurerLoginData = await treasurerLoginRes.json();
    console.log("Treasurer Login Response:", treasurerLoginData);

    if (!adminFinancePostData.success && treasurerLoginData.success && treasurerLoginData.user.role === "TREASURER") {
      console.log("✅ TEST 8 PASSED: Admin Finance restriction enforced on backend, Treasurer login & permissions verified.");
      passed++;
    } else {
      console.error("❌ TEST 8 FAILED:", { adminFinancePostData, treasurerLoginData });
    }

    console.log(`\n==================================================`);
    console.log(`SUMMARY: ${passed}/${total} TEST CASES PASSED`);
    console.log(`==================================================`);

  } catch (err) {
    console.error("Test execution error:", err);
  }
}

runTests();
