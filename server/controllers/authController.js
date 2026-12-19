const db = require("../config/db");
const bcrypt = require("bcryptjs");

// Student Self Registration
const registerStudent = async (req, res) => {
  try {
    const { name, roll_number, email, username, password, confirmPassword } = req.body;

    if (!name || !roll_number || !email || !username || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required (Name, Roll Number, Email, Username, Password).",
      });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    // Check if username already exists
    const [existingUsername] = await db.query(
      "SELECT user_id FROM users WHERE username = ?",
      [username]
    );

    if (existingUsername.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Username is already taken.",
      });
    }

    // Check if email already exists
    const [existingEmail] = await db.query(
      "SELECT user_id FROM users WHERE email = ?",
      [email]
    );

    if (existingEmail.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Email is already registered.",
      });
    }

    // Check if roll number already exists for a student
    const [existingRoll] = await db.query(
      "SELECT user_id FROM users WHERE roll_number = ?",
      [roll_number]
    );

    if (existingRoll.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Roll number is already registered.",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert student record with status PENDING
    await db.query(
      `INSERT INTO users
       (name, roll_number, email, username, password_hash, role, status)
       VALUES (?, ?, ?, ?, ?, 'STUDENT', 'PENDING')`,
      [name, roll_number, email, username, hashedPassword]
    );

    return res.status(201).json({
      success: true,
      message: "Registration successful. Your account is pending admin approval.",
    });

  } catch (error) {
    console.error("Student registration error:", error);
    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again.",
    });
  }
};

// Login Controller
const loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required.",
      });
    }

    const [users] = await db.query(
      `SELECT user_id, name, username, email, password_hash, role, status, position, roll_number
       FROM users
       WHERE username = ?`,
      [username]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    const user = users[0];

    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    // Handle student approval status checks
    if (user.role === "STUDENT" || user.status === "PENDING" || user.status === "REJECTED") {
      if (user.status === "PENDING") {
        return res.status(403).json({
          success: false,
          message: "Your account is pending admin approval.",
        });
      }

      if (user.status === "REJECTED") {
        return res.status(403).json({
          success: false,
          message: "Your account has been rejected by the administrator.",
        });
      }
    }

    return res.json({
      success: true,
      message: "Login successful",
      user: {
        id: user.user_id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
        status: user.status,
        position: user.position,
        roll_number: user.roll_number,
      },
    });

  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error during login.",
    });
  }
};

module.exports = {
  registerStudent,
  loginUser,
};
