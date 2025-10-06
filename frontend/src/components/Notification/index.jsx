// src/components/Notification/index.jsx
import React, { useEffect, useState } from 'react';
import './Notification.css';

// Notification component displays messages with type-based styling and a close button.
// It receives a 'message' object with { id, type, text } and an 'onClose' callback.
function Notification({ message, onClose }) {
  const [isVisible, setIsVisible] = useState(true);

  // Automatically hide notification after a few seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false); // Start fade-out
      // Allow time for fade-out animation before actual removal
      setTimeout(() => onClose(message.id), 500); // Remove after fade-out
    }, 2000); // Notification visible for 5 seconds

    return () => clearTimeout(timer); // Clean up timer on unmount
  }, [message.id, onClose]);

  // Handle manual close by clicking the 'x' button
  const handleCloseClick = () => {
    setIsVisible(false); // Start fade-out
    setTimeout(() => onClose(message.id), 500); // Remove after fade-out
  };

  return (
    <div className={`notification-item notification-${message.type} ${isVisible ? 'show' : 'hide'}`}>
      <span className="notification-text">{message.text}</span>
      <button className="notification-close-btn" onClick={handleCloseClick}>
        &times; {/* HTML entity for 'x' */}
      </button>
    </div>
  );
}

export default Notification;
