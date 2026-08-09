const express = require("express");
const invitationController = require("../controllers/invitationController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/:token", invitationController.getInvitation);
router.post("/:token/join", protect, invitationController.acceptInvitation);
router.post("/:token/decline", protect, invitationController.declineInvitation);

module.exports = router;
