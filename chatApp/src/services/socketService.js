import { io } from "socket.io-client";

// Global socket variables
let socket = null;
let isConnected = false;

// Initialize socket connection
export const connectSocket = (userId) => {
  if (!socket) {
    socket = io("http://localhost:3000", {
      withCredentials: true,
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => {
      console.log("🚀 Connected to server:", socket.id);
      isConnected = true;

      // Join user's personal room
      if (userId) {
        socket.emit("join", userId);
        socket.emit("userOnline", { userId });
      }
    });

    socket.on("disconnect", () => {
      console.log("❌ Disconnected from server");
      isConnected = false;
      if (userId) {
        socket.emit("userOffline", { userId });
      }
    });

    socket.on("connect_error", (error) => {
      console.error("Connection error:", error);
    });
  }
  return socket;
};

// Send a message
export const sendMessage = (messageData) => {
  console.log("🚀 ~ sendMessage ~ messageData:", messageData);
  console.log("🚀 ~ sendMessage ~ socket:", socket);
  console.log("🚀 ~ sendMessage ~ isConnected:", isConnected);
  if (socket && isConnected) {
    socket.emit("sendMessage", messageData);
  }
};

// Listen for new messages
export const onNewMessage = (callback) => {
  if (socket) {
    socket.on("newMessage", callback);
  }
};

// Listen for message sent confirmation
export const onMessageSent = (callback) => {
  if (socket) {
    socket.on("messageSent", callback);
  }
};

// Send typing indicator
export const sendTyping = (receiverId, senderId, isTyping, chatId) => {
  if (socket && isConnected) {
    socket.emit("typing", {
      receiverId,
      senderId,
      isTyping,
      chatId, // Include chatId for better tracking in direct chats
    });
    console.log("Sending typing event:", {
      receiverId,
      senderId,
      isTyping,
      chatId,
    });
  }
};

// Listen for typing indicators
export const onUserTyping = (callback) => {
  if (socket) {
    socket.on("userTyping", callback);
  }
};

// Join a room (for user-specific messages)
export const joinRoom = (userId) => {
  if (socket && isConnected) {
    socket.emit("join", userId);
  }
};

// Disconnect socket
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    isConnected = false;
  }
};

// Remove all listeners
export const removeAllListeners = () => {
  if (socket) {
    socket.removeAllListeners();
  }
};

// Get connection status
export const getConnectionStatus = () => {
  return isConnected;
};

// Get socket instance
export const getSocket = () => {
  return socket;
};

// Listen for online users updates
export const onOnlineUsersUpdate = (callback) => {
  if (socket) {
    socket.on("onlineUsers", callback);
  }
};

// Manually update online status (useful for reconnecting or status changes)
export const updateOnlineStatus = (userId, isOnline = true) => {
  if (socket && isConnected && userId) {
    if (isOnline) {
      socket.emit("userOnline", { userId });
    } else {
      socket.emit("userOffline", { userId });
    }
  }
};

// This function was redundant with sendTyping so we're removing it
