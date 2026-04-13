"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { io, Socket } from "socket.io-client";
import { motion } from "framer-motion";
import ChatPanel from "@/app/components/ChatPanel";

/* ================= TYPES ================= */

interface Step {
  _id: string;
  title: string;
  completed: boolean;
}

interface Submission {
  _id: string;
  message?: string;
  file?: string;
  status: string;
  feedback?: string;
  createdAt: string;
}

interface Task {
  _id: string;
  title: string;
  description?: string;
  progress?: number;
  steps?: Step[];
  faculty?: {
    name: string;
  };
   files?: string[];
}

/* ================= COMPONENT ================= */

export default function TaskPage() {

  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  const [newStep, setNewStep] = useState("");

  const [submissionText, setSubmissionText] = useState("");
  const [submissionFiles, setSubmissionFiles] = useState<File[]>([]);

  const [socket, setSocket] = useState<Socket | null>(null);

  /* ================= FETCH TASKS ================= */

  const fetchTasks = async () => {
    const token = localStorage.getItem("token");

    const res = await axios.get(
      "http://localhost:5000/api/tasks/student/mytasks",
      { headers: { Authorization: `Bearer ${token}` } }
    );

    setTasks(res.data);

    if (selectedTask) {
      const updated = res.data.find(
        (t: Task) => t._id === selectedTask._id
      );
      if (updated) setSelectedTask(updated);
    }
  };

  /* ================= FETCH SUBMISSIONS ================= */

  
  const fetchSubmissions = async () => {
  if (!selectedTask) return;

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user")!);

  try {
    const res = await axios.get(
      `http://localhost:5000/api/submissions/task/${selectedTask._id}/student/${user._id}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    setSubmissions(res.data);
  } catch (err) {
    console.error("Fetch Submissions Error:", err);
  }
};

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    if (selectedTask) fetchSubmissions();
  }, [selectedTask]);

  useEffect(() => {
    const s = io("http://localhost:5000");
    setSocket(s);
    return () => s.disconnect();
  }, []);

  /* ================= STEP ACTIONS ================= */

  const addStep = async () => {
    if (!selectedTask || !newStep.trim()) return;

    const token = localStorage.getItem("token");

    await axios.post(
      `http://localhost:5000/api/tasks/${selectedTask._id}/steps`,
      { title: newStep },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    setNewStep("");
    fetchTasks();
  };

  const toggleStep = async (stepId: string) => {
    const token = localStorage.getItem("token");

    await axios.patch(
      `http://localhost:5000/api/tasks/${selectedTask?._id}/steps/${stepId}`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );

    fetchTasks();
  };

  const deleteStep = async (stepId: string) => {
    const token = localStorage.getItem("token");

    await axios.delete(
      `http://localhost:5000/api/tasks/${selectedTask?._id}/steps/${stepId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    fetchTasks();
  };

  /* ================= SUBMIT ================= */

  const submitTask = async () => {

    if (!submissionText.trim() && submissionFiles.length === 0) {
      alert("Add message or file before submitting.");
      return;
    }

    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user")!);

    const formData = new FormData();

    formData.append("taskId", selectedTask!._id);
    formData.append("studentId", user._id);
    formData.append("message", submissionText);

    if (submissionFiles.length > 0) {
      formData.append("file", submissionFiles[0]);
    }

    await axios.post(
      "http://localhost:5000/api/submissions/submit",
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    alert("Submitted for Review 🚀");

    setSubmissionText("");
    setSubmissionFiles([]);

    fetchTasks();
    fetchSubmissions();
  };

  /* ================= TASK LIST ================= */

  if (!selectedTask)
    return (
      <div className="p-10 bg-gray-50 min-h-screen">
        <h2 className="text-3xl font-bold mb-10">My Tasks</h2>

        <div className="grid lg:grid-cols-3 gap-8">
          {tasks.map((task) => (
            <motion.div
              key={task._id}
              whileHover={{ y: -5 }}
              onClick={() => setSelectedTask(task)}
              className="bg-white rounded-2xl shadow-md p-6 cursor-pointer"
            >
              <h3 className="font-semibold text-lg">{task.title}</h3>

              <p className="text-sm text-gray-500">
                Assigned by: {task.faculty?.name || "Professor"}
              </p>
{task.files?.length ? (
  <div className="mt-3 flex flex-wrap gap-2">
    {task.files.map((file, i) => (
      <a
        key={i}
        href={`http://localhost:5000/uploads/${file}`}
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs hover:bg-indigo-100"
      >
        📎 File {i + 1}
      </a>
    ))}
  </div>
) : null}

              <div className="mt-4">
                <div className="bg-gray-200 h-2 rounded-full">
                  <div
                    className="bg-indigo-500 h-2 rounded-full"
                    style={{ width: `${task.progress ?? 0}%` }}
                  />
                </div>
                <p className="text-sm mt-2 text-gray-500">
                  {task.progress ?? 0}% Completed
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );

  /* ================= WORKSPACE ================= */

  return (
    <div className="flex h-screen bg-gray-50">

      <div className="flex-1 overflow-y-auto p-10">

        <button
          onClick={() => setSelectedTask(null)}
          className="text-indigo-600 mb-6"
        >
          ← Back
        </button>

        <h1 className="text-3xl font-bold">{selectedTask.title}</h1>

        <p className="text-gray-500 mb-6">
          Faculty: {selectedTask.faculty?.name || "Professor"}
        </p>

        {/* ================= STEPS ================= */}

        <section className="bg-white p-6 rounded-2xl shadow mb-8">

          <h3 className="font-semibold mb-4">Task Steps</h3>

          <div className="flex gap-3 mb-6">
            <input
              value={newStep}
              onChange={(e) => setNewStep(e.target.value)}
              placeholder="Add your work step..."
              className="border p-2 rounded-lg w-full"
            />

            <button
              onClick={addStep}
              className="bg-indigo-600 text-white px-4 rounded-lg"
            >
              Add
            </button>
          </div>

          {selectedTask.steps?.map((step) => (
            <div
              key={step._id}
              className="border p-3 rounded mb-3 flex justify-between items-center"
            >
              <div>
                <input
                  type="checkbox"
                  checked={step.completed}
                  onChange={() => toggleStep(step._id)}
                />
                <span className="ml-2">{step.title}</span>
              </div>

              <button
                onClick={() => deleteStep(step._id)}
                className="text-red-500 font-bold"
              >
                ✕
              </button>
            </div>
          ))}
        </section>

        {/* ================= SUBMIT ================= */}

        <section className="bg-white p-6 rounded-2xl shadow">

          <textarea
            value={submissionText}
            onChange={(e) => setSubmissionText(e.target.value)}
            placeholder="Write submission notes..."
            className="border w-full p-3 rounded-lg mb-3"
          />

          <input
            type="file"
            onChange={(e) =>
              setSubmissionFiles(
                e.target.files ? Array.from(e.target.files) : []
              )
            }
          />

          <button
            onClick={submitTask}
            className="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg"
          >
            Submit for Review
          </button>
        </section>

        {/* ================= REVIEW HISTORY ================= */}

        {submissions.length > 0 && (
          <section className="bg-white p-6 rounded-2xl shadow mt-8">

            <h3 className="font-semibold mb-6 text-lg">
              Review History
            </h3>

            {submissions.map((sub, index) => (
              <div key={sub._id} className="border rounded-xl p-5 mb-5">

                <h4 className="font-semibold mb-2">
                  Review #{submissions.length - index}
                </h4>

                <p className="text-sm text-gray-500 mb-2">
                  {new Date(sub.createdAt).toLocaleString()}
                </p>

                {sub.message && <p>{sub.message}</p>}

                {sub.file && (
                  <a
                    href={`http://localhost:5000/uploads/${sub.file}`}
                    target="_blank"
                    className="text-indigo-600 underline"
                  >
                    View Submitted File
                  </a>
                )}

                <div className="mt-3">
                  <strong>Status:</strong>{" "}
                  {sub.status.replace("_", " ")}
                </div>

                {sub.feedback && (
                  <div className="mt-3 bg-gray-50 p-3 rounded">
                    <strong>Faculty Feedback:</strong>
                    <p>{sub.feedback}</p>
                  </div>
                )}

              </div>
            ))}
          </section>
        )}

      </div>

      <div className="w-[380px] border-l bg-white shadow-xl">
        <ChatPanel taskId={selectedTask._id} />
      </div>

    </div>
  );
}