"use client";

import { useEffect, useState } from "react";
import axios from "axios";

type Task = {
  _id: string;
  title: string;
  description: string;
  credits: number;
  dueDate?: string;
  time?: string;
  file?: string;
};

export default function MyTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [credits, setCredits] = useState<number>(0);

  // ✅ FETCH ONLY MY TASKS
  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get<Task[]>(
        "http://localhost:5000/api/tasks/mytasks",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setTasks(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // ✅ DELETE TASK
  const deleteTask = async (id: string) => {
    try {
      const token = localStorage.getItem("token");

      await axios.delete(`http://localhost:5000/api/tasks/delete/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchTasks();
    } catch (error) {
      console.log(error);
    }
  };

  // EDIT START
  const startEdit = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setCredits(task.credits);
  };

  // ✅ UPDATE TASK
  const updateTask = async () => {
    if (!editingTask) return;

    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/tasks/update/${editingTask._id}`,
        {
          title,
          description,
          credits,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setEditingTask(null);
      fetchTasks();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="space-y-8 p-4">

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white shadow rounded-xl p-6 text-center">
          <p className="text-gray-500">Total Tasks</p>
          <h2 className="text-3xl font-bold">{tasks.length}</h2>
        </div>

        <div className="bg-blue-50 shadow rounded-xl p-6 text-center">
          <p className="text-gray-500">Total Credits</p>
          <h2 className="text-3xl font-bold text-blue-600">
            {tasks.reduce((sum, t) => sum + (t.credits || 0), 0)}
          </h2>
        </div>

        <div className="bg-green-50 shadow rounded-xl p-6 text-center">
          <p className="text-gray-500">Average Credits</p>
          <h2 className="text-3xl font-bold text-green-600">
            {tasks.length
              ? Math.round(
                  tasks.reduce((sum, t) => sum + (t.credits || 0), 0) /
                    tasks.length
                )
              : 0}
          </h2>
        </div>
      </div>

      {/* Tasks Table */}
      <div className="bg-white shadow rounded-xl p-6 overflow-x-auto">
        <h2 className="text-xl font-semibold mb-4 text-center">
          My Posted Tasks
        </h2>

        <table className="min-w-full border border-gray-300 text-center">
          <thead className="bg-gray-100 border-b border-gray-300">
            <tr>
              <th className="py-2 px-4 border-r">Title</th>
              <th className="py-2 px-4 border-r">Description</th>
              <th className="py-2 px-4 border-r">Credits</th>
              <th className="py-2 px-4 border-r">Due Date</th>
              <th className="py-2 px-4 border-r">File</th>
              <th className="py-2 px-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {tasks.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-4 text-gray-400">
                  No tasks found.
                </td>
              </tr>
            ) : (
              tasks.map((task) => (
                <tr key={task._id} className="border-b hover:bg-gray-50">
                  <td className="py-2 px-4 border-r">{task.title}</td>
                  <td className="py-2 px-4 border-r">{task.description}</td>
                  <td className="py-2 px-4 border-r">{task.credits}</td>
                  <td className="py-2 px-4 border-r">
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString()
                      : "Not Set"}{" "}
                    {task.time || ""}
                  </td>
                  <td className="py-2 px-4 border-r">
                    {task.file && (
                      <a
                        href={`http://localhost:5000/uploads/${task.file}`}
                        target="_blank"
                        className="text-blue-600 underline"
                      >
                        View
                      </a>
                    )}
                  </td>
                  <td className="py-2 px-4 flex justify-center gap-2">
                    <button
                      onClick={() => startEdit(task)}
                      className="bg-blue-500 text-white px-3 py-1 rounded"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteTask(task._id)}
                      className="bg-red-500 text-white px-3 py-1 rounded"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editingTask && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-xl w-full max-w-md space-y-4">
            <h2 className="text-lg font-semibold">Edit Task</h2>

            <input
              className="border p-2 w-full rounded"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <textarea
              className="border p-2 w-full rounded"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <input
              type="number"
              className="border p-2 w-full rounded"
              value={credits}
              onChange={(e) => setCredits(Number(e.target.value))}
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditingTask(null)}
                className="px-4 py-2 border rounded"
              >
                Cancel
              </button>

              <button
                onClick={updateTask}
                className="px-4 py-2 bg-blue-600 text-white rounded"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}