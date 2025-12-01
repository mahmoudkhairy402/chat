import express from "express";
import {
  createOrGetChat,
  sendMessage,
  getUserChats,
  getChatMessages,
  deleteMessage,
  markMessagesAsRead,
  getAvailableUsers,
} from "../controllers/chat.controller.js";
import { verifyToken } from "../middlwares/verifyToken.js";

const router = express.Router();

// جميع الـ routes تحتاج authentication
router.use(verifyToken);

// POST /api/chat - إنشاء محادثة جديدة أو جلب المحادثة الموجودة
router.post("/", createOrGetChat);

// GET /api/chat - جلب جميع المحادثات للمستخدم
router.get("/", getUserChats);

// GET /api/chat/:chatId/messages - جلب رسائل محادثة معينة
router.get("/:chatId/messages", getChatMessages);

// POST /api/chat/:chatId/messages - إرسال رسالة جديدة
router.post("/:chatId/messages", sendMessage);

// DELETE /api/chat/:chatId/messages/:messageId - حذف رسالة
router.delete("/:chatId/messages/:messageId", deleteMessage);

// PUT /api/chat/:chatId/read - تعليم الرسائل كمقروءة
router.put("/:chatId/read", markMessagesAsRead);

// GET /api/chat/available-users - جلب المستخدمين المتاحين للمحادثة
router.get("/available-users", getAvailableUsers);

export default router;
