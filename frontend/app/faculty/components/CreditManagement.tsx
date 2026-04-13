import { useState, useEffect } from "react";

export default function CreditManagement() {
  const [credits, setCredits] = useState([]); // initialize as empty array

  useEffect(() => {
    // Fetch credits from backend
    fetch("http://localhost:5000/api/faculty/credits")
      .then((res) => res.json())
      .then((data) => setCredits(data))
      .catch((err) => console.log(err));
  }, []);

  return (
    <div className="bg-white shadow-md rounded p-6">
      <h1 className="text-2xl font-bold mb-4">Credit Management</h1>
      {credits.length === 0 ? (
        <p>No credit records yet.</p>
      ) : (
        <ul>
          {credits.map((credit) => (
            <li key={credit._id}>
              {credit.studentName}: {credit.amount} credits
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}