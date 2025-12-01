import React, { useEffect, useRef, useState } from "react";
import style from "./chatting.module.css";
import defaultImageProfile from "../../assets/anonymous-avatar-icon-25.jpg";
import noChat from "../../assets/noChat.gif";
import { IoIosSearch } from "react-icons/io";
import { MdAttachFile } from "react-icons/md";

import { VscSend } from "react-icons/vsc";
import InputEmoji from "react-input-emoji";
import { useSelector, useDispatch } from "react-redux";
import { getTheme } from "../../redux/slices/systemModeSlice";
import { Helmet } from "react-helmet";
import ChatCard from "../../components/chatCard/ChatCard";
import MessageBubble from "../../components/messageBubble/MessageBubble";

import TypingIndicator from "../../components/typingIndicator/TypingIndicator";
import {
  getUserChats,
  getAvailableUsers,
  selectChats,
  selectChatsLoading,
  selectChatsError,
  selectAvailableUsers,
  selectAvailableUsersLoading,
  selectAvailableUsersError,
  createOrGetChat,
  selectActiveChat,
  getChatMessages,
  selectActiveChatMessages,
  selectMessagesLoading,
  selectSelectedChatId,
  sendMessage,
  selectSendingMessage,
  setSelectedChat,
  markMessagesAsRead,
  selectTypingUsers,
} from "../../Redux/slices/chatSlice";
import { showErrorToast, showInfoToast } from "../../utils/toast";
import Loading from "../../components/loading/loading";
import {
  connectSocket,
  sendMessage as sendSocketMessage,
  onNewMessage,
  disconnectSocket,
  onOnlineUsersUpdate,
  updateOnlineStatus,
  sendTyping,
  onUserTyping,
} from "../../services/socketService";
import {
  addRealtimeMessage,
  setSocketConnected,
  setOnlineUsers,
  addTypingUser,
  removeTypingUser,
} from "../../Redux/slices/chatSlice";

