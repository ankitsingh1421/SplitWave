const express = require("express");
const expenseController = require("../controllers/expenseController");
const { protect } = require("../middleware/auth");

const router = express.Router();
router.use(protect);

router.get("/", expenseController.getMyBalances);

module.exports = router;
