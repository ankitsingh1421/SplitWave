const express = require("express");
const friendController = require("../controllers/friendController");
const { protect } = require("../middleware/auth");

const router = express.Router();
router.use(protect);

router.get("/", friendController.listFriends);
router.get("/requests", friendController.listPendingRequests);
router.post("/", friendController.sendFriendRequest);
router.patch("/requests/:id", friendController.respondToRequest);
router.delete("/:id", friendController.removeFriend);
router.get("/:id/profile", friendController.getFriendProfile);

module.exports = router;
