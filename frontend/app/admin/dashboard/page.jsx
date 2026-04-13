"use client"

import { useState } from "react"
import axios from "axios"

export default function AdminDashboard() {

  const [file, setFile] = useState(null)

  const uploadFaculty = async () => {
    if (!file) {
      alert("Please select a file first")
      return
    }

    const formData = new FormData()
    formData.append("file", file)

    try {
      const res = await axios.post(
        "http://localhost:5000/api/faculty/upload",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      )
      alert(res.data.message)
    } catch (err) {
       console.error("Upload error full:", err);
    alert(err.response?.data?.message || err.message || "Upload failed");
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">
        Admin Dashboard
      </h1>

      <div className="bg-white p-8 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4">
          Upload Faculty List (Excel)
        </h2>

        <input
          type="file"
          className="mb-6"
          onChange={(e) => setFile(e.target.files[0])}
        />

        <button
          onClick={uploadFaculty}
          className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-6 py-3 rounded-lg"
        >
          Upload
        </button>
      </div>
    </div>
  )
}