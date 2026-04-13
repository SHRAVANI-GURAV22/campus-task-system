"use client";

import { useEffect, useState } from "react";
import AvailableTasks from "../components/AvailableTasks";
import TasksPage from "../components/TaskPage";
import DashboardStats from "../components/DashboardStats";

export default function StudentDashboardPage() {
  const [activePage, setActivePage] = useState<"stats" | "tasks" | "available">("stats");

  // Separate states
  const [myTasks, setMyTasks] = useState<any[]>([]);
  const [availableTasks, setAvailableTasks] = useState<any[]>([]);

  useEffect(() => {
    const token = localStorage.getItem("token");

    // Fetch My Tasks
    const fetchMyTasks = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/tasks/my-tasks", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setMyTasks(Array.isArray(data) ? data : []);
      } catch (err) {
        console.log("Error fetching My Tasks:", err);
      }
    };

    // Fetch Available Tasks
    const fetchAvailableTasks = async () => {
      try {
        const department = localStorage.getItem("department") || "";
        const res = await fetch(`http://localhost:5000/api/tasks/student?department=${department}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setAvailableTasks(Array.isArray(data) ? data : []);
      } catch (err) {
        console.log("Error fetching Available Tasks:", err);
      }
    };

    fetchMyTasks();
    fetchAvailableTasks();
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md p-6 flex flex-col">
        <h2 className="text-xl font-bold mb-6">Student Dashboard</h2>
        <nav className="flex flex-col gap-4">
          <button
            onClick={() => setActivePage("stats")}
            className={`py-2 px-3 text-left rounded hover:bg-blue-100 transition ${
              activePage === "stats" ? "bg-blue-100 font-semibold" : ""
            }`}
          >
            Dashboard Stats
          </button>
          <button
            onClick={() => setActivePage("tasks")}
            className={`py-2 px-3 text-left rounded hover:bg-blue-100 transition ${
              activePage === "tasks" ? "bg-blue-100 font-semibold" : ""
            }`}
          >
            My Tasks
          </button>
          <button
            onClick={() => setActivePage("available")}
            className={`py-2 px-3 text-left rounded hover:bg-blue-100 transition ${
              activePage === "available" ? "bg-blue-100 font-semibold" : ""
            }`}
          >
            Available Tasks
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-auto">
        {activePage === "stats" && <DashboardStats tasks={availableTasks} />}
        {activePage === "tasks" && <TasksPage tasks={myTasks} />}
        {activePage === "available" && <AvailableTasks tasks={availableTasks} />}
      </main>
    </div>
  );
}