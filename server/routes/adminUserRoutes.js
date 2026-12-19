const express = require("express");
const {
  getStudentRequests,
  approveStudent,
  rejectStudent,
  createAssociationMember,
  getAssociationMembers,
  getAssociationMembersPublic,
} = require("../controllers/adminUserController");
const { requireAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/students", requireAdmin, getStudentRequests);
router.put("/students/:id/approve", requireAdmin, approveStudent);
router.put("/students/:id/reject", requireAdmin, rejectStudent);
router.post("/association-members", requireAdmin, createAssociationMember);
router.get("/association-members", requireAdmin, getAssociationMembers);
// Public read-only route for Student Dashboard
router.get("/association-members/public", getAssociationMembersPublic);

module.exports = router;
