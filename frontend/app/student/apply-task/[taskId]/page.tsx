"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";

interface Professor {
  name?: string;
  department?: string;
  profilePic?: string;
}

interface Task {
  _id: string;
  title: string;
  description: string;
  credits?: number;
  applicationDeadline?: string;
  createdBy?: Professor;
}

interface Student {
  name: string;
  department: string;
  year: number;
}

export default function ApplyTaskPage() {
  const params = useParams();

  const taskId =
    typeof params?.taskId === "string"
      ? params.taskId
      : Array.isArray(params?.taskId)
      ? params.taskId[0]
      : undefined;

  const [task, setTask] = useState<Task | null>(null);
  const [student, setStudent] = useState<Student>({
    name: "",
    department: "",
    year: 0,
  });

  const [formData, setFormData] = useState({
    proposal: "",
    portfolio: "",
    file: null as File | null,
  });

  const [loadingStudent, setLoadingStudent] = useState(true);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // FETCH TASK
  useEffect(() => {
    if (!taskId) return;

    const fetchTask = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/tasks/${taskId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        const data = await res.json();
        setTask(data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchTask();
  }, [taskId]);

  // FETCH STUDENT
  useEffect(() => {
    const fetchStudent = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/students/me", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        const data = await res.json();

        setStudent({
          name: data.name || "",
          department: data.department || "",
          year: data.year || 0,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingStudent(false);
      }
    };

    fetchStudent();
  }, []);

  // CHECK APPLIED
  useEffect(() => {
    if (!taskId) return;

    const checkApplied = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/applications/check/${taskId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        const data = await res.json();
        setAlreadyApplied(data.applied);
      } catch (err) {
        console.error(err);
      }
    };

    checkApplied();
  }, [taskId]);

  const handleSubmit = async () => {
    if (!task) return;
    if (!formData.proposal.trim()) return alert("Proposal required");

    const form = new FormData();
    form.append("taskId", task._id);
    form.append("proposal", formData.proposal);
    form.append("portfolio", formData.portfolio);

    if (formData.file) form.append("file", formData.file);

    const res = await fetch(
      "http://localhost:5000/api/applications/apply",
      {
        method: "POST",
        body: form,
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    if (res.ok) setAlreadyApplied(true);
  };

  if (!task)
    return (
      <div className="p-10 text-center text-gray-500">
        Loading task...
      </div>
    );

  const card =
    "backdrop-blur-xl bg-white/60 border border-white/40 shadow-xl rounded-3xl";

  const input =
    "w-full px-5 py-3 rounded-2xl border border-gray-200 bg-white/70 focus:outline-none focus:ring-2 focus:ring-blue-300";

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 flex justify-center py-10 px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`w-full max-w-3xl p-8 space-y-8 ${card}`}
      >
        <h1 className="text-3xl font-bold text-center text-gray-800">
          Apply for Task
        </h1>

      <div className={`p-6 space-y-4 ${card}`}>
  <div className="flex items-center justify-between border-b pb-3">
    <h2 className="font-semibold text-lg text-gray-800">
      📌 Task Details
    </h2>

    <span className="text-xs px-3 py-1 rounded-full bg-indigo-100 text-indigo-600 border border-indigo-200">
      {task.credits ?? "0"} Credits
    </span>
  </div>

  {/* Title */}
  <h1 className="text-2xl font-bold text-gray-900 leading-snug">
    {task.title}
  </h1>

  {/* Description */}
  <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 to-cyan-50 border border-indigo-100">
    <p className="text-gray-700 leading-relaxed whitespace-pre-line">
      {task.description}
    </p>
  </div>

  {/* Meta Info */}
  <div className="p-3 rounded-xl bg-white border border-gray-200 text-sm">
    <p className="text-gray-500">📅 Application Deadline</p>
    <p className="font-semibold text-gray-800">
      {task.applicationDeadline
        ? new Date(task.applicationDeadline).toDateString()
        : "Not Set"}
    </p>
  </div>

  {/* Professor Card (NO IMAGE → INITIALS AVATAR) */}
  {task.createdBy && (
    <div className="flex items-center gap-4 p-4 rounded-2xl border border-gray-200 bg-white shadow-sm">
      
      {/* Letter Avatar */}
      <div className="w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 text-white font-bold text-lg uppercase shadow">
        {task.createdBy.name?.charAt(0) || "P"}
      </div>

      <div>
        <p className="font-semibold text-gray-800">
          {task.createdBy.name}
        </p>
        <p className="text-sm text-gray-500">
          {task.createdBy.department}
        </p>
      </div>

      <span className="ml-auto text-xs px-3 py-1 rounded-full bg-emerald-100 text-emerald-600 border border-emerald-200">
        Mentor
      </span>
    </div>
  )}
</div>

        {/* STUDENT */}
        <div className={`p-6 space-y-3 ${card}`}>
          <h2 className="font-semibold border-b pb-2">
            Your Information
          </h2>

          <input className={input} disabled value={student.name} />
          <input className={input} disabled value={student.department} />
          <input className={input} disabled value={student.year} />
        </div>

        {/* FORM */}
        <div className={`p-6 space-y-4 ${card}`}>
          <h2 className="font-semibold border-b pb-2">
            Application Form
          </h2>

          <textarea
            className={input + " min-h-[120px]"}
            placeholder="Write your proposal..."
            value={formData.proposal}
            onChange={(e) =>
              setFormData({ ...formData, proposal: e.target.value })
            }
          />

          <input
            className={input}
            placeholder="Portfolio (GitHub / LinkedIn optional)"
            value={formData.portfolio}
            onChange={(e) =>
              setFormData({ ...formData, portfolio: e.target.value })
            }
          />

          {/* DRAG & DROP ZONE */}
          <div
            onDragEnter={() => setDragActive(true)}
            onDragLeave={() => setDragActive(false)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const file = e.dataTransfer.files?.[0];
              if (file)
                setFormData({ ...formData, file });
            }}
            className={`border-2 border-dashed rounded-2xl p-6 text-center transition ${
              dragActive
                ? "border-blue-400 bg-blue-50"
                : "border-gray-300 bg-white/50"
            }`}
          >
            <input
              type="file"
              id="resume"
              className="hidden"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  file: e.target.files?.[0] || null,
                })
              }
            />

            <label htmlFor="resume" className="cursor-pointer">
              📎 Drag & Drop or Click to Upload Resume
            </label>
          </div>

          {/* FILE PREVIEW */}
          {formData.file && (
            <div className="flex items-center justify-between p-3 border rounded-2xl bg-white shadow-sm">
              <div>
                📄 {formData.file.name}
                <p className="text-xs text-gray-500">
                  {(formData.file.size / 1024).toFixed(1)} KB
                </p>
              </div>

              <button
                className="text-red-500 text-sm"
                onClick={() =>
                  setFormData({ ...formData, file: null })
                }
              >
                Remove
              </button>
            </div>
          )}
        </div>

        {/* BUTTON */}
        <button
          onClick={handleSubmit}
          disabled={alreadyApplied}
          className={`w-full py-4 rounded-2xl font-semibold transition border ${
            alreadyApplied
              ? "bg-gray-300 text-gray-600"
              : "bg-gradient-to-r from-indigo-500 to-cyan-500 text-white hover:scale-105"
          }`}
        >
          {alreadyApplied ? "Already Applied" : "Submit Application"}
        </button>
      </motion.div>
    </div>
  );
}