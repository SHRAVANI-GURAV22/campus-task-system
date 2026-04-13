"use client";

import { useEffect, useState } from "react";
import axios from "axios";

interface WalletItem {
  amount: number;
  type: "CREDIT" | "DEBIT";
  createdAt?: string;
}

interface User {
  name: string;
  email: string;
  role: string;
  credits: number;
  reputation: number;
  walletHistory: WalletItem[];
}

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/users/me",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUser(res.data);
    };

    fetchUser();
  }, []);

  if (!user) {
    return <div className="text-center py-20">Loading profile...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      
      {/* Profile Header */}
      <div className="bg-white shadow rounded-xl p-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{user.name}</h1>
          <p className="text-gray-500">{user.email}</p>

          <span className="mt-2 inline-block bg-indigo-100 text-indigo-600 px-3 py-1 rounded-full text-sm">
            {user.role.toUpperCase()}
          </span>
        </div>

        <button className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 transition">
          Edit Profile
        </button>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-3 gap-6">
        
        <div className="bg-white p-6 rounded-xl shadow">
          <h2 className="text-gray-500">Total Credits</h2>
          <p className="text-2xl font-bold text-indigo-600">
            {user.credits}
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow">
          <h2 className="text-gray-500">Reputation</h2>
          <p className="text-2xl font-bold text-indigo-600">
            {user.reputation} ⭐
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow">
          <h2 className="text-gray-500">Role</h2>
          <p className="text-2xl font-bold text-indigo-600">
            {user.role}
          </p>
        </div>
      </div>

      {/* Wallet History */}
      <div className="bg-white shadow rounded-xl p-6">
        <h2 className="text-xl font-bold mb-4">Wallet History</h2>

        {user.walletHistory?.length === 0 ? (
          <p className="text-gray-500">No transactions yet.</p>
        ) : (
          <div className="space-y-3">
            {user.walletHistory.map((item, index) => (
              <div
                key={index}
                className="flex justify-between border-b pb-2"
              >
                <span
                  className={
                    item.type === "CREDIT"
                      ? "text-green-600 font-semibold"
                      : "text-red-600 font-semibold"
                  }
                >
                  {item.type}
                </span>
                <span>{item.amount} credits</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
