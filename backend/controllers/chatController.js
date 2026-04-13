const Chat = require("../models/Chat");

// Save message
exports.sendMessage = async (req, res) => {
  const { taskId, message } = req.body;

  const chat = await Chat.create({
    taskId,
    senderName: req.user.name,
    message
  });

  res.json(chat);
};

// Get messages
exports.getMessages = async (req, res) => {
  const { taskId } = req.params;

  const chats = await Chat.find({ taskId }).sort({ createdAt: 1 });

  res.json(chats);
};