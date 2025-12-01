import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL;

// Async thunks for chat operations
export const createOrGetChat = createAsyncThunk(
  "chat/createOrGet",
  async ({ participantId }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${BASE_URL}/api/chat`,
        { participantId },
        { withCredentials: true }
      );
      return response.data;
    } catch (error) {
      console.log("🚀 ~ error:", error);
      return rejectWithValue(
        error.response?.data || {
          success: false,
          message: "Failed to create/get chat",
        }
      );
    }
  }
);

export const getUserChats = createAsyncThunk(
  "chat/getUserChats",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${BASE_URL}/api/chat`, {
        withCredentials: true,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          success: false,
          message: "Failed to fetch chats",
        }
      );
    }
  }
);

export const getChatMessages = createAsyncThunk(
  "chat/getChatMessages",
  async (chatId, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/chat/${chatId}/messages`,
        { withCredentials: true }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          success: false,
          message: "Failed to fetch messages",
        }
      );
    }
  }
);

export const sendMessage = createAsyncThunk(
  "chat/sendMessage",
  async ({ chatId, messageData }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${BASE_URL}/api/chat/${chatId}/messages`,
        messageData,
        { withCredentials: true }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          success: false,
          message: "Failed to send message",
        }
      );
    }
  }
);

export const deleteMessage = createAsyncThunk(
  "chat/deleteMessage",
  async ({ chatId, messageId }, { rejectWithValue }) => {
    try {
      const response = await axios.delete(
        `${BASE_URL}/api/chat/${chatId}/messages/${messageId}`,
        { withCredentials: true }
      );
      return { ...response.data, messageId, chatId };
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          success: false,
          message: "Failed to delete message",
        }
      );
    }
  }
);

export const markMessagesAsRead = createAsyncThunk(
  "chat/markMessagesAsRead",
  async (chatId, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${BASE_URL}/api/chat/${chatId}/read`,
        {},
        { withCredentials: true }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          success: false,
          message: "Failed to mark messages as read",
        }
      );
    }
  }
);

export const getAvailableUsers = createAsyncThunk(
  "chat/getAvailableUsers",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${BASE_URL}/api/chat/available-users`, {
        withCredentials: true,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          success: false,
          message: "Failed to fetch available users",
        }
      );
    }
  }
);

