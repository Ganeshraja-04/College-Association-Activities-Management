const express = require("express");

const {
  getFinance,
  getFinanceByEvent,
  addFinance,
  updateFinance,
} = require("../controllers/financeController");

const router = express.Router();

// Read-only scoped endpoint — must be registered before generic GET /
router.get("/event/:eventId", getFinanceByEvent);

router.get("/", getFinance);
router.post("/", addFinance);
router.put("/:id", updateFinance);

module.exports = router;