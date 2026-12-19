
import React, { useEffect, useRef, useState } from 'react';
import { Send, MessageCircle, Wifi, WifiOff } from 'lucide-react';

import api, { getErrorMessage } from '../services/api';
import { connectSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';

export default function ChatBox({ courseId }) {
  const { user } = useAuth();

  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState('');

  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!courseId) return;

    let active = true;

    const loadMessages = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await api.get(
          `/chat/${courseId}/messages`
        );

        const data =
          response.data.messages ||
          response.data.data?.messages ||
          response.data.data ||
          [];

        if (active) {
          setMessages(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) setError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadMessages();

    try {
      const socket = connectSocket();
      socketRef.current = socket;

      const handleConnect = () => {
        if (!active) return;

        setConnected(true);

        socket.emit('join-course', courseId, (result) => {
          if (result?.error && active) {
            setError(result.error);
          }
        });
      };

      const handleDisconnect = () => {
        if (active) setConnected(false);
      };

      const handleNewMessage = (newMessage) => {
        if (!active) return;

        setMessages((previous) => {
          const newId = newMessage._id || newMessage.id;

          if (
            newId &&
            previous.some(
              (item) => (item._id || item.id) === newId
            )
          ) {
            return previous;
          }

          return [...previous, newMessage];
        });
      };

      socket.on('connect', handleConnect);
      socket.on('disconnect', handleDisconnect);
      socket.on('new-message', handleNewMessage);

      if (socket.connected) {
        handleConnect();
      }

      return () => {
        active = false;
        socket.off('connect', handleConnect);
        socket.off('disconnect', handleDisconnect);
        socket.off('new-message', handleNewMessage);
      };
    } catch (err) {
      setError(err.message || 'Unable to connect to live chat.');
    }

    return () => {
      active = false;
    };
  }, [courseId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth'
    });
  }, [messages]);

  const sendMessage = async (event) => {
    event.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || sending) return;

    if (!socketRef.current?.connected) {
      setError('Live chat is disconnected. Please wait for reconnection.');
      return;
    }

    try {
      setSending(true);
      setError('');

      socketRef.current.emit(
        'send-message',
        {
          courseId,
          message: trimmedMessage
        },
        (result) => {
          if (result?.error) {
            setError(result.error);
          }
        }
      );

      setMessage('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const getSenderName = (item) => {
    if (typeof item.sender === 'object') {
      return item.sender?.name || 'User';
    }

    return item.senderName || 'User';
  };

  const isOwnMessage = (item) => {
    const senderId =
      typeof item.sender === 'object'
        ? item.sender?._id || item.sender?.id
        : item.sender;

    return String(senderId) === String(user?._id || user?.id);
  };

  if (!courseId) return null;

  return (
    <section className="learnhub-chat">
      <div className="learnhub-chat-header">
        <div>
          <h3>
            <MessageCircle size={20} />
            Course Live Chat
          </h3>
          <p>Communicate with your instructor and classmates.</p>
        </div>

        <span className={
          connected
            ? 'learnhub-chat-status online'
            : 'learnhub-chat-status offline'
        }>
          {connected ? (
            <>
              <Wifi size={15} /> Connected
            </>
          ) : (
            <>
              <WifiOff size={15} /> Connecting
            </>
          )}
        </span>
      </div>

      {error && (
        <div className="learnhub-chat-error">
          {error}
        </div>
      )}

      <div className="learnhub-chat-messages">
        {loading ? (
          <p className="learnhub-chat-empty">
            Loading messages...
          </p>
        ) : messages.length === 0 ? (
          <div className="learnhub-chat-empty">
            <MessageCircle size={35} />
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((item, index) => (
            <div
              key={item._id || item.id || index}
              className={`learnhub-chat-message ${
                isOwnMessage(item) ? 'own-message' : ''
              }`}
            >
              <div className="learnhub-chat-message-info">
                <strong>
                  {isOwnMessage(item)
                    ? 'You'
                    : getSenderName(item)}
                </strong>

                <small>
                  {item.createdAt
                    ? new Date(item.createdAt).toLocaleString()
                    : ''}
                </small>
              </div>

              <p>
                {item.isDeleted
                  ? 'This message was deleted.'
                  : item.message}
              </p>
            </div>
          ))
        )}

        <div ref={messagesEndRef} />
      </div>

      <form
        className="learnhub-chat-form"
        onSubmit={sendMessage}
      >
        <input
          type="text"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Write a message..."
          maxLength={2000}
          disabled={!connected || sending}
        />

        <button
          type="submit"
          disabled={
            !connected ||
            sending ||
            !message.trim()
          }
          aria-label="Send message"
        >
          <Send size={18} />
        </button>
      </form>
    </section>
  );
}
