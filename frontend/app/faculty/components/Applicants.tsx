"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Applicants() {
  const [applicants, setApplicants] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetch("http://localhost:5000/api/applications/all", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then((res) => res.json())
      .then((data) => setApplicants(data))
      .catch((err) => console.log(err));
  }, []);

  const approveApplicant = async (id: string) => {
    try {
      await fetch(`http://localhost:5000/api/applications/approve/${id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      alert("Applicant Approved");

      // ✅ Instead of reload, update state (better UX)
      setApplicants((prev) =>
        prev.map((app) =>
          app._id === id ? { ...app, status: "Approved" } : app
        )
      );
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="bg-white shadow-md rounded p-6">
      <h1 className="text-2xl font-bold mb-4">Task Applicants</h1>

      {applicants.length === 0 ? (
        <p>No applicants yet.</p>
      ) : (
        <table className="w-full border">
          <thead className="border-b bg-gray-100">
            <tr>
              <th className="p-2 text-left">Task</th>
              <th className="p-2 text-left">Student</th>
              <th className="p-2 text-left">Email</th>
              <th className="p-2 text-left">Portfolio</th>
              <th className="p-2 text-left">File</th>
              <th className="p-2 text-left">Status</th>
              <th className="p-2 text-left">Action</th>
            </tr>
          </thead>

          <tbody>
            {applicants.map((applicant: any) => (
              <tr key={applicant._id} className="border-b hover:bg-gray-50">
                
                <td className="p-2">
                  {applicant.taskId?.title || "N/A"}
                </td>

                <td className="p-2">{applicant.studentName}</td>

                <td className="p-2">{applicant.studentEmail}</td>

                <td className="p-2">
                  {applicant.portfolio ? (
                    <a
                      href={applicant.portfolio}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 underline"
                    >
                      Link
                    </a>
                  ) : (
                    "N/A"
                  )}
                </td>

                <td className="p-2">
                  {applicant.file ? (
                    <a
                      href={`http://localhost:5000/uploads/${applicant.file}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 underline"
                    >
                      Download
                    </a>
                  ) : (
                    "No File"
                  )}
                </td>

                <td className="p-2 font-semibold">
                  {applicant.status}
                </td>

                <td className="p-2">
                  
                  {/* PENDING */}
                  {applicant.status === "Pending" && (
                    <button
                      className="bg-green-600 text-white px-3 py-1 rounded"
                      onClick={() => approveApplicant(applicant._id)}
                    >
                      Approve
                    </button>
                  )}

                  {/* APPROVED */}
                  {applicant.status === "Approved" && (
                    <button
                      className="bg-purple-600 text-white px-3 py-1 rounded"
                      onClick={() =>
                        router.push(
                          `/faculty/progress/${applicant.taskId?._id}`
                        )
                      }
                    >
                      View Progress
                    </button>
                  )}

                  {/* SUBMITTED */}
                  {applicant.status === "Submitted" && (
                    <button
                      className="bg-indigo-600 text-white px-3 py-1 rounded"
                      onClick={() =>
                        router.push(
                          `/faculty/progress/${applicant.taskId?._id}`
                        )
                      }
                    >
                      View Submission
                    </button>
                  )}

                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}