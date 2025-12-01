import React from "react";
import styles from "./MessageBubble.module.css";
import defaultImageProfile from "../../assets/anonymous-avatar-icon-25.jpg";
import { useSelector } from "react-redux";
import { selectOnlineUsers } from "../../Redux/slices/chatSlice";

const MessageBubble = ({ message, currentUserId, isLast = false }) => {
  const isSent = message.sender._id === currentUserId;
  const isDeleted = message.isDeleted;
  const onlineUsers = useSelector(selectOnlineUsers);

  // Check if sender is online
  const isOnline = message.sender && onlineUsers.includes(message.sender._id);

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const renderFileContent = () => {
    if (!message.fileUrl) return null;

    switch (message.messageType) {
      case "image":
        return (
          <div className={styles.imageMessage}>
            <img
              src={message.fileUrl}
              alt={message.fileName || "Shared image"}
              className={styles.messageImage}
              loading="lazy"
            />
            {message.content &&
              message.content !== `Shared a ${message.messageType}` && (
                <p className={styles.imageCaption}>{message.content}</p>
              )}
          </div>
        );

      case "voice":
        return (
          <div className={styles.voiceMessage}>
            <audio controls className={styles.audioPlayer}>
              <source src={message.fileUrl} type="audio/mpeg" />
              <source src={message.fileUrl} type="audio/ogg" />
              Your browser does not support the audio element.
            </audio>
            <span className={styles.fileName}>{message.fileName}</span>
          </div>
        );

      case "file":
        return (
          <div className={styles.fileMessage}>
            <div className={styles.fileInfo}>
              <div className={styles.fileIcon}>📄</div>
              <div className={styles.fileDetails}>
                <span className={styles.fileName}>{message.fileName}</span>
                <a
                  href={message.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.downloadLink}
                >
                  Download
                </a>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const renderTextContent = () => {
    if (isDeleted) {
      return (
        <span className={styles.deletedMessage}>
          <em>This message was deleted</em>
        </span>
      );
    }

    if (message.messageType === "text" && message.content) {
      return <span className={styles.messageText}>{message.content}</span>;
    }

    return null;
  };

  return (
    <div
      className={`${styles.messageContainer} ${
        isSent ? styles.sent : styles.received
      }`}
    >
      {!isSent && (
        <div className={styles.senderAvatar}>
          <img
            src={message.sender.image || defaultImageProfile}
            alt={message.sender.username}
            className={styles.avatarImage}
          />
          {isOnline && <div className={styles.onlineIndicator}></div>}
        </div>
      )}

      <div
        className={`${styles.messageBubble} ${
          isSent ? styles.sentBubble : styles.receivedBubble
        }`}
      >
        {!isSent && (
          <div className={styles.senderName}>{message.sender.username}</div>
        )}

        <div className={styles.messageContent}>
          {renderFileContent()}
          {renderTextContent()}
        </div>

        <div className={styles.messageFooter}>
          <span className={styles.timestamp}>
            {formatTime(message.timestamp || message.createdAt)}
          </span>

          {isSent && (
            <div className={styles.readStatus}>
              {message.readBy && message.readBy.length > 0 ? (
                <span className={styles.read} title="Read">
                  ✓✓
                </span>
              ) : (
                <span className={styles.delivered} title="Delivered">
                  ✓
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
