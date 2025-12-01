import Chat from "../models/messages.model.js";
import User from "../models/user.model.js";
import cloudinary from "../lib/cloudinary.js";

//! إنشاء محادثة جديدة أو جلب المحادثة الموجودة
export const createOrGetChat = async (req, res) => {
  try {
    const { participantId } = req.body;
    const currentUserId = req.user._id;

    // التحقق من أن المستخدم لا يحاول إنشاء محادثة مع نفسه
    if (currentUserId.toString() === participantId) {
      return res
        .status(400)
        .json({ message: "Cannot create chat with yourself" });
    }

    // التحقق من وجود المستخدم الآخر
    const participant = await User.findById(participantId);
    if (!participant) {
      return res.status(404).json({ message: "User not found" });
    }

    // البحث عن محادثة موجودة بين المستخدمين
    let chat = await Chat.findChatBetweenUsers(currentUserId, participantId);
    if (!chat) {
      // إنشاء محادثة جديدة
      chat = new Chat({
        participants: [currentUserId, participantId],
        messages: [],
      });
      await chat.save();
    }

    // populate المشاركين
    await chat.populate("participants", "username email image");

    res.status(200).json({
      success: true,
      message: chat.messages.length === 0 ? "New chat created" : "Chat found",
      chat: chat,
    });
    //your response example
  } catch (error) {
    console.log("🚀 ~ createOrGetChat ~ error:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

//! إرسال رسالة (نص و/أو ملف)
export const sendMessage = async (req, res) => {
  try {
    const { chatId } = req.params;
    const {
      content,
      messageType = "text",
      file, // base64 file data
      fileName,
    } = req.body;
    const senderId = req.user._id;

    // التحقق من صحة البيانات - يجب وجود محتوى أو ملف
    if ((!content || content.trim() === "") && !file) {
      return res.status(400).json({
        message: "Message must contain either text content or a file",
      });
    }

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    let fileUrl = null;
    let finalFileName = null;

    if (file) {
      try {
        // تحديد نوع الملف والمجلد
        let folder;
        let resourceType = "auto";

        switch (messageType) {
          case "image":
            folder = "chat_images";
            resourceType = "image";
            break;
          case "voice":
            folder = "chat_voice";
            resourceType = "video";
            break;
          case "file":
          default:
            folder = "chat_files";
            resourceType = "auto";
            break;
        }

        // رفع الملف إلى cloudinary
        const uploadResult = await cloudinary.uploader.upload(file, {
          folder: folder,
          resource_type: resourceType,
          public_id: `${Date.now()}_${senderId}`,
        });

        fileUrl = uploadResult.secure_url;
        finalFileName =
          fileName || uploadResult.original_filename || `file_${Date.now()}`;
      } catch (uploadError) {
        console.log("🚀 ~ File upload error:", uploadError);
        return res.status(500).json({
          message: "Failed to upload file",
        });
      }
    }

    const newMessage = {
      sender: senderId,
      content: content
        ? content.trim()
        : fileUrl
        ? `Shared a ${messageType}`
        : "",
      messageType: file ? messageType : "text",
      fileUrl,
      fileName: finalFileName,
    };

    await chat.addMessage(newMessage);

    // populate البيانات للاستجابة
    await chat.populate("participants", "username email image");
    await chat.populate("messages.sender", "username image");

    // إرجاع آخر رسالة فقط
    const lastMessage = chat.messages[chat.messages.length - 1];

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: lastMessage,
      chat: {
        _id: chat._id,
        participants: chat.participants,
        lastActivity: chat.lastActivity,
      },
    });
  } catch (error) {
    console.log("🚀 ~ sendMessage ~ error:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

//! جلب جميع المحادثات للمستخدم
export const getUserChats = async (req, res) => {
  try {
    const userId = req.user._id;

    const chats = await Chat.find({
      participants: userId,
    })
      .populate("participants", "username email image")
      .populate("lastMessage.sender", "username image")
      .sort({ lastActivity: -1 });

    // Remove duplicate chats for the same user pairs and keep only the most recent one
    const uniqueChats = [];
    const seenUsers = new Set();

    chats.forEach((chat) => {
      // العثور على المستخدم الآخر في المحادثة
      const otherParticipant = chat.participants.find(
        (p) => p._id.toString() !== userId.toString()
      );

      if (otherParticipant && !seenUsers.has(otherParticipant._id.toString())) {
        seenUsers.add(otherParticipant._id.toString());
        uniqueChats.push(chat);
      }
    });

    // إضافة معلومات إضافية لكل محادثة
    const chatsWithInfo = uniqueChats.map((chat) => {
      // العثور على المستخدم الآخر في المحادثة
      const otherParticipant = chat.participants.find(
        (p) => p._id.toString() !== userId.toString()
      );

      return {
        _id: chat._id,
        participants: chat.participants,
        otherParticipant: otherParticipant,
        lastMessage: chat.lastMessage,
        lastActivity: chat.lastActivity,
        unreadCount: chat.messages.filter(
          (msg) =>
            msg.sender.toString() !== userId.toString() &&
            !msg.readBy.some(
              (read) => read.user.toString() === userId.toString()
            )
        ).length,
        totalMessages: chat.messages.length,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt,
      };
    });

    res.status(200).json({
      success: true,
      count: chatsWithInfo.length,
      chats: chatsWithInfo,
    });
  } catch (error) {
    console.log("🚀 ~ getUserChats ~ error:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

//! جلب رسائل محادثة معينة
export const getChatMessages = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const userId = req.user._id;

    const chat = await Chat.findById(chatId)
      .populate("messages.sender", "username image")
      .populate("participants", "username email image");

    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    // التحقق من أن المستخدم مشارك في المحادثة
    if (
      !chat.participants.some((p) => p._id.toString() === userId.toString())
    ) {
      return res
        .status(403)
        .json({ message: "Access denied: You are not part of this chat" });
    }

    const messages = chat.getMessages(parseInt(page), parseInt(limit));

    // العثور على المستخدم الآخر
    const otherParticipant = chat.participants.find(
      (p) => p._id.toString() !== userId.toString()
    );

    res.status(200).json({
      success: true,
      chat: {
        _id: chat._id,
        participants: chat.participants,
        otherParticipant: otherParticipant,
        totalMessages: chat.messages.length,
      },
      messages,
      pagination: {
        currentPage: parseInt(page),
        limit: parseInt(limit),
        totalMessages: chat.messages.length,
        totalPages: Math.ceil(chat.messages.length / parseInt(limit)),
      },
    });
  } catch (error) {
    console.log("🚀 ~ getChatMessages ~ error:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

//! حذف رسالة (soft delete)
export const deleteMessage = async (req, res) => {
  try {
    const { chatId, messageId } = req.params;
    const userId = req.user._id;

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    // التحقق من أن المستخدم مشارك في المحادثة
    if (!chat.participants.includes(userId)) {
      return res.status(403).json({ message: "Access denied" });
    }

    const message = chat.messages.id(messageId);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    // التحقق من أن المستخدم هو مرسل الرسالة
    if (message.sender.toString() !== userId.toString()) {
      return res
        .status(403)
        .json({ message: "You can only delete your own messages" });
    }

    message.isDeleted = true;
    await chat.save();

    res.status(200).json({
      success: true,
      message: "Message deleted successfully",
    });
  } catch (error) {
    console.log("🚀 ~ deleteMessage ~ error:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// تعليم الرسائل كمقروءة
export const markMessagesAsRead = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user._id;

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    // التحقق من أن المستخدم مشارك في المحادثة
    if (!chat.participants.includes(userId)) {
      return res.status(403).json({ message: "Access denied" });
    }

    // تعليم جميع الرسائل غير المقروءة كمقروءة
    chat.messages.forEach((message) => {
      if (message.sender.toString() !== userId.toString()) {
        const alreadyRead = message.readBy.some(
          (read) => read.user.toString() === userId.toString()
        );
        if (!alreadyRead) {
          message.readBy.push({
            user: userId,
            readAt: new Date(),
          });
        }
      }
    });

    await chat.save();

    res.status(200).json({
      success: true,
      message: "Messages marked as read",
      readBy: chat.messages.map((message) => message.readBy).flat(),
      chatId: chat._id,
    });
  } catch (error) {
    console.log("🚀 ~ markMessagesAsRead ~ error:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

//! Get all users except current user (filtering will be done in frontend)
export const getAvailableUsers = async (req, res) => {
  try {
    const currentUserId = req.user._id;

    // Get all users except current user
    const allUsers = await User.find({
      _id: { $ne: currentUserId },
    }).select("username email image createdAt");

    res.status(200).json({
      success: true,
      message: "All users fetched successfully",
      users: allUsers,
      count: allUsers.length,
    });
  } catch (error) {
    console.log("🚀 ~ getAvailableUsers ~ error:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
