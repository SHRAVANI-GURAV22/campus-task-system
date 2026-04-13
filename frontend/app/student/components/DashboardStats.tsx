"use client";

import React from "react";
import { motion } from "framer-motion";

interface Task {
  _id: string;
  title: string;
  credits?: number;
  progress?: number;
  status?: string;
}

interface Props {
  tasks?: Task[] | null;
}

export default function Dashboard({ tasks }: Props) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];

  const totalCredits = safeTasks.reduce(
    (sum, t) => sum + (t.credits || 0),
    0
  );

  const completedTasks = safeTasks.filter(
    (t) => (t.progress || 0) === 100
  ).length;

  const activeTask = safeTasks.find(
    (t) => (t.progress || 0) > 0 && (t.progress || 0) < 100
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-blue-50 p-6">

      {/* BACKGROUND BLOBS */}
      <div className="absolute top-[-80px] left-[-80px] w-72 h-72 bg-indigo-300 rounded-full blur-3xl opacity-30 animate-pulse" />
      <div className="absolute bottom-[-100px] right-[-80px] w-72 h-72 bg-blue-300 rounded-full blur-3xl opacity-30 animate-pulse" />

      <div className="relative space-y-10">

        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center"
        >
          <div>
            <h1 className="text-4xl font-bold text-gray-800">
              Welcome Back 👋
            </h1>
            <p className="text-base text-gray-500 mt-1">
              Your learning journey continues here
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-5 py-2 rounded-xl bg-black text-white text-base shadow"
          >
            + View Tasks
          </motion.button>
        </motion.div>

        {/* ACTIVE TASK */}
        {activeTask && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white p-6 rounded-2xl shadow-lg"
          >
            <p className="text-sm opacity-80">Active Task</p>

            <h2 className="text-2xl font-semibold mt-1">
              {activeTask.title}
            </h2>

            <div className="mt-4 bg-white/20 h-3 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${activeTask.progress ?? 0}%` }}
                transition={{ duration: 0.8 }}
                className="bg-white h-3 rounded-full"
              />
            </div>

            <p className="text-base mt-2">
              {activeTask.progress ?? 0}% completed
            </p>
          </motion.div>
        )}

        {/* STATS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

          <div className="bg-white/70 backdrop-blur-xl border p-6 rounded-2xl shadow-sm">
            <p className="text-sm text-gray-500">Total Tasks</p>
            <h3 className="text-3xl font-bold">{safeTasks.length}</h3>
          </div>

          <div className="bg-white/70 backdrop-blur-xl border p-6 rounded-2xl shadow-sm">
            <p className="text-sm text-gray-500">Completed</p>
            <h3 className="text-3xl font-bold text-green-600">
              {completedTasks}
            </h3>
          </div>

          <div className="bg-white/70 backdrop-blur-xl border p-6 rounded-2xl shadow-sm">
            <p className="text-sm text-gray-500">Total Credits</p>
            <h3 className="text-3xl font-bold text-indigo-600">
              {totalCredits}
            </h3>
          </div>

        </div>

        {/* TASK LIST */}
        <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow border p-6">
          <h2 className="text-xl font-semibold mb-5">
            Your Tasks
          </h2>

          <div className="space-y-4">
            {safeTasks.slice(0, 5).map((task, i) => (
              <motion.div
                key={task._id}
                whileHover={{ scale: 1.01 }}
                className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition"
              >
                <div>
                  <p className="text-base font-medium">
                    {task.title}
                  </p>
                  <p className="text-sm text-gray-500">
                    {task.progress ?? 0}% completed
                  </p>
                </div>

                <div className="w-32 bg-gray-200 h-3 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${task.progress ?? 0}%` }}
                    transition={{ duration: 0.7 }}
                    className="bg-indigo-500 h-3 rounded-full"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}