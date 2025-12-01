import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.route.js";
import chatRoutes from "./routes/chat.route.js";
import connectDB from "./lib/connectDB.js";
import logger from "./lib/logger.js";
import notFoundHandler from "./lib/notFoundHandler.js";
import statusCodeHandler from "./lib/statusCodeHandler.js";
import cors from "cors";

dotenv.config();
const app = express();
const port = process.env.PORT || 3000;

// Create HTTP server
const server = createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:5173",
      "http://localhost:3000",
      "http://127.0.0.1:5173",
    ],
    credentials: true,
    methods: ["GET", "POST"],
  },
});

app.use(express.json({ limit: "50mb" })); // Increase limit for base64 images
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(cookieParser());
app.use(logger);

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:3000",
      "http://127.0.0.1:5173",
    ], // Support multiple origins
    credentials: true, // to allow cookies to be sent
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
      "Accept",
      "Origin",
    ],
    exposedHeaders: ["Set-Cookie"], // Expose Set-Cookie header
    optionsSuccessStatus: 200, // For legacy browser support
    preflightContinue: false, // Pass control to next handler
  })
);

app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);

//!error handler middleware
app.use(notFoundHandler);
app.use(statusCodeHandler);

// Online users tracking
const onlineUsers = new Set();

// Socket.io connection handling
io.on("connection", (socket) => {
  console.log("👤 User connected:", socket.id);
  let currentUserId = null;

  // Join user to their personal room
  socket.on("join", (userId) => {
    socket.join(userId);
    currentUserId = userId;
    console.log(`👤 User ${userId} joined room`);
  });

  // Handle user online status
  socket.on("userOnline", ({ userId }) => {
    if (userId) {
      currentUserId = userId;
      onlineUsers.add(userId);
      console.log(`👤 User ${userId} is online`);

      // Broadcast to all clients about online users
      io.emit("onlineUsers", Array.from(onlineUsers));
    }
  });

  // Handle user offline status
  socket.on("userOffline", ({ userId }) => {
    if (userId) {
      onlineUsers.delete(userId);
      console.log(`👤 User ${userId} is offline`);

      // Broadcast to all clients about online users
      io.emit("onlineUsers", Array.from(onlineUsers));
    }
  });

  // Handle sending messages
  socket.on("sendMessage", (messageData) => {
    console.log("📨 Message received:", messageData);

    // Send to receiver
    socket.to(messageData.receiver).emit("newMessage", messageData);

    // Send back to sender for confirmation
    socket.emit("messageSent", messageData);
  });

  // Handle typing indicators
  socket.on("typing", (data) => {
    socket.to(data.receiver).emit("userTyping", {
      sender: data.sender,
      isTyping: data.isTyping,
    });
  });

  // Handle disconnection
  socket.on("disconnect", () => {
    console.log("👤 User disconnected:", socket.id);

    if (currentUserId) {
      onlineUsers.delete(currentUserId);
      console.log(`👤 User ${currentUserId} is offline (disconnected)`);

      // Broadcast to all clients about online users
      io.emit("onlineUsers", Array.from(onlineUsers));
    }
  });
});

server.listen(port, () => {
  console.log(`server is running on port ${port}`);
  console.log(`Socket.IO server is ready! 🚀`);
  connectDB();
});
