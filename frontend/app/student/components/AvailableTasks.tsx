"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

/* ================= TYPES ================= */

interface Creator {
  name?: string;
  profilePic?: string;
}

interface Task {
  _id: string;
  title: string;
  description: string;
  credits?: number;
  taskDeadline?: string;
  applicationDeadline?: string;
  createdBy?: Creator;
}

interface AvailableTasksProps {
  tasks?: Task[] | null;
}

/* ================= DATE FORMAT ================= */

const formatDate = (date?: string) => {
  if (!date) return "Not Set";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/* ================= ANIMATION ================= */

const cardVariants = {
  offscreen: { y: 60, opacity: 0 },
  onscreen: {
    y: 0,
    opacity: 1,
    transition: { type: "spring", duration: 0.6 },
  },
};

/* ================= COMPONENT ================= */

export default function AvailableTasks({ tasks }: AvailableTasksProps) {
  const router = useRouter();

  const safeTasks = Array.isArray(tasks) ? tasks : [];

  const handleApply = (task: Task) => {
    router.push(`/student/apply-task/${task._id}`);
  };

  return (
    <div className="px-6 py-10">
      <h2 className="text-3xl font-bold text-gray-800 mb-10 text-center">
        Explore Campus Tasks
      </h2>

      {safeTasks.length === 0 ? (
        <p className="text-center text-gray-500">
          No tasks available
        </p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {safeTasks.map((task, i) => {
            const creator =
              task.createdBy || { name: "Unknown", profilePic: "" };

            return (
              <motion.div
                key={task._id}
                initial="offscreen"
                whileInView="onscreen"
                viewport={{ once: true }}
                variants={cardVariants}
                className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-6 flex flex-col justify-between group"
              >
                {/* TITLE */}
                <div>
                  <h3 className="text-xl font-semibold text-gray-800 group-hover:text-emerald-500 transition">
                    {task.title}
                  </h3>

                  <p className="text-gray-600 mt-3 text-sm line-clamp-3">
                    {task.description}
                  </p>

                  {/* CREDIT BADGE */}
                  <div className="mt-4 inline-block bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-sm font-medium">
                    ⭐ {task.credits ?? "N/A"} Credits
                  </div>

                  {/* DEADLINES */}
                  <div className="mt-5 space-y-1 text-sm text-gray-500">
                    <p>
                      ⏰ Task Deadline:{" "}
                      <span className="font-medium text-gray-700">
                        {formatDate(task.taskDeadline)}
                      </span>
                    </p>

                    <p>
                      📅 Apply Before:{" "}
                      <span className="font-medium text-gray-700">
                        {formatDate(task.applicationDeadline)}
                      </span>
                    </p>
                  </div>

                  {/* CREATOR */}
                  <div className="flex items-center gap-3 mt-6">
                    {creator.profilePic ? (
                      <img
                        src={creator.profilePic}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-emerald-400 to-blue-500 text-white flex items-center justify-center font-bold">
                        {creator.name?.charAt(0) || "?"}
                      </div>
                    )}

                    <span className="font-semibold text-blue-600">
                      {creator.name}
                    </span>
                  </div>
                </div>

                {/* APPLY BUTTON */}
                <button
                  onClick={() => handleApply(task)}
                  className="mt-8 bg-gradient-to-r from-emerald-400 to-blue-500 text-white py-3 rounded-full font-semibold shadow-md hover:scale-105 hover:shadow-xl transition-transform duration-300"
                >
                  Apply Now →
                </button>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}