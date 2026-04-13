"use client";

import { useState } from "react";
import axios from "axios";

export default function CreateTask() {
  const [formData, setFormData] = useState({
    title: "",
    credits: "",
    dueDate: "",
    time: "",
    applicationDeadline: "",
    description: "",
    files: [] as File[],
    department: "All",
    years: [] as number[],
    isForAllYears: true,
    isForAllStudents: true,
    assignedStudents: "",
  });

  const handleChange = (e: any) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleFileChange = (e: any) =>
    setFormData({
      ...formData,
      files: e.target.files ? Array.from(e.target.files) : [],
    });

  const handleStudentType = (value: string) => {
    if (value === "specific") {
      setFormData({
        ...formData,
        isForAllStudents: false,
        department: "All",
        years: [],
        isForAllYears: true,
      });
    } else {
      setFormData({
        ...formData,
        isForAllStudents: true,
        assignedStudents: "",
      });
    }
  };

  const handleYearChange = (year: number) => {
    let updatedYears = [...formData.years];

    if (updatedYears.includes(year)) {
      updatedYears = updatedYears.filter((y) => y !== year);
    } else {
      updatedYears.push(year);
    }

    setFormData({
      ...formData,
      years: updatedYears,
      isForAllYears: updatedYears.length === 0,
    });
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    const token = localStorage.getItem("token");
    console.log("TOKEN FROM LOCALSTORAGE:", token);

    // ✅ Token validation
    if (!token) {
      alert("Please login first");
      return;
    }

    const data = new FormData();

    data.append("title", formData.title);
    data.append("credits", String(formData.credits));
    data.append("dueDate", formData.dueDate);
    data.append("time", formData.time);

    // ✅ Fix timezone issue
    if (formData.applicationDeadline) {
      data.append(
        "applicationDeadline",
        new Date(formData.applicationDeadline).toISOString()
      );
    }

    data.append("description", formData.description);

    // ✅ Fix department logic
    data.append(
      "department",
      formData.department === "All" ? "" : formData.department
    );

    data.append("years", JSON.stringify(formData.years));
    data.append("isForAllStudents", String(formData.isForAllStudents));

    // ✅ Only send assigned students if needed
    if (!formData.isForAllStudents && formData.assignedStudents) {
      data.append("assignedStudents", formData.assignedStudents);
    }

    formData.files.forEach((file) => {
      data.append("files", file);
    });

    try {
      await axios.post(
        "http://localhost:5000/api/tasks/create",
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Task Created Successfully");

      // ✅ Reset form
      setFormData({
        title: "",
        credits: "",
        dueDate: "",
        time: "",
        applicationDeadline: "",
        description: "",
        files: [],
        department: "All",
        years: [],
        isForAllYears: true,
        isForAllStudents: true,
        assignedStudents: "",
      });

    } catch (error: any) {
      console.log(error);
      alert(error?.response?.data?.message || "Task creation failed");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#eef2ff] via-white to-[#ecfeff] flex items-center justify-center py-12 px-4">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl p-10 space-y-10">
        
        {/* Floating Blobs */}
        <div className="absolute top-[-80px] left-[-80px] w-44 h-44 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse pointer-events-none"></div>
        <div className="absolute bottom-[-100px] right-[-60px] w-56 h-56 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse pointer-events-none"></div>

        <h2 className="text-3xl font-bold text-gray-800 text-center">
          Create a New Task
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-10">
          
          {/* FILE UPLOAD */}
          <div className="space-y-3">
            <h3 className="text-xl font-semibold text-gray-700">Upload File</h3>
             <input
              type="file"
              multiple
              onChange={handleFileChange}
              className="w-full px-5 py-3 rounded-2xl bg-gray-100 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
            />
            {formData.files.length > 0 && (
              <ul className="mt-2 space-y-1">
                {formData.files.map((file, i) => (
                  <li key={i} className="text-sm text-gray-600">
                    📄 {file.name}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* TASK DETAILS */}
          <div className="space-y-3">
            <h3 className="text-xl font-semibold text-gray-700">Task Details</h3>

            <input
              name="title"
              value={formData.title || ""}
              onChange={handleChange}
              placeholder="Task Title"
              className="w-full px-5 py-3 rounded-2xl bg-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
            />

            <input
              name="credits"
              type="number"
              value={formData.credits || ""}
              onChange={handleChange}
              placeholder="Credits"
              className="w-full px-5 py-3 rounded-2xl bg-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
            />

            <div className="flex gap-4 flex-wrap">
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate || ""}
                onChange={handleChange}
                className="flex-1 px-5 py-3 rounded-2xl bg-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
              />

              <input
                type="time"
                name="time"
                value={formData.time || ""}
                onChange={handleChange}
                className="flex-1 px-5 py-3 rounded-2xl bg-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
              />
            </div>
          </div>

          {/* APPLICATION DEADLINE */}
          <div className="space-y-3">
            <h3 className="text-xl font-semibold text-gray-700">Application Deadline</h3>
            <input
              type="datetime-local"
              name="applicationDeadline"
              value={formData.applicationDeadline || ""}
              onChange={handleChange}
              className="w-full px-5 py-3 rounded-2xl bg-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
            />
          </div>

          {/* DESCRIPTION */}
          <div className="space-y-3">
            <h3 className="text-xl font-semibold text-gray-700">Description</h3>
            <textarea
              name="description"
              value={formData.description || ""}
              onChange={handleChange}
              placeholder="Task Description"
              className="w-full px-5 py-3 rounded-2xl bg-gray-100 min-h-[120px] focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
            />
          </div>

          {/* ASSIGN STUDENTS */}
          <div className="space-y-3">
            <h3 className="text-xl font-semibold text-gray-700">Assign Students</h3>

            <select
              onChange={(e) => handleStudentType(e.target.value)}
              className="w-full px-5 py-3 rounded-2xl bg-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
            >
              <option value="all">All Students</option>
              <option value="specific">Specific Students</option>
            </select>

            {!formData.isForAllStudents && (
              <textarea
                placeholder="Enter emails comma separated"
                value={formData.assignedStudents || ""}
                onChange={(e) =>
                  setFormData({ ...formData, assignedStudents: e.target.value })
                }
                className="w-full px-5 py-3 rounded-2xl bg-gray-100 min-h-[100px] focus:outline-none focus:ring-2 focus:ring-blue-400 transition"
              />
            )}

            {formData.isForAllStudents && (
              <>
                <select
                  name="department"
                  value={formData.department || "All"}
                  onChange={handleChange}
                  className="w-full px-5 py-3 rounded-2xl bg-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
                >
                  <option value="All">All Departments</option>
                  <option value="CS">CS</option>
                  <option value="IT">IT</option>
                  <option value="ENTC">ENTC</option>
                  <option value="AI and DS">AI & DS</option>
                </select>

                <div className="flex flex-col gap-2">
                  <p className="text-gray-700 font-medium">Select Years</p>
                  <div className="flex gap-3 flex-wrap">
                    {[1, 2, 3, 4].map((y) => (
                      <label key={y} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.years.includes(y)}
                          onChange={() => handleYearChange(y)}
                          className="w-6 h-7 accent-emerald-400"
                        />
                        {y}
                      </label>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* SUBMIT */}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-emerald-400 to-blue-500 text-white font-semibold py-5 rounded-2xl shadow-lg hover:scale-105 transition"
          >
            Create Task
          </button>
        </form>
      </div>
    </div>
  );
}