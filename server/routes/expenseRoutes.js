const express = require("express");
const expenseController = require("../controllers/expenseController");
const { protect } = require("../middleware/auth");

const router = express.Router();
router.use(protect);

router.get("/:id", expenseController.getExpense);
router.put("/:id", expenseController.updateExpense);
router.delete("/:id", expenseController.deleteExpense);

module.exports = router;
