const express = require("express");

const {
  addEvent,
  getEvents,
  approveEvent,
  rejectEvent,
  updateEvent,
  deleteEvent,
} = require("../controllers/eventController");

const router = express.Router();

router.post("/", addEvent);
router.get("/", getEvents);
router.put("/:id/approve", approveEvent);
router.put("/:id/reject", rejectEvent);
router.put("/:id", updateEvent);
router.delete("/:id", deleteEvent);

module.exports = router;