"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Paperclip, Send } from "lucide-react";

export default function ChatPanel({ taskId }: { taskId: string }) {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);

  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("token")
      : null;

  /* ================= FETCH CHAT ================= */

  const fetchChat = async () => {
    const res = await axios.get(
      `http://localhost:5000/api/chat/${taskId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    setMessages(res.data || []);
  };

  useEffect(() => {
    if (taskId) fetchChat();
  }, [taskId]);

  /* ================= AUTO SCROLL ================= */

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* ================= SEND MESSAGE ================= */

  const sendMessage = async () => {
    if (!input && !file) return;

    const formData = new FormData();
    formData.append("taskId", taskId);
    formData.append("message", input);

    if (file) formData.append("file", file);

    const res = await axios.post(
      "http://localhost:5000/api/chat",
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    setMessages((prev) => [...prev, res.data]);
    setInput("");
    setFile(null);
  };

  /* ======================================================
        UI
  ====================================================== */

  return (
    <div className="w-[360px] flex flex-col bg-white h-full border-l">

      {/* ================= HEADER ================= */}

      <div className="px-5 py-4 border-b flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">
          💬
        </div>

        <div>
          <p className="font-semibold">Task Discussion</p>
          <p className="text-xs text-gray-500">
            Collaborate with Teacher
          </p>
        </div>
      </div>

      {/* ================= MESSAGES ================= */}

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-gray-50">

        {messages.map((m, i) => {
          const isTeacher = m.senderRole === "teacher";

          return (
            <div
              key={i}
              className={`flex ${
                isTeacher ? "justify-start" : "justify-end"
              }`}
            >
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-3 shadow-sm
                ${
                  isTeacher
                    ? "bg-white text-gray-800"
                    : "bg-indigo-600 text-white"
                }`}
              >
                <p className="text-xs opacity-60 mb-1">
                  {m.senderName}
                </p>

                {m.message && (
                  <p className="text-sm">{m.message}</p>
                )}

                {m.file && (
                  <a
                    href={`http://localhost:5000/uploads/${m.file}`}
                    target="_blank"
                    className="block mt-2 text-xs underline"
                  >
                    📎 View Attachment
                  </a>
                )}
              </div>
            </div>
          );
        })}

        <div ref={bottomRef} />
      </div>

      {/* ================= INPUT BAR ================= */}

      <div className="border-t p-3 bg-white">

        {file && (
          <div className="text-xs text-gray-500 mb-2">
            Attached: {file.name}
          </div>
        )}

        <div className="flex items-center gap-2">

          {/* FILE BUTTON */}
          <label className="cursor-pointer p-2 hover:bg-gray-100 rounded-lg">
            <Paperclip size={18} />
            <input
              type="file"
              hidden
              onChange={(e) =>
                setFile(e.target.files?.[0] || null)
              }
            />
          </label>

          {/* INPUT */}
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Message..."
            className="flex-1 border rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            onKeyDown={(e) =>
              e.key === "Enter" && sendMessage()
            }
          />

          {/* SEND */}
          <button
            onClick={sendMessage}
            className="bg-indigo-600 text-white p-2 rounded-full hover:bg-indigo-700 transition"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}