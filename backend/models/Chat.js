const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema({
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: "Task" },
  senderName: String,
  message: String,
}, { timestamps: true });

module.exports = mongoose.model("Chat", chatSchema);