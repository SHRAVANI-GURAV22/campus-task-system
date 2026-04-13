"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import CreateTask from "./CreateTask";
import MyTasks from "./MyTasks";
import Applicants from "./Applicants";
import CreditManagement from "./CreditManagement";
import axios from "axios";

export default function FacultyDashboard() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("create");
  const [tasks, setTasks] = useState([]);
  const [applicants, setApplicants] = useState([]);

  // ✅ Helper for auth headers
  const getAuthConfig = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // ✅ Check user & load tasks
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "null");

    if (!storedUser || storedUser.role !== "faculty") {
      router.push("/login");
    } else {
      setUser(storedUser);
      fetchTasks(); // ✅ no facultyId
    }
  }, []);

  // ✅ Fetch tasks created by logged-in faculty
  const fetchTasks = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/tasks/my",
        getAuthConfig()
      );
      setTasks(res.data);
    } catch (err) {
      console.error("Error fetching tasks:", err);
    }
  };

  // ✅ Fetch applicants for a task
  const fetchApplicants = async (taskId: string) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/tasks/${taskId}/applicants`,
        getAuthConfig()
      );
      setApplicants(res.data);
      setActiveTab("applicants");
    } catch (err) {
      console.error("Error fetching applicants:", err);
    }
  };

  // ✅ Assign credits
  const assignCredits = async (
    studentId: string,
    taskId: string,
    credits: number
  ) => {
    try {
      await axios.post(
        "http://localhost:5000/api/credits",
        { studentId, taskId, credits },
        getAuthConfig()
      );
      alert("Credits assigned!");
    } catch (err) {
      console.error("Error assigning credits:", err);
      alert("Error assigning credits");
    }
  };

  if (!user) return null;

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg p-6 flex flex-col">
        <h2 className="text-2xl font-bold mb-6">Faculty Panel</h2>

        <ul className="flex flex-col gap-4">
          {[
            { id: "create", label: "Create Task" },
            { id: "myTasks", label: "My Posted Tasks" },
            { id: "applicants", label: "Applicants" },
            { id: "credits", label: "Credit Management" },
          ].map((item) => (
            <li
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`cursor-pointer p-2 rounded transition-colors ${
                activeTab === item.id
                  ? "bg-blue-200 font-semibold"
                  : "hover:bg-blue-100"
              }`}
            >
              {item.label}
            </li>
          ))}

          {/* Logout */}
          <li
            onClick={() => {
              localStorage.removeItem("user");
              localStorage.removeItem("token");
              window.dispatchEvent(new Event("storageUpdate"));
              router.push("/login");
            }}
            className="cursor-pointer p-2 rounded hover:bg-red-100 text-red-600 mt-4"
          >
            Logout
          </li>
        </ul>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8">
        {activeTab === "create" && (
          <CreateTask fetchTasks={fetchTasks} />
        )}

        {activeTab === "myTasks" && (
          <MyTasks tasks={tasks} fetchApplicants={fetchApplicants} />
        )}

        {activeTab === "applicants" && (
          <Applicants applicants={applicants} />
        )}

        {activeTab === "credits" && (
          <CreditManagement
            tasks={tasks}
            assignCredits={assignCredits}
          />
        )}
      </div>
    </div>
  );
}