const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);

// ================= SOCKET IO =================
const io = new Server(server, {
  cors: { origin: "http://localhost:3000" },
});

// make io accessible in controllers (VERY IMPORTANT)
app.set("io", io);

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());

// request logger
app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});

// ================= ROUTES =================
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/tasks", require("./routes/taskRoutes"));
app.use("/api/faculty", require("./routes/faculty"));
app.use("/api/students", require("./routes/student"));

app.use("/uploads", express.static("uploads"));

const applicationRoutes = require("./routes/applicationRoutes");
app.use("/api/applications", applicationRoutes);

app.use("/api/chat", require("./routes/chatRoutes"));
app.use("/api/submissions", require("./routes/submissionRoutes"));

// ================= SOCKET.IO LOGIC =================
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // ======================================================
  // CHAT SYSTEM (YOUR EXISTING LOGIC - KEEP SAME)
  // ======================================================
  socket.on("joinRoom", (taskId) => {
    socket.join(taskId);
    console.log("Joined room:", taskId);
  });

  socket.on("sendMessage", (data) => {
    io.to(data.taskId).emit("receiveMessage", data);
  });

  // ======================================================
  // NOTIFICATION SYSTEM (NEW - ADDED SAFELY)
  // ======================================================

  // user joins personal notification room
  socket.on("joinUserRoom", (userId) => {
    socket.join(userId);
    console.log("User joined notification room:", userId);
  });

  // optional manual emit from frontend (for testing)
  socket.on("sendNotification", (data) => {
    // data = { userId, title, message, type }

    io.to(data.userId).emit("receiveNotification", {
      title: data.title,
      message: data.message,
      type: data.type || "SYSTEM",
      createdAt: new Date(),
    });
  });

  // disconnect
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });

  socket.on("submissionUpdate", (data) => {
  io.to(data.studentId).emit("submissionNotification", data);
});
});

// ================= SERVER START =================
const PORT = process.env.PORT || 5000;
server.listen(PORT, () =>
  console.log(`Server running on port ${PORT}`)
);