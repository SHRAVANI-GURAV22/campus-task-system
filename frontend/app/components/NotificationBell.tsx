"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import { Bell } from "lucide-react";

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const userId = user?._id;

    if (!userId) return;

    // ================= FETCH OLD NOTIFICATIONS =================
    const fetchNotifications = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/notifications",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setNotifications(res.data);
      } catch (err) {
        console.log("Notification fetch error", err);
      }
    };

    fetchNotifications();

    // ================= SOCKET CONNECTION =================
    const socket = io("http://localhost:5000");

    // join personal room
    socket.emit("joinUserRoom", userId);

    // ================= REAL-TIME NOTIFICATIONS =================
    socket.on(`notification-${userId}`, (data) => {
      setNotifications((prev) => [data, ...prev]);
    });

    // OPTIONAL: if you have global submission updates
    socket.on("submissionNotification", (data) => {
      setNotifications((prev) => [data, ...prev]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="relative">
      {/* BELL ICON */}
      <button onClick={() => setOpen(!open)} className="relative">
        <Bell size={22} />

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1 rounded-full">
            {unreadCount}
          </span>
        )}
      </button>

      {/* DROPDOWN */}
      {open && (
        <div className="absolute right-0 mt-3 w-80 bg-white shadow-xl rounded-xl border p-3 z-50">
          <h3 className="font-semibold mb-2">Notifications</h3>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="text-sm text-gray-500">No notifications</p>
            ) : (
              notifications.map((n, i) => (
                <div
                  key={n._id || i}
                  className={`p-2 rounded-lg text-sm border ${
                    n.read ? "bg-gray-50" : "bg-indigo-50"
                  }`}
                >
                  <p className="font-medium">{n.title}</p>
                  <p className="text-gray-500 text-xs">{n.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}