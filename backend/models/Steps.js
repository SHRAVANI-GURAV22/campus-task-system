const mongoose = require("mongoose");

const stepSchema = new mongoose.Schema(
{
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Task",
    required: true,
  },

  title: {
    type: String,
    required: true,
  },

  completed: {
    type: Boolean,
    default: false,
  },
},
{ timestamps: true }
);

module.exports = mongoose.model("Step", stepSchema);