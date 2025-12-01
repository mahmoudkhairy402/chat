# 📬 Chat App Backend API - Postman Collection

## 📥 Import Instructions

### 1. Import Collection

1. Open Postman
2. Click "Import" button
3. Select `Chat_App_Backend_API.postman_collection.json`
4. Click "Import"

### 2. Import Environment

1. Click "Import" button again
2. Select `Chat_App_Environment.postman_environment.json`
3. Click "Import"
4. Select "Chat App Environment" from the environment dropdown

## 🚀 Quick Start Guide

### Step 1: Start Your Server

Make sure your backend server is running on `http://localhost:3000`

### Step 2: Test Authentication Flow

1. **Register a new user**

   - Run: `Authentication > Register User`
   - This will automatically save the user ID

2. **Login with the user**

   - Run: `Authentication > Login User`
   - This will automatically save the auth token

3. **Check authentication status**
   - Run: `Authentication > Check Auth Status`

### Step 3: Test Chat Features

1. **Create a chat**

   - Run: `Chat Management > Create or Get Chat`
   - Update `participantId` with another user's ID
   - This will automatically save the chat ID

2. **Send different types of messages**

   - Run: `Messages > Send Text Message`
   - Run: `Messages > Send Image Message`
   - Run: `Messages > Send File Message`
   - Run: `Messages > Send Voice Message`

3. **Manage messages**
   - Run: `Messages > Delete Message`
   - Run: `Chat Management > Mark Messages as Read`

## 🔧 Environment Variables

The collection uses these environment variables:

| Variable     | Description              | Auto-set |
| ------------ | ------------------------ | -------- |
| `base_url`   | API base URL             | Manual   |
| `auth_token` | JWT authentication token | ✅ Auto  |
| `user_id`    | Current user ID          | ✅ Auto  |
| `chat_id`    | Current chat ID          | ✅ Auto  |
| `message_id` | Current message ID       | ✅ Auto  |

## 📋 API Endpoints Overview

### 🔐 Authentication (`/api/auth`)

- `POST /register` - Register new user
- `POST /login` - Login user
- `GET /checkAuth` - Check auth status
- `PUT /updateProfile` - Update user profile
- `POST /logout` - Logout user

### 💬 Chat Management (`/api/chat`)

- `POST /` - Create or get chat
- `GET /` - Get user chats
- `GET /:chatId/messages` - Get chat messages
- `PUT /:chatId/read` - Mark messages as read

### 📨 Messages (`/api/chat/:chatId/messages`)

- `POST /` - Send message (text, image, file, voice)
- `DELETE /:messageId` - Delete message

## 🎯 Message Types Supported

### 1. Text Message

```json
{
  "content": "Hello there!",
  "messageType": "text"
}
```

### 2. Image Message

```json
{
  "content": "Check this out!",
  "messageType": "image",
  "file": "data:image/jpeg;base64,/9j/4AAQ...",
  "fileName": "image.jpg"
}
```

### 3. File Message

```json
{
  "content": "Here's the document",
  "messageType": "file",
  "file": "data:application/pdf;base64,JVBERi0...",
  "fileName": "document.pdf"
}
```

### 4. Voice Message

```json
{
  "messageType": "voice",
  "file": "data:audio/mpeg;base64,SUQzBAA...",
  "fileName": "voice.mp3"
}
```

## 🔄 Auto-Scripts Features

### ✅ Automatic Token Management

- Login automatically saves the auth token
- All protected routes use the saved token

### ✅ Automatic ID Extraction

- Registration saves user ID
- Chat creation saves chat ID
- Message sending saves message ID

### ✅ Global Tests

- Response time validation (< 2000ms)
- Success status code checking
- Response logging for debugging

## 🧪 Testing Workflow

### Complete Test Flow:

1. **Setup Phase**

   ```
   Authentication > Register User
   Authentication > Login User
   ```

2. **Chat Testing**

   ```
   Chat Management > Create or Get Chat
   Messages > Send Text Message
   Messages > Send Image Message
   Chat Management > Get Chat Messages
   ```

3. **Management**
   ```
   Chat Management > Mark Messages as Read
   Messages > Delete Message
   Authentication > Logout User
   ```

## 🔒 Authentication Notes

- Uses **Cookie-based authentication**
- JWT tokens are stored in HTTP-only cookies
- Automatic token extraction from cookies
- All chat endpoints require authentication

## 🎨 File Upload Testing

### Sample Base64 Data Provided:

- **Image**: Small JPEG sample
- **PDF**: Minimal PDF document
- **Audio**: MP3 header sample

### For Real Testing:

1. Convert your files to base64
2. Replace the sample data in requests
3. Use proper MIME types in data URLs

## 🐛 Troubleshooting

### Common Issues:

1. **401 Unauthorized**

   - Make sure you're logged in
   - Check if auth token is set in environment

2. **404 Chat Not Found**

   - Verify chat_id is set correctly
   - Create a chat first

3. **400 Bad Request**

   - Check request body format
   - Ensure required fields are provided

4. **500 Server Error**
   - Check server logs
   - Verify MongoDB connection
   - Check Cloudinary configuration

## 📊 Collection Statistics

- **Total Requests**: 15
- **Authentication**: 5 endpoints
- **Chat Management**: 4 endpoints
- **Messages**: 6 endpoints
- **Environment Variables**: 5 auto-managed

---

**Happy Testing! 🚀**

For issues or questions, check the server logs and ensure all environment variables are properly configured.
