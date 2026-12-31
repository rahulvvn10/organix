import { useState, useRef, useEffect } from "react";
import {
  Bot,
  Send,
  Plus,
  MessageSquare,
  Trash2,
  User,
  Sparkles
} from "lucide-react";
import api from "../services/api";

const normalizeMessage = (content) => {
  if (typeof content === "string") return content;

  if (Array.isArray(content)) {
    return content
      .map((item) => {
        if (typeof item === "string") return item;
        if (typeof item?.text === "string") return item.text;
        return "";
      })
      .filter(Boolean)
      .join("\n");
  }

  if (content && typeof content === "object") {
    return typeof content.text === "string"
      ? content.text
      : "Unable to display this response.";
  }

  return "No response received.";
};

export default function Assistant() {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");

  const [conversations, setConversations] = useState(() => {
    try {
      const saved = localStorage.getItem("organix_conversations");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeChat, setActiveChat] = useState(null);
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  useEffect(() => {
    localStorage.setItem(
      "organix_conversations",
      JSON.stringify(conversations)
    );
  }, [conversations]);

  const newChat = () => {
    setMessages([]);
    setActiveChat(null);
    setQuestion("");
  };

  const selectChat = (chat) => {
    setActiveChat(chat.id);
    setMessages(
      (chat.messages || []).map((message) => ({
        ...message,
        content: normalizeMessage(message.content)
      }))
    );
    setQuestion("");
  };

  const updateConversation = (chatId, updatedMessages, title) => {
    setConversations((prev) => {
      const existing = prev.find(
        (chat) => chat.id === chatId
      );

      if (existing) {
        return prev.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                messages: updatedMessages
              }
            : chat
        );
      }

      return [
        {
          id: chatId,
          title: title || "New conversation",
          messages: updatedMessages
        },
        ...prev
      ];
    });
  };

  const sendMessage = async (e) => {
    e.preventDefault();

    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || loading) return;

    const userMessage = {
      role: "user",
      content: trimmedQuestion
    };

    const updatedMessages = [
      ...messages,
      userMessage
    ];

    const chatId = activeChat || Date.now();

    setActiveChat(chatId);
    setMessages(updatedMessages);
    setQuestion("");
    setLoading(true);

    updateConversation(
      chatId,
      updatedMessages,
      trimmedQuestion.slice(0, 35)
    );

    try {
      const response = await api.post(
        "/ai/agent/chat",
        {
          message: trimmedQuestion,
          conversationId: chatId
        }
      );

      const answer = normalizeMessage(
        response.data?.message
      );

      const aiMessage = {
        role: "assistant",
        content: answer || "I couldn't generate a response."
      };

      const finalMessages = [
        ...updatedMessages,
        aiMessage
      ];

      setMessages(finalMessages);

      updateConversation(
        chatId,
        finalMessages
      );

    } catch (error) {
      console.error("AI Assistant error:", error);

      const errorMessage =
        error.message ||
        "Unable to connect to Organix AI.";

      const finalMessages = [
        ...updatedMessages,
        {
          role: "assistant",
          content: `Sorry, something went wrong: ${errorMessage}`
        }
      ];

      setMessages(finalMessages);

      updateConversation(
        chatId,
        finalMessages
      );

    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    if (activeChat) {
      setConversations((prev) =>
        prev.filter(
          (chat) => chat.id !== activeChat
        )
      );
    }

    setMessages([]);
    setActiveChat(null);
    setQuestion("");
  };

  return (
    <div className="assistant-page">

      <aside className="assistant-history">

        <div className="assistant-history-header">
          <h2>Conversations</h2>

          <button
            onClick={newChat}
            title="New conversation"
          >
            <Plus size={19} />
          </button>
        </div>

        <button
          className="new-chat-button"
          onClick={newChat}
        >
          <Plus size={17} />
          New Chat
        </button>

        <p className="history-label">RECENT</p>

        <div className="conversation-list">

          {conversations.map((chat) => (
            <button
              key={chat.id}
              className={`conversation-item ${
                activeChat === chat.id ? "active" : ""
              }`}
              onClick={() => selectChat(chat)}
            >
              <MessageSquare size={16} />
              <span>{chat.title}</span>
            </button>
          ))}

          {conversations.length === 0 && (
            <p className="history-empty">
              No conversations yet
            </p>
          )}

        </div>
      </aside>

      <section className="assistant-chat">

        <header className="assistant-header">

          <div className="assistant-heading">

            <div className="assistant-heading-icon">
              <Sparkles size={21} />
            </div>

            <div>
              <h1>AI Assistant</h1>
              <p>Your intelligent personal assistant</p>
            </div>

          </div>

          <button
            className="assistant-clear-button"
            onClick={clearChat}
            disabled={messages.length === 0}
          >
            <Trash2 size={16} />
            Clear chat
          </button>

        </header>

        <div className="assistant-messages">

          {messages.length === 0 ? (

            <div className="assistant-welcome">

              <div className="assistant-welcome-icon">
                <Bot size={38} />
              </div>

              <h2>How can I help you today?</h2>

              <p>
                Ask questions, organize your work, or get help
                managing your daily activities.
              </p>

              <div className="assistant-suggestions">

                {[
                  "Help me plan my day",
                  "Give me a productivity strategy",
                  "Help me organize my tasks"
                ].map((item) => (
                  <button
                    key={item}
                    onClick={() => setQuestion(item)}
                  >
                    <Sparkles size={15} />
                    {item}
                  </button>
                ))}

              </div>

            </div>

          ) : (

            messages.map((message, index) => (

              <div
                key={index}
                className={`assistant-message ${
                  message.role === "user"
                    ? "user-message"
                    : ""
                }`}
              >

                <div className="assistant-message-avatar">

                  {message.role === "user" ? (
                    <User size={18} />
                  ) : (
                    <Bot size={18} />
                  )}

                </div>

                <div className="assistant-message-content">

                  <span>
                    {message.role === "user"
                      ? "You"
                      : "Organix AI"}
                  </span>

                  <p>
                    {normalizeMessage(message.content)}
                  </p>

                </div>

              </div>

            ))

          )}

          {loading && (
            <div className="assistant-typing">
              Organix AI is thinking...
            </div>
          )}

          <div ref={bottomRef} />

        </div>

        <form
          className="assistant-input-area"
          onSubmit={sendMessage}
        >

          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Message Organix AI..."
            disabled={loading}
          />

          <button
            type="submit"
            disabled={!question.trim() || loading}
          >
            <Send size={19} />
          </button>

        </form>

        <p className="assistant-disclaimer">
          Organix AI · Your personal productivity companion
        </p>

      </section>

    </div>
  );
}