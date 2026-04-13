"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import axios from "axios";

interface Step {
  _id?: string;
  title: string;
  completed: boolean;
}

export default function ProgressPage() {

  // ✅ FIX 1 — correct param name
  const { taskId } = useParams();

  const [steps, setSteps] = useState<Step[]>([]);
  const [newStep, setNewStep] = useState("");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (taskId) {
      fetchSteps();
    }
  }, [taskId]);

  // ===============================
  // FETCH STEPS
  // ===============================
  const fetchSteps = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/tasks/${taskId}/steps`,
        { withCredentials: true }
      );

      setSteps(res.data.steps);
      setProgress(res.data.progress);
    } catch (err) {
      console.error(err);
    }
  };

  // ===============================
  // ADD STEP (same logic)
  // ===============================
  const addStep = async () => {
    try {
      await axios.post(
        `http://localhost:5000/api/tasks/${taskId}/steps`,
        {
          title: newStep, // ✅ FIX variable name
        },
        { withCredentials: true }
      );

      setNewStep("");
      fetchSteps();
      alert("Step added!");
    } catch (err) {
      console.error(err);
    }
  };

  // ===============================
  // TOGGLE STEP
  // ===============================
  const toggleStep = async (stepId: string) => {
    try {
      await axios.patch(
        `http://localhost:5000/api/tasks/${taskId}/steps/${stepId}`,
        {},
        { withCredentials: true }
      );

      fetchSteps();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-3xl mx-auto mt-10">

      <h1 className="text-3xl font-bold mb-4">
        Project Progress
      </h1>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded h-4 mb-6">
        <div
          className="bg-green-500 h-4 rounded"
          style={{ width: `${progress}%` }}
        />
      </div>

      <p className="mb-6">{progress}% Completed</p>

      {/* Steps */}
      {steps.map((step) => (
        <div key={step._id} className="flex gap-3 mb-3">
          <input
            type="checkbox"
            checked={step.completed}
            onChange={() => toggleStep(step._id!)}
          />

          <p
            className={
              step.completed
                ? "line-through text-gray-400"
                : ""
            }
          >
            {step.title}
          </p>
        </div>
      ))}

      {/* Add Step */}
      <div className="flex gap-2 mt-6">
        <input
          value={newStep}
          onChange={(e) => setNewStep(e.target.value)}
          placeholder="Add step like Notion..."
          className="border p-2 flex-1 rounded"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addStep();
            }
          }}
        />

        <button
          onClick={addStep}
          className="bg-blue-600 text-white px-4 rounded"
        >
          Add
        </button>
      </div>

    </div>
  );
}