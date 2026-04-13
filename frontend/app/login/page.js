"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      });

      // Store token and user in localStorage
      localStorage.setItem("token", res.data.token);
      console.log("LOGIN RESPONSE:", res.data);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      // Dispatch custom event so Navbar updates
      window.dispatchEvent(new Event("storageUpdate"));

      alert("Login Successful");

      // Redirect based on role
      const userRole = res.data.user.role;
      if (userRole === "student") router.push("/student/dashboard");
      else if (userRole === "faculty") router.push("/faculty/dashboard");
      else if (userRole === "admin") router.push("/admin/dashboard");
      else router.push("/"); // fallback
    } catch (err) {
      console.log(err.response?.data);
      alert(err.response?.data?.message || "Login Failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl grid md:grid-cols-2 overflow-hidden">
        {/* LEFT SIDE LOGIN FORM */}
        <div className="p-12 flex flex-col justify-center">
          <h1 className="text-4xl font-bold mb-3">Welcome Back!</h1>
          <p className="text-gray-500 mb-8">Please enter login details below</p>

          <div className="mb-4">
            <label className="text-sm font-medium">Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full mt-2 p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="mb-6">
            <label className="text-sm font-medium">Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              className="w-full mt-2 p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            onClick={login}
            className="w-full bg-gradient-to-r from-emerald-400 to-blue-500 text-white py-3 rounded-xl font-semibold hover:opacity-90 transition"
          >
            Sign in
          </button>

          {/* SIGN UP PROMPT */}
          <p className="mt-6 text-center text-gray-500 text-sm">
            Don't have an account?{" "}
            <span
              onClick={() => router.push("/register")}
              className="font-medium underline cursor-pointer hover:text-gray-700"
            >
              Sign Up
            </span>
          </p>
        </div>

        {/* RIGHT SIDE ILLUSTRATION */}
        <div className="hidden md:flex flex-col justify-center items-center bg-gradient-to-br from-indigo-400 to-purple-500 text-white p-10 relative">
          <img
            src="login.png"
            className="w-72 mb-8"
          />
          <p className="text-center text-lg opacity-90">
            Manage your tasks in an easy and more efficient way with SkillLink...
          </p>
        </div>
      </div>
    </div>
  );
}