import React from "react";
import { useSelector } from "react-redux";
import { selectTypingUsers } from "../../Redux/slices/chatSlice";
import styles from "./TypingIndicator.module.css";

const TypingIndicator = ({ chatId, currentUserId, otherParticipant }) => {
  const typingUsers = useSelector(selectTypingUsers);

  const typingUsersInChat = typingUsers.filter(
    (user) => user.chatId === chatId && user.userId !== currentUserId
  );

  if (typingUsersInChat.length === 0) {
    return null;
  }

  // For direct chats, we just need the username of the other participant
  // Since we're in a 1-on-1 chat context, if someone is typing it's the other person
  const typingUserNames =
    typingUsersInChat.length > 0
      ? [otherParticipant?.username || "Someone"]
      : [];

  // Create display text based on number of typing users
  let displayText = "";
  if (typingUserNames.length === 1) {
    displayText = `${typingUserNames[0]} is typing`;
  } else if (typingUserNames.length === 2) {
    displayText = `${typingUserNames[0]} and ${typingUserNames[1]} are typing`;
  } else if (typingUserNames.length > 2) {
    displayText = `${typingUserNames[0]} and ${
      typingUserNames.length - 1
    } others are typing`;
  }

  return (
    <div className={styles.typingIndicator}>
      <div className={styles.typingText}>{displayText}</div>
      <div className={styles.typingDots}>
        <span className={styles.typingDot}></span>
        <span className={styles.typingDot}></span>
        <span className={styles.typingDot}></span>
      </div>
    </div>
  );
};

export default TypingIndicator;