const chatSlice = createSlice({
  name: "chat",
  initialState: {
    // Chat list
    chats: [],

    // Available users (users without existing chats)
    availableUsers: [],

    // Current active chat
    activeChat: null,
    activeChatMessages: [],

    // Socket connection
    socketConnected: false,

    // Loading states
    chatsLoading: false,
    messagesLoading: false,
    sendingMessage: false,
    availableUsersLoading: false, // Error states
    chatsError: null,
    messagesError: null,
    sendError: null,
    availableUsersError: null,

    // UI states
    selectedChatId: null,
    typingUsers: [],
    onlineUsers: [],

    // Message states
    newMessage: "",
    replyingTo: null,
    editingMessage: null,
  },
  reducers: {
    // UI Actions
    setSelectedChat: (state, action) => {
      state.selectedChatId = action.payload;
      state.messagesError = null;
    },

    setNewMessage: (state, action) => {
      state.newMessage = action.payload;
    },

    clearNewMessage: (state) => {
      state.newMessage = "";
    },

    setReplyingTo: (state, action) => {
      state.replyingTo = action.payload;
    },

    setEditingMessage: (state, action) => {
      state.editingMessage = action.payload;
    },

    clearReplyingTo: (state) => {
      state.replyingTo = null;
    },

    clearEditingMessage: (state) => {
      state.editingMessage = null;
    },

    // Real-time message handling
    addRealtimeMessage: (state, action) => {
      const message = action.payload;
      const chatId = message.chatId;

      // Add to active chat messages if this is the currently selected chat
      if (state.selectedChatId === chatId) {
        state.activeChatMessages = [message, ...state.activeChatMessages];
      }
      // Update last message in chats list
      const chatIndex = state.chats.findIndex((chat) => chat._id === chatId);
      if (chatIndex !== -1) {
        // Update the chat with new last message
        const updatedChat = {
          ...state.chats[chatIndex],
          lastMessage: message,
          updatedAt:
            message.createdAt || message.timestamp || new Date().toISOString(),
        };

        // Remove from current position and add to top
        state.chats.splice(chatIndex, 1);
        state.chats.unshift(updatedChat);
      }
    },

    // Socket connection status
    setSocketConnected: (state, action) => {
      state.socketConnected = action.payload;
    },

    // Real-time updates
    addTypingUser: (state, action) => {
      const { userId, chatId } = action.payload;
      if (
        !state.typingUsers.find(
          (user) => user.userId === userId && user.chatId === chatId
        )
      ) {
        state.typingUsers.push({ userId, chatId });
      }
    },

    removeTypingUser: (state, action) => {
      const { userId, chatId } = action.payload;
      state.typingUsers = state.typingUsers.filter(
        (user) => !(user.userId === userId && user.chatId === chatId)
      );
    },

    setOnlineUsers: (state, action) => {
      state.onlineUsers = action.payload;
    },

    // Real-time message updates
    addNewMessageToChat: (state, action) => {
      const { chatId, message } = action.payload;

      // Update chat list
      const chatIndex = state.chats.findIndex((chat) => chat._id === chatId);
      if (chatIndex !== -1) {
        state.chats[chatIndex].lastMessage = message;
        state.chats[chatIndex].lastActivity = new Date().toISOString();
        // Move chat to top
        const updatedChat = state.chats[chatIndex];
        state.chats.splice(chatIndex, 1);
        state.chats.unshift(updatedChat);
      }

      // Update active chat messages
      if (state.selectedChatId === chatId) {
        state.activeChatMessages.push(message);
      }
    },

    updateMessageInChat: (state, action) => {
      const { chatId, messageId, updatedMessage } = action.payload;

      // Update in active chat messages
      if (state.selectedChatId === chatId) {
        const messageIndex = state.activeChatMessages.findIndex(
          (msg) => msg._id === messageId
        );
        if (messageIndex !== -1) {
          state.activeChatMessages[messageIndex] = {
            ...state.activeChatMessages[messageIndex],
            ...updatedMessage,
          };
        }
      }
    },

    removeMessageFromChat: (state, action) => {
      const { chatId, messageId } = action.payload;

      // Remove from active chat messages
      if (state.selectedChatId === chatId) {
        state.activeChatMessages = state.activeChatMessages.filter(
          (msg) => msg._id !== messageId
        );
      }
    },

    // Clear errors
    clearChatsError: (state) => {
      state.chatsError = null;
    },

    clearMessagesError: (state) => {
      state.messagesError = null;
    },

    clearSendError: (state) => {
      state.sendError = null;
    },

    clearAvailableUsersError: (state) => {
      state.availableUsersError = null;
    },

    // Clear all chat data (for logout)
    clearChatData: (state) => {
      state.chats = [];
      state.availableUsers = [];
      state.activeChat = null;
      state.activeChatMessages = [];
      state.selectedChatId = null;
      state.newMessage = "";
      state.replyingTo = null;
      state.editingMessage = null;
      state.typingUsers = [];
      state.onlineUsers = [];
      state.chatsError = null;
      state.messagesError = null;
      state.sendError = null;
      state.availableUsersError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Create or Get Chat
      .addCase(createOrGetChat.pending, (state) => {
        state.chatsLoading = true;
        state.chatsError = null;
      })
      .addCase(createOrGetChat.fulfilled, (state, action) => {
        state.chatsLoading = false;
        state.activeChat = action.payload.chat;
        state.selectedChatId = action.payload.chat._id;

        // Add to chats if not exists
        const existingChatIndex = state.chats.findIndex(
          (chat) => chat._id === action.payload.chat._id
        );
        if (existingChatIndex === -1) {
          state.chats.unshift(action.payload.chat);
        }
      })
      .addCase(createOrGetChat.rejected, (state, action) => {
        state.chatsLoading = false;
        state.chatsError =
          action.payload?.message || "Failed to create/get chat";
      })

      // Get User Chats
      .addCase(getUserChats.pending, (state) => {
        state.chatsLoading = true;
        state.chatsError = null;
      })
      .addCase(getUserChats.fulfilled, (state, action) => {
        state.chatsLoading = false;
        state.chats = action.payload.chats || [];
      })
      .addCase(getUserChats.rejected, (state, action) => {
        state.chatsLoading = false;
        state.chatsError = action.payload?.message || "Failed to fetch chats";
      })

      // Get Chat Messages
      .addCase(getChatMessages.pending, (state) => {
        state.messagesLoading = true;
        state.messagesError = null;
      })
      .addCase(getChatMessages.fulfilled, (state, action) => {
        state.messagesLoading = false;
        state.activeChatMessages = action.payload.messages || [];
      })
      .addCase(getChatMessages.rejected, (state, action) => {
        state.messagesLoading = false;
        state.messagesError =
          action.payload?.message || "Failed to fetch messages";
      })

      // Send Message
      .addCase(sendMessage.pending, (state) => {
        state.sendingMessage = true;
        state.sendError = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.sendingMessage = false;
        state.newMessage = "";
        state.replyingTo = null;

        // Add message to active chat
        if (state.selectedChatId === action.payload.chat._id) {
          state.activeChatMessages.unshift(action.payload.data);
        } else {
          console.log("🚀 ~ Chat ID mismatch - not adding to active messages");
        }

        // Update chat in list
        const chatIndex = state.chats.findIndex(
          (chat) => chat._id === action.payload.chat._id
        );
        if (chatIndex !== -1) {
          state.chats[chatIndex].lastMessage = action.payload.data;
          state.chats[chatIndex].lastActivity =
            action.payload.chat.lastActivity;
          // Move to top
          const updatedChat = state.chats[chatIndex];
          state.chats.splice(chatIndex, 1);
          state.chats.unshift(updatedChat);
        } else {
          console.log("🚀 ~ Chat not found in list");
        }
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.sendingMessage = false;
        state.sendError = action.payload?.message || "Failed to send message";
      })

      // Delete Message
      .addCase(deleteMessage.pending, (state) => {
        state.sendError = null;
      })
      .addCase(deleteMessage.fulfilled, (state, action) => {
        const { messageId, chatId } = action.payload;

        // Remove from active chat messages
        if (state.selectedChatId === chatId) {
          state.activeChatMessages = state.activeChatMessages.filter(
            (msg) => msg._id !== messageId
          );
        }
      })
      .addCase(deleteMessage.rejected, (state, action) => {
        state.sendError = action.payload?.message || "Failed to delete message";
      })

      // Mark Messages as Read
      .addCase(markMessagesAsRead.fulfilled, (state, action) => {
        console.log("Messages marked as read:", action.payload);
        
        //loop on activechatmessages and put
        
      })

      // Get Available Users
      .addCase(getAvailableUsers.pending, (state) => {
        state.availableUsersLoading = true;
        state.availableUsersError = null;
      })
      .addCase(getAvailableUsers.fulfilled, (state, action) => {
        state.availableUsersLoading = false;
        state.availableUsers = action.payload.users || [];
      })
      .addCase(getAvailableUsers.rejected, (state, action) => {
        state.availableUsersLoading = false;
        state.availableUsersError =
          action.payload?.message || "Failed to fetch available users";
      });
  },
});

// Selectors
export const selectChats = (state) => state.chat.chats;
export const selectActiveChat = (state) => state.chat.activeChat;
export const selectActiveChatMessages = (state) =>
  state.chat.activeChatMessages;
export const selectSelectedChatId = (state) => state.chat.selectedChatId;
export const selectChatsLoading = (state) => state.chat.chatsLoading;
export const selectMessagesLoading = (state) => state.chat.messagesLoading;
export const selectSendingMessage = (state) => state.chat.sendingMessage;
export const selectChatsError = (state) => state.chat.chatsError;
export const selectMessagesError = (state) => state.chat.messagesError;
export const selectSendError = (state) => state.chat.sendError;
export const selectNewMessage = (state) => state.chat.newMessage;
export const selectReplyingTo = (state) => state.chat.replyingTo;
export const selectEditingMessage = (state) => state.chat.editingMessage;
export const selectTypingUsers = (state) => state.chat.typingUsers;
export const selectOnlineUsers = (state) => state.chat.onlineUsers;
export const selectAvailableUsers = (state) => state.chat.availableUsers;
export const selectAvailableUsersLoading = (state) =>
  state.chat.availableUsersLoading;
export const selectAvailableUsersError = (state) =>
  state.chat.availableUsersError;

// Export actions
export const {
  setSelectedChat,
  setNewMessage,
  clearNewMessage,
  setReplyingTo,
  setEditingMessage,
  clearReplyingTo,
  clearEditingMessage,
  addTypingUser,
  removeTypingUser,
  setOnlineUsers,
  addNewMessageToChat,
  updateMessageInChat,
  removeMessageFromChat,
  clearChatsError,
  clearMessagesError,
  clearSendError,
  clearAvailableUsersError,
  clearChatData,
  addRealtimeMessage,
  setSocketConnected,
} = chatSlice.actions;

export default chatSlice.reducer;
