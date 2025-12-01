import React from "react";
import defaultImageProfile from "../../../src/assets/anonymous-avatar-icon-25.jpg";
import styles from "./ChatCard.module.css";
import {
  selectSelectedChatId,
  selectOnlineUsers,
} from "../../Redux/slices/chatSlice";
import { useSelector } from "react-redux";
import { getConnectionStatus } from "../../services/socketService";

const ChatCard = ({
  user,
  chat,
  type = "chat", // "chat" or "user"
  onClick,
  currentUserId,
}) => {
  // For chat type, find the other participant
  const otherParticipant =
    type === "chat"
      ? chat?.participants?.find(
          (participant) => participant._id !== currentUserId
        )
      : user;

  const handleClick = () => {
    if (type === "chat") {
      onClick(chat.otherParticipant._id);
    } else {
      onClick(user._id);
    }
  };

  const selectedChatId = useSelector(selectSelectedChatId);
  const onlineUsers = useSelector(selectOnlineUsers);

  // Check if user is online
  const isOnline =
    otherParticipant && onlineUsers.includes(otherParticipant._id);

  return (
    <div
      className={`${styles.chatCard} ${
        type === "user" ? styles.availableUser : ""
      }`}
      onClick={handleClick}
    >
      <div className={styles.image}>
        <img
          src={otherParticipant?.image || defaultImageProfile}
          alt="profile photo"
        />
        {isOnline && <div className={styles.onlineIndicator}></div>}
      </div>

      <div className={`${styles.text} d-none d-lg-block`}>
        <div className={styles.name}>
          {otherParticipant?.username || "Unknown User"}
        </div>
        <div className={styles.lastMessage}>
          {type === "chat"
            ? chat.lastMessage?.content || "No messages yet"
            : user.email}
        </div>
      </div>

      <div className={styles.chatStatus}>
        {type === "chat" ? (
          <>
            <div className={`${styles.lastMessageTime} d-none d-lg-block`}>
              {chat.lastActivity
                ? new Date(chat.lastActivity).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : ""}
            </div>
            {chat.unreadCount > 0 && selectedChatId !== chat._id && (
              <div className={styles.lastMessageNum}>{chat.unreadCount}</div>
            )}
          </>
        ) : (
          <div className={`${styles.startChatBtn} d-none d-lg-block`}>
            Start Chat
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatCard;