export default function Chatting() {
  const [activeChat, setActiveChat] = useState(true);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("chats");
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [isFileMenuOpen, setIsFileMenuOpen] = useState(false);
  const theme = useSelector(getTheme); // "chats" or "people"
  const chatBodyRef = useRef(null);
  const fileInputRef = useRef(null);

  const dispatch = useDispatch();
  const chatError = useSelector(selectChatsError);
  const chatLoading = useSelector(selectChatsLoading);
  const chatsData = useSelector(selectChats);
  const activeChatData = useSelector(selectActiveChat);
  const activeChatMessages = useSelector(selectActiveChatMessages);
  console.log("🚀 ~ Chatting ~ activeChatMessages:", activeChatMessages);
  const messagesLoading = useSelector(selectMessagesLoading);
  const selectedChatId = useSelector(selectSelectedChatId);
  const sendingMessage = useSelector(selectSendingMessage);
  const typingUsers = useSelector(selectTypingUsers);
  console.log("🚀 ~ Chatting ~ typingUsers:", typingUsers);

  const availableUsers = useSelector(selectAvailableUsers);
  const availableUsersLoading = useSelector(selectAvailableUsersLoading);
  const availableUsersError = useSelector(selectAvailableUsersError);
  const availableUser = useSelector((state) => state.auth.user);

  // Socket.io initialization
  useEffect(() => {
    if (availableUser?.user?._id) {
      // Connect to socket
      connectSocket(availableUser.user._id);
      dispatch(setSocketConnected(true));

      // Listen for new messages
      onNewMessage((messageData) => {
        console.log("📨 New message received via socket:", messageData);
        dispatch(addRealtimeMessage(messageData));

        // Mark as read if this chat is currently open
        if (selectedChatId !== messageData.chatId) {
          showInfoToast(
            ` New message received from ${messageData?.sender?.username}`
          );
        }
        if (selectedChatId === messageData.chatId) {
          dispatch(markMessagesAsRead(messageData.chatId));
        }
      });

      // Listen for online users updates
      onOnlineUsersUpdate((onlineUsersList) => {
        console.log("👥 Online users updated:", onlineUsersList);
        dispatch(setOnlineUsers(onlineUsersList));
      });

      // Listen for typing indicators
      onUserTyping((data) => {
        console.log("⌨️ User typing:", data);

        // Make sure we're tracking the typing status for the correct chat ID
        // In a direct message, the chat ID should be associated with the conversation
        // between the current user and the sender
        if (data.isTyping) {
          dispatch(
            addTypingUser({
              userId: data.senderId,
              chatId: data.chatId || selectedChatId, // Use the chatId from data if available
            })
          );
        } else {
          dispatch(
            removeTypingUser({
              userId: data.senderId,
              chatId: data.chatId || selectedChatId,
            })
          );
        }
      });

      // Update online status when component mounts
      updateOnlineStatus(availableUser.user._id, true);

      // Cleanup on unmount
      return () => {
        updateOnlineStatus(availableUser.user._id, false);
        disconnectSocket();
        dispatch(setSocketConnected(false));
      };
    }
  }, [availableUser?.user?._id, dispatch, selectedChatId]);

  // Filter users that don't have existing chats
  const usersWithoutChats = React.useMemo(() => {
    if (!availableUsers || !chatsData) return availableUsers || [];

    // Get all user IDs that current user has chatted with
    const chattedUserIds = new Set();
    chatsData.forEach((chat) => {
      chat.participants?.forEach((participant) => {
        if (participant._id !== availableUser?.user?._id) {
          chattedUserIds.add(participant._id);
        }
      });
    });

    // Filter out users that already have chats
    const filtered = availableUsers.filter(
      (user) => !chattedUserIds.has(user._id)
    );

    return filtered;
  }, [availableUsers, chatsData, availableUser?.user?._id]);

  useEffect(() => {
    if (chatError) {
      const errorMessage = chatError || "Something went wrong";
      showErrorToast(errorMessage);
    }
  }, [chatError]);

  useEffect(() => {
    if (availableUsersError) {
      const errorMessage =
        availableUsersError || "Failed to load available users";
      showErrorToast(errorMessage);
    }
  }, [availableUsersError]);

  // Convert file to base64
  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const getMessageType = (file) => {
    const fileType = file.type;
    if (fileType.startsWith("image/")) {
      return "image";
    } else if (fileType.startsWith("audio/")) {
      return "voice";
    } else {
      return "file";
    }
  };

  const handleFileSelect = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // File size validation (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      showErrorToast("File size too large. Please select a file under 10MB.");
      return;
    }

    try {
      const base64 = await convertToBase64(file);
      setSelectedFile(file);
      setFilePreview(base64);
      setIsFileMenuOpen(false);
    } catch (error) {
      console.error("Error converting file:", error);
      showErrorToast("Error processing file. Please try again.");
    }
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    setFilePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSendMessage = async (messageText = message) => {
    if (!selectedChatId || (!messageText.trim() && !selectedFile)) {
      return;
    }

    try {
      let messageData = {};
      if (selectedFile) {
        // Send file message
        const messageType = getMessageType(selectedFile);
        messageData = {
          content: messageText.trim() || `Shared a ${messageType}`,
          messageType: messageType,
          file: filePreview,
          fileName: selectedFile.name,
        };
      } else {
        // Send text message
        messageData = {
          content: messageText.trim(),
          messageType: "text",
        };
      }

      const resultAction = await dispatch(
        sendMessage({ chatId: selectedChatId, messageData })
      );

      if (sendMessage.fulfilled.match(resultAction)) {
        // Emit message via socket
        const selectedChat = chatsData?.find(
          (chat) => chat._id === selectedChatId
        );
        console.log("🚀 ~ handleSendMessage ~ selectedChat:", selectedChat);
        const messageForSocket = {
          ...resultAction.payload.data, // The message from API response
          receiver: selectedChat?.otherParticipant._id,
          chatId: selectedChatId,
        };
        console.log(
          "🚀 ~ handleSendMessage ~ messageForSocket:",
          messageForSocket
        );
        sendSocketMessage(messageForSocket);

        setMessage(""); // Clear the message input
        clearSelectedFile(); // Clear selected file
        setTimeout(() => {
          if (chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
          }
        }, 100);
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const handleOnEnter = (messageText) => {
    handleSendMessage(messageText);
  };
  const handCloseChat = (event) => {
    if (event.key === "Escape") {
      console.log("Escape key pressed");
      setActiveChat(false);
      selectedChatId && dispatch(setSelectedChat(null));
    }
  };
  const handleOpenChat = (chat) => {
    console.log("🚀 ~ handleOpenChat ~ chat:", chat);
    setActiveChat(true);
  };

  const handleOpenOrStartChat = async (participantId) => {
    try {
      const resultAction = await dispatch(
        createOrGetChat({ participantId: participantId })
      );
      console.log("🚀 ~ handleOpenOrStartChat ~ resultAction:", resultAction);
      if (createOrGetChat.fulfilled.match(resultAction)) {
        const chatId = resultAction.payload.chat._id;
        await dispatch(setSelectedChat(chatId));

        // Fetch messages for the chat
        await dispatch(getChatMessages(chatId));

        // Mark messages as read when opening new chat
        dispatch(markMessagesAsRead(chatId));

        setActiveTab("chats");
        setActiveChat(true);
      }
    } catch (error) {
      console.error("Error starting new chat:", error);
    }
  };

  const handleChatClick = async (chatId) => {
    try {
      dispatch(setSelectedChat(chatId));
      await dispatch(getChatMessages(chatId));

      // Mark messages as read when opening chat
      dispatch(markMessagesAsRead(chatId));

      setActiveChat(true);
    } catch (error) {
      console.error("Error loading chat messages:", error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      if (availableUser) {
        try {
          // Fetch user chats
          const chatsAction = await dispatch(getUserChats());
          console.log("🚀 ~ fetchUserChats ~ resultAction:", chatsAction);

          // Fetch available users
          const usersAction = await dispatch(getAvailableUsers());
          console.log("🚀 ~ fetchAvailableUsers ~ resultAction:", usersAction);
        } catch (error) {
          console.error("Error fetching data:", error);
        }
      }
    };

    fetchData();
  }, [availableUser, dispatch]);

  useEffect(() => {
    if (chatBodyRef.current && activeChatMessages) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [activeChatMessages]);

  // For handling typing indicator with debounce
  const typingTimeoutRef = useRef(null);

  const handleTyping = (value) => {
    console.log("🚀 ~ handleTyping ~ value:", value);
    if (!selectedChatId || !availableUser?.user?._id) return;

    // Find the other participant in the active chat
    const chat = chatsData.find((c) => c._id === selectedChatId);
    if (!chat || !chat.otherParticipant) return;

    const receiverId = chat.otherParticipant._id;
    const senderId = availableUser.user._id;

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Send "typing" status with chatId for proper targeting
    sendTyping(receiverId, senderId, true, selectedChatId);
    console.log("Typing...", { receiverId, senderId, chatId: selectedChatId });

    // Set timeout to stop typing indication after 2 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      sendTyping(receiverId, senderId, false, selectedChatId);
      console.log("Stopped typing", {
        receiverId,
        senderId,
        chatId: selectedChatId,
      });
    }, 2000);
  };

  // Mark messages as read when user returns to window
  useEffect(() => {
    const handleWindowFocus = () => {
      if (selectedChatId) {
        dispatch(markMessagesAsRead(selectedChatId));
      }
    };

    window.addEventListener("focus", handleWindowFocus);
    return () => window.removeEventListener("focus", handleWindowFocus);
  }, [selectedChatId, dispatch]);

  useEffect(() => {
    window.addEventListener("keydown", handCloseChat);
    return () => {
      window.removeEventListener("keydown", handCloseChat);
    };
  }, []);

  return (
    <div className={` ${style.chattingContainer}`}>
      <Helmet>
        <title>Chatify Messenger</title>
        <meta
          name="description"
          content="chatting and contact with other users"
        />
      </Helmet>
      <div className="container-lg pt-5">
        <div className={`row p-0 w-100 d-flex gap-2 ${style.Chatting}`}>
          <div className={`${style.aside} col-2 col-lg-4`}>
            <form
              className={`d-flex col-12 mx-0  ${style.serchForm}`}
              role="search"
            >
              <input
                className="form-control me-2"
                type="search"
                placeholder="Search"
                aria-label="Search"
              />
              <div className={`${style.searchIcon}`}>
                {" "}
                <IoIosSearch size={20} />
              </div>
            </form>

            {/* Tabs for switching between chats and people */}
            <div className={`${style.tabsContainer} d-flex mb-3`}>
              <button
                className={`${style.tabButton} ${
                  activeTab === "chats" ? style.activeTab : ""
                } flex-fill`}
                onClick={() => setActiveTab("chats")}
              >
                Chats ({chatsData?.length || 0})
              </button>
              <button
                className={`${style.tabButton} ${
                  activeTab === "people" ? style.activeTab : ""
                } flex-fill`}
                onClick={() => setActiveTab("people")}
              >
                People ({usersWithoutChats?.length || 0})
              </button>
            </div>

            <div className={style.chatsUl}>
              {activeTab === "chats" ? (
                // Existing Chats Section
                <>
                  {chatLoading ? (
                    <div className="text-center">Loading chats...</div>
                  ) : chatsData && chatsData.length > 0 ? (
                    chatsData.map((chat) => (
                      <ChatCard
                        key={chat._id}
                        chat={chat}
                        type="chat"
                        onClick={() => handleChatClick(chat._id)}
                        currentUserId={availableUser?.user?._id}
                      />
                    ))
                  ) : (
                    <div className="text-center">
                      <p>No chats yet!</p>
                      <small>
                        Switch to People tab to start a new conversation
                      </small>
                    </div>
                  )}
                </>
              ) : (
                // Available People Section
                <>
                  {availableUsersLoading ? (
                    <div className="text-center">Loading people...</div>
                  ) : usersWithoutChats && usersWithoutChats.length > 0 ? (
                    usersWithoutChats.map((user) => (
                      <ChatCard
                        key={user._id}
                        user={user}
                        type="user"
                        onClick={handleOpenOrStartChat}
                        currentUserId={availableUser?.user?._id}
                      />
                    ))
                  ) : (
                    <div className="text-center">
                      <p>No available users!</p>
                      <small>All users are already in your chats</small>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
          <div className={`${style.chatContent} p-0 col`}>
            {selectedChatId && (
              <div className={style.chatHeader}>
                {(() => {
                  // Find the selected chat from chatsData
                  const selectedChat = chatsData?.find(
                    (chat) => chat._id === selectedChatId
                  );
                  const otherParticipant = selectedChat?.otherParticipant;

                  return (
                    <>
                      <div className={style.image}>
                        <img
                          src={otherParticipant?.image || defaultImageProfile}
                          alt="profile photo"
                        />
                      </div>
                      <div className={style.text}>
                        <div className={style.name}>
                          {otherParticipant?.username || "Unknown User"}
                        </div>
                        <div className={style.email}>
                          {otherParticipant?.email || "No email"}
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
            {activeChat && selectedChatId ? (
              <>
                <div className={style.chatBody} ref={chatBodyRef}>
                  {messagesLoading ? (
                    <div className="d-flex justify-content-center align-items-center h-100">
                      <div className="text-center">
                        <Loading width="100px" height="100px" />
                        <p className="mt-2">Loading messages...</p>
                      </div>
                    </div>
                  ) : activeChatMessages && activeChatMessages.length > 0 ? (
                    [...activeChatMessages]
                      .reverse()
                      .map((message, index) => (
                        <MessageBubble
                          key={message._id}
                          message={message}
                          currentUserId={availableUser?.user?._id}
                          isLast={index === activeChatMessages.length - 1}
                        />
                      ))
                  ) : (
                    <div className="d-flex justify-content-center align-items-center h-100">
                      <div className="text-center">
                        <p>No messages yet</p>
                        <small>
                          Start the conversation by sending a message below
                        </small>
                      </div>
                    </div>
                  )}

                  {/* Typing indicator */}
                  {activeChat &&
                    selectedChatId &&
                    activeChatData?.otherParticipant && // <TypingIndicator
                    //   chatId={selectedChatId}
                    //   currentUserId={availableUser?.user?._id}
                    //   otherParticipant={activeChatData.otherParticipant}
                    // />
                    { typingUsers }}
                </div>
                {/* File Preview Section */}
                {selectedFile && (
                  <div className={`${style.filePreview} p-3`}>
                    <div className="d-flex align-items-center justify-content-between bg-light rounded p-2">
                      <div className="d-flex align-items-center">
                        {selectedFile.type.startsWith("image/") ? (
                          <img
                            src={filePreview}
                            alt="Preview"
                            className={style.previewImage}
                            style={{
                              width: "40px",
                              height: "40px",
                              objectFit: "cover",
                              borderRadius: "4px",
                            }}
                          />
                        ) : (
                          <div className={`${style.fileIcon} me-2`}>
                            {selectedFile.type.includes("pdf")
                              ? "📄"
                              : selectedFile.type.startsWith("audio/")
                              ? "🎵"
                              : "📁"}
                          </div>
                        )}
                        <div>
                          <div className="fw-semibold">{selectedFile.name}</div>
                          <small className="text-muted">
                            {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                          </small>
                        </div>
                      </div>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={clearSelectedFile}
                        type="button"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                )}

                <div className={`${style.sendMessage} d-flex `}>
                  <div className={`${style.textInput} col-12`}>
                    <InputEmoji
                      className={style.messageInput}
                      value={message}
                      onChange={(value) => {
                        setMessage(value);
                        handleTyping(value);
                      }}
                      cleanOnEnter
                      onEnter={handleOnEnter}
                      placeholder={
                        selectedFile
                          ? "Add a caption (optional)"
                          : selectedChatId
                          ? "Type a message"
                          : "Select a chat to start messaging"
                      }
                      theme={`${theme}`}
                      background={theme == "light" ? "#fff" : "#0d0d0d"}
                      color={theme == "light" ? "#0d0d0d" : "#fff"}
                      borderColor="transparent"
                      keepOpened="true"
                      disabled={!selectedChatId}
                    />

                    {/* File attachment button */}
                    <div className={style.attachmentContainer}>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        className="d-none"
                        accept="image/*,audio/*,video/*,.pdf,.doc,.docx,.txt,.zip,.rar"
                        disabled={!selectedChatId}
                      />
                      <button
                        type="button"
                        className={`${style.attachButton} me-2`}
                        onClick={() => fileInputRef.current?.click()}
                        disabled={!selectedChatId}
                        title="Attach file"
                      >
                        <MdAttachFile size={20} />
                      </button>
                    </div>

                    <button
                      onClick={() => handleSendMessage()}
                      className={style.sendIcon}
                      disabled={
                        sendingMessage ||
                        !selectedChatId ||
                        (!message.trim() && !selectedFile)
                      }
                    >
                      {sendingMessage ? (
                        <div
                          className="spinner-border spinner-border-sm"
                          role="status"
                        >
                          <span className="visually-hidden">Sending...</span>
                        </div>
                      ) : (
                        <VscSend size={25} className={style.postIcon} />
                      )}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div
                className={`${style.chatBody} d-flex justify-content-center align-items-center flex-column g-1`}
              >
                <div className={style.noChatImage}>
                  <img src={noChat} alt="" srcset="" />
                </div>
                <div className={style.noChatTitle}>send messages</div>
                <div className={style.desc}>
                  send messages to your friends write now
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
