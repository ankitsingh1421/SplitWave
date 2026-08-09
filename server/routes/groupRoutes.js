const express = require("express");
const { body } = require("express-validator");
const groupController = require("../controllers/groupController");
const invitationController = require("../controllers/invitationController");
const expenseController = require("../controllers/expenseController");
const paymentController = require("../controllers/paymentController");
const activityController = require("../controllers/activityController");
const analyticsController = require("../controllers/analyticsController");
const { protect } = require("../middleware/auth");
const { requireGroupMember, requireGroupAdmin } = require("../middleware/groupAccess");
const validate = require("../middleware/validate");

const router = express.Router();

router.use(protect);

router.get("/users/search", groupController.searchUsers);

router.get("/", groupController.listGroups);
router.post(
  "/",
  [body("name").trim().notEmpty().withMessage("Group name is required")],
  validate,
  groupController.createGroup
);

router.get("/:id", requireGroupMember, groupController.getGroup);
router.put("/:id", requireGroupMember, groupController.updateGroup);
router.delete("/:id", requireGroupMember, groupController.deleteGroup);

router.get("/:groupId/members", requireGroupMember, groupController.listMembers);
router.delete("/:groupId/members/:userId", requireGroupMember, groupController.removeMember);

router.post("/:groupId/invitations", requireGroupMember, invitationController.createInvitation);

router.get("/:groupId/expenses", requireGroupMember, expenseController.listExpenses);
router.post("/:groupId/expenses", requireGroupMember, expenseController.createExpense);

router.get("/:groupId/balances", requireGroupMember, expenseController.getBalances);

router.post("/:groupId/payments", requireGroupMember, paymentController.createPayment);
router.get("/:groupId/payments", requireGroupMember, paymentController.listPayments);

router.get("/:groupId/activity", requireGroupMember, activityController.listGroupActivity);

router.get("/:groupId/analytics", requireGroupMember, analyticsController.getGroupAnalytics);

module.exports = router;
