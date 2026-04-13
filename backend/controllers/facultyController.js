const xlsx = require("xlsx");
const Faculty = require("../models/Faculty");

exports.uploadFacultyList = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Read uploaded Excel file
    const workbook = xlsx.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

    // Insert each row into DB
    for (const row of data) {
      const { name, email, department } = row;

      if (!name || !email) continue; // skip invalid rows

      // Upsert: create new or update existing faculty
      await Faculty.updateOne(
        { email: email.trim().toLowerCase() },       // match by email
  { $set: { name: name.trim(), email: email.trim().toLowerCase(), department: department.trim() } }, // store dept
  { upsert: true }              // insert if not exists
      );
    }

    res.json({ message: "Faculty list uploaded and saved to DB successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to upload faculty list", error: err.message });
  }
};
exports.getAllFaculty = async (req, res) => {
  try {
    const faculties = await Faculty.find();
    res.json(faculties);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch faculty", error: err.message });
  }
};