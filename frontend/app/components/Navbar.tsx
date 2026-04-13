"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [hydrated, setHydrated] = useState(false);

  // ✅ load user from localStorage
  const updateUser = () => {
    const storedUser = localStorage.getItem("user");
    setUser(storedUser ? JSON.parse(storedUser) : null);
  };

  useEffect(() => {
    setHydrated(true);
    updateUser();

    window.addEventListener("storageUpdate", updateUser);

    return () =>
      window.removeEventListener("storageUpdate", updateUser);
  }, []);

  // ✅ logout handler
  const handleLogout = () => {
    localStorage.clear();
    window.dispatchEvent(new Event("storageUpdate"));
    router.push("/login");
  };

  // ✅ dashboard redirect based on role
  const handleDashboard = () => {
    if (!user?.role) return;
    router.push(`/${user.role}/dashboard`);
  };

  // avoid hydration mismatch
  if (!hydrated) return null;

  return (
    <nav className="sticky top-0 z-50 bg-white border-b shadow-sm">
      <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">

        {/* ================= LOGO ================= */}
        <div
          onClick={() => router.push("/")}
          className="cursor-pointer relative h-12 w-40"
        >
          <Image
            src="/logo.jpeg"
            alt="CampusFlow Logo"
            fill
            className="object-contain"
            priority
          />
        </div>

        {/* ================= NAV LINKS ================= */}
        <div className="flex items-center gap-6 text-sm text-gray-600">

          {/* Home */}
          <span
            onClick={() => router.push("/")}
            className="cursor-pointer hover:text-blue-600 transition"
          >
            Home
          </span>

          {/* 🔔 NOTIFICATION BELL (GLOBAL) */}
          {user && <NotificationBell />}

          {/* ================= AUTH STATE ================= */}
          {!user ? (
            <>
              <span
                onClick={() => router.push("/login")}
                className="cursor-pointer hover:text-blue-600"
              >
                Login
              </span>

              <button
                onClick={() => router.push("/register")}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
              >
                Register
              </button>
            </>
          ) : (
            <>
              {/* USER BADGE */}
              <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-full">
                <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <span className="text-gray-800 text-sm">
                  {user.name}
                </span>
              </div>

              {/* DASHBOARD */}
              <span
                onClick={handleDashboard}
                className="cursor-pointer hover:text-blue-600"
              >
                Dashboard
              </span>

              {/* LOGOUT */}
              <span
                onClick={handleLogout}
                className="cursor-pointer text-red-500 hover:text-red-600"
              >
                Logout
              </span>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}