"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import axios from "axios";

export default function FacultyProgressPage() {

  const params = useParams();
  const taskId = params?.taskId as string;

  const [students, setStudents] = useState<any[]>([]);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);

  /* ===================================================
        LOAD STUDENTS FOR TASK
  =================================================== */

  const fetchStudents = async () => {
    try {
      if (!taskId) return;

      setLoading(true);

      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://localhost:5000/api/submissions/task/${taskId}/students`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setStudents(res.data || []);
    } catch (err) {
      console.error("Student Load Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [taskId]);

  /* ===================================================
        OPEN STUDENT TIMELINE
  =================================================== */

  const openTimeline = async (studentId: string) => {
    try {
      setSelectedStudent(studentId);

      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://localhost:5000/api/submissions/task/${taskId}/student/${studentId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setTimeline(res.data || []);
    } catch (err) {
      console.error("Timeline Error:", err);
    }
  };

  /* ===================================================
        APPROVE SUBMISSION
  =================================================== */

  const approve = async (id: string) => {
    try {
      const token = localStorage.getItem("token");

      await axios.patch(
  `http://localhost:5000/api/submissions/approve/${id}`,
  {},
  { headers: { Authorization: `Bearer ${token}` } }
);
      openTimeline(selectedStudent!);
    } catch (err) {
      console.error("Approve Error:", err);
    }
  };

  /* ===================================================
        REQUEST CHANGES
  =================================================== */

  const requestChanges = async (id: string) => {
    try {
      const token = localStorage.getItem("token");

      await axios.patch(
  `http://localhost:5000/api/submissions/review/${id}`,
  { feedback },
  { headers: { Authorization: `Bearer ${token}` } }
);
      setFeedback("");
      openTimeline(selectedStudent!);
    } catch (err) {
      console.error("Review Error:", err);
    }
  };

  /* ===================================================
        VIEW 1 — STUDENTS LIST
  =================================================== */

  if (!selectedStudent)
    return (
      <div className="p-10 max-w-5xl mx-auto">

        <h1 className="text-3xl font-bold mb-8">
          Task Submissions
        </h1>

        {loading && <p>Loading students...</p>}

        {!loading && students.length === 0 && (
          <p className="text-gray-500">
            No submissions yet for this task.
          </p>
        )}

        {students.map((s) => (
          <div
            key={s.studentId}
            className="bg-white border rounded-xl p-6 mb-4 flex justify-between items-center shadow-sm"
          >
            <div>
              <p className="font-semibold text-lg">
                {s.studentName || "Student"}
              </p>

              <p className="text-gray-500 text-sm">
                {s.email}
              </p>

              <p className="text-sm mt-1">
                Status:{" "}
                <span className="font-medium">
                  {s.status}
                </span>
              </p>
            </div>

            <button
              onClick={() => openTimeline(s.studentId)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg"
            >
              View Progress
            </button>
          </div>
        ))}
      </div>
    );

  /* ===================================================
        VIEW 2 — STUDENT TIMELINE
  =================================================== */

  return (
    <div className="p-10 max-w-4xl mx-auto">

      <button
        onClick={() => {
          setSelectedStudent(null);
          setTimeline([]);
        }}
        className="mb-8 text-indigo-600 font-medium"
      >
        ← Back to Students
      </button>

      <h2 className="text-2xl font-bold mb-6">
        Submission Timeline
      </h2>

      {timeline.length === 0 && (
        <p className="text-gray-500">
          No submissions found.
        </p>
      )}

      {timeline.map((t, i) => (
        <div
          key={t._id}
          className="bg-white border rounded-xl p-6 mb-6 shadow-sm"
        >

          <h3 className="font-semibold mb-2">
            Submission #{i + 1}
          </h3>

          <p className="mb-3">{t.message}</p>

          {t.file && (
            <a
              href={`http://localhost:5000/uploads/${t.file}`}
              target="_blank"
              className="text-blue-600 underline block mb-3"
            >
              View Uploaded File
            </a>
          )}

          <p className="mb-2">
            Status:{" "}
            <span className="font-medium">
              {t.status}
            </span>
          </p>

          {t.feedback && (
            <p className="text-red-600 mb-3">
              Feedback: {t.feedback}
            </p>
          )}

          <textarea
            className="border w-full p-3 rounded-lg"
            placeholder="Write feedback..."
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
          />

          <div className="flex gap-3 mt-4">
            <button
              onClick={() => requestChanges(t._id)}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
            >
              Request Changes
            </button>

            <button
              onClick={() => approve(t._id)}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
            >
              Final Approve
            </button>
          </div>

        </div>
      ))}
    </div>
  );
}