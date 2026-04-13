const Notification = require("../models/Notification");

// create notification
exports.createNotification = async ({ userId, title, message, type }) => {
  const notif = new Notification({
    userId,
    title,
    message,
    type,
  });

  await notif.save();
  return notif;
};

// get user notifications
exports.getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      userId: req.user._id,
    }).sort({ createdAt: -1 });

    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// mark as read
exports.markAsRead = async (req, res) => {
  await Notification.findByIdAndUpdate(req.params.id, {
    read: true,
  });

  res.json({ message: "Marked as read" });
};