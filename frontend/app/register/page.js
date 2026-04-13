"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");

  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");

  const register = async () => {
    try {
      if (!name || !email || !password || !role || !department) {
        alert("Please fill all required fields!");
        return;
      }

      if (role === "student" && !year) {
        alert("Please select your year!");
        return;
      }

      await axios.post("http://localhost:5000/api/auth/register", {
        name,
        email,
        password,
        role,
        department, // Department is now always sent
        year: role === "student" ? year : undefined, // Year only for students
      });

      alert("Registration Successful");
      router.push("/login");
    } catch {
      alert("Registration Failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl shadow-emerald-400/40 p-8 space-y-6 relative">
        
        <h2 className="text-3xl font-bold text-center text-gray-800">Create Account</h2>

        <input
          type="text"
          placeholder="Full Name"
          className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 transition placeholder-gray-400"
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="email"
          placeholder="Email"
          className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 transition placeholder-gray-400"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 transition placeholder-gray-400"
          onChange={(e) => setPassword(e.target.value)}
        />

        {/* ROLE */}
        <select
          className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="student">Student</option>
          <option value="faculty">Faculty</option>
        </select>

        {/* DEPARTMENT */}
        <select
          className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
        >
          <option value="">Select Department</option>
          <option value="AI and DS">AI and DS</option>
          <option value="CS">CS</option>
          <option value="IT">IT</option>
          <option value="ENTC">ENTC</option>
        </select>

        {/* ONLY STUDENTS: YEAR */}
        {role === "student" && (
          <select
            className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          >
            <option value="">Select Year</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
          </select>
        )}

        <button
          onClick={register}
          className="w-full bg-gradient-to-r from-emerald-400 via-teal-500 to-blue-500 text-white font-semibold py-3 rounded-xl shadow-lg hover:scale-105 hover:shadow-2xl transition transform duration-300"
        >
          Register
        </button>
      </div>
    </div>
  );
}