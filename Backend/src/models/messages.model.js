import mongoose from "mongoose";

const messageSubSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    messageType: {
      type: String,
      enum: ["text", "image", "file", "voice"],
      default: "text",
    },
    fileUrl: {
      type: String,
    },
    fileName: {
      type: String,
    },
    readBy: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        readAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    isDeleted: {
      type: Boolean,
      default: false,
    },
    replyTo: {
      type: mongoose.Schema.Types.ObjectId,
    },
  },
  { timestamps: true }
);

const chatSchema = new mongoose.Schema(
  {
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    messages: [messageSubSchema],
    lastActivity: {
      type: Date,
      default: Date.now,
    },
    lastMessage: {
      content: String,
      sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      timestamp: Date,
    },
  },
  { timestamps: true }
);

// Index للبحث السريع
chatSchema.index({ participants: 1 });
chatSchema.index({ lastActivity: -1 });
chatSchema.index({ "messages.createdAt": -1 });

// Middleware لتحديث lastActivity و lastMessage عند إضافة رسالة جديدة
chatSchema.pre("save", function (next) {
  if (this.messages && this.messages.length > 0) {
    const lastMsg = this.messages[this.messages.length - 1];
    this.lastActivity = lastMsg.createdAt || new Date();
    this.lastMessage = {
      content: lastMsg.content,
      sender: lastMsg.sender,
      timestamp: lastMsg.createdAt || new Date(),
    };
  }
  next();
});

// Method للحصول على المحادثة بين مستخدمين
chatSchema.statics.findChatBetweenUsers = function (userId1, userId2) {
  return this.findOne({
    participants: { $all: [userId1, userId2] },
  });
};

// Method لإضافة رسالة جديدة
chatSchema.methods.addMessage = function (messageData) {
  this.messages.push(messageData);
  return this.save();
};

// Method للحصول على الرسائل مع pagination
chatSchema.methods.getMessages = function (page = 1, limit = 50) {
  //page =2, limit=50
  // skip = (2-1)*50 = 50
  // messages.slice(-100, -50) => الرسائل من 51 إلى 100
  const skip = (page - 1) * limit;
  return this.messages
    .slice(-skip - limit, this.messages.length - skip)
    .reverse();
};

const Chat = mongoose.model("Chat", chatSchema);

export default Chat;
