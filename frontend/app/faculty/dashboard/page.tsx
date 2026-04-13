"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

// Import faculty-specific components
import CreateTask from "../components/CreateTask";
import MyTasks from "../components/MyTasks";
import Applicants from "../components/Applicants";
import CreditManagement from "../components/CreditManagement";

export default function FacultyDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("create");

  // Role protection
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "null");
    if (!storedUser || storedUser.role !== "faculty") {
      router.push("/login");
    } else {
      setUser(storedUser);
    }
  }, []);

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

          <li
            onClick={() => {
              localStorage.removeItem("user");
              localStorage.removeItem("token");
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
        {activeTab === "create" && <CreateTask />}
        {activeTab === "myTasks" && <MyTasks />}
        {activeTab === "applicants" && <Applicants />}
        {activeTab === "credits" && <CreditManagement />}
      </div>
    </div>
  );
}