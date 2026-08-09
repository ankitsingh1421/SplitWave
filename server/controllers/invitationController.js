const { nanoid } = require("nanoid");
const Invitation = require("../models/Invitation");
const Group = require("../models/Group");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");
const { logActivity } = require("../services/activityService");

const INVITE_TTL_DAYS = 14;

exports.createInvitation = catchAsync(async (req, res) => {
  const { email } = req.body;

  const invitation = await Invitation.create({
    group: req.group._id,
    invitedBy: req.user._id,
    email: email || "",
    token: nanoid(12),
    expiresAt: new Date(Date.now() + INVITE_TTL_DAYS * 24 * 60 * 60 * 1000),
  });

  await logActivity({
    group: req.group._id,
    user: req.user._id,
    type: "member_invited",
    title: `${req.user.name} invited someone to join ${req.group.name}`,
  });

  const inviteUrl = `${process.env.CLIENT_URL}/invite/${invitation.token}`;
  res.status(201).json({ success: true, invitation, inviteUrl });
});

exports.getInvitation = catchAsync(async (req, res) => {
  const invitation = await Invitation.findOne({ token: req.params.token }).populate(
    "group",
    "name description image members currency"
  );

  if (!invitation) {
    throw new ApiError(404, "This invitation link is invalid.");
  }
  if (invitation.status !== "pending") {
    throw new ApiError(400, `This invitation has already been ${invitation.status}.`);
  }
  if (invitation.expiresAt < new Date()) {
    invitation.status = "expired";
    await invitation.save();
    throw new ApiError(400, "This invitation has expired.");
  }

  res.json({
    success: true,
    invitation: {
      token: invitation.token,
      group: {
        id: invitation.group._id,
        name: invitation.group.name,
        description: invitation.group.description,
        image: invitation.group.image,
        memberCount: invitation.group.members.length,
        currency: invitation.group.currency,
      },
    },
  });
});

exports.acceptInvitation = catchAsync(async (req, res) => {
  const invitation = await Invitation.findOne({ token: req.params.token });
  if (!invitation) throw new ApiError(404, "This invitation link is invalid.");
  if (invitation.status !== "pending") {
    throw new ApiError(400, `This invitation has already been ${invitation.status}.`);
  }
  if (invitation.expiresAt < new Date()) {
    invitation.status = "expired";
    await invitation.save();
    throw new ApiError(400, "This invitation has expired.");
  }

  const group = await Group.findById(invitation.group);
  if (!group) throw new ApiError(404, "Group no longer exists.");

  if (group.isMember(req.user._id)) {
    invitation.status = "accepted";
    await invitation.save();
    return res.json({ success: true, message: "You're already in this group.", groupId: group._id });
  }

  group.members.push({ user: req.user._id, role: "member" });
  await group.save();

  invitation.status = "accepted";
  await invitation.save();

  await logActivity({
    group: group._id,
    user: req.user._id,
    type: "member_joined",
    title: `${req.user.name} joined ${group.name}`,
  });

  res.json({ success: true, message: "Joined group successfully.", groupId: group._id });
});

exports.declineInvitation = catchAsync(async (req, res) => {
  const invitation = await Invitation.findOne({ token: req.params.token });
  if (!invitation) throw new ApiError(404, "This invitation link is invalid.");
  invitation.status = "declined";
  await invitation.save();
  res.json({ success: true, message: "Invitation declined." });
});
