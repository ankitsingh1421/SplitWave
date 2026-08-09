const Group = require("../models/Group");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");

// Loads the group from :id / :groupId and verifies the current user is a
// member. Attaches it as req.group. This is the single choke point that
// prevents a user from reading another user's group data by editing the
// URL's ObjectId.
const requireGroupMember = catchAsync(async (req, res, next) => {
  const groupId = req.params.groupId || req.params.id;
  const group = await Group.findById(groupId);
  if (!group) {
    throw new ApiError(404, "Group not found.");
  }
  if (!group.isMember(req.user._id)) {
    throw new ApiError(403, "You don't have access to this group.");
  }
  req.group = group;
  next();
});

const requireGroupAdmin = catchAsync(async (req, res, next) => {
  if (!req.group.isAdmin(req.user._id)) {
    throw new ApiError(403, "Only a group admin can do that.");
  }
  next();
});

module.exports = { requireGroupMember, requireGroupAdmin };
