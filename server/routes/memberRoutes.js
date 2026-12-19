const express = require("express");

const {
  addMember,
  getMembers,
  updateMember,
  deleteMember,
} = require("../controllers/memberController");

const upload = require("../middleware/upload");

const router = express.Router();

router.post("/", upload.single("photo"), addMember);

router.get("/", getMembers);

router.put("/:id", upload.single("photo"), updateMember);

router.delete("/:id", deleteMember);

module.exports = router;