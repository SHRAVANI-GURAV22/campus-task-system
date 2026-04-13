const fs = require("fs");
const multer = require("multer");

const dir = "uploads/";
if (!fs.existsSync(dir)) fs.mkdirSync(dir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => { cb(null, dir); },
  filename: (req, file, cb) => {cb(null, Date.now() + "-" + file.originalname); }
});

const upload = multer({ storage });

module.exports = upload;