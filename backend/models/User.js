const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

  name: String,

  email: {
    type: String,
    unique: true
  },

  password: String,

  role: {
    type: String,
    enum: ["student","faculty","admin"]
  },

  credits:{
    type:Number,
    default:0
  },

  department: {
    type: String,
     default: ""
  },
  year: {
    type: Number,
    default: null
  }

},{ timestamps: true });

module.exports = mongoose.model("User", userSchema);