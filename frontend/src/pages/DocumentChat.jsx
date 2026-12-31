
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Send,
  Bot,
  User,
  FileText,
  Trash2,
  MessageSquare,
  Sparkles
} from "lucide-react";
import api from "../services/api";

export default function DocumentChat() {
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);

  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  const handleAsk = async (event) => {
    event?.preventDefault();

    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || loading) return;

    const userMessage = {
      role: "user",
      content: trimmedQuestion
    };

    setMessages((previous) => [...previous, userMessage]);
    setQuestion("");
    setLoading(true);
    setError("");

    try {
      const response = await api.post("/ai/ask", {
        question: trimmedQuestion,
        top_k: 3
      });

      const data = response.data;

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.answer || "No answer was generated.",
          sources: data.sources || [],
          retrievedChunks: data.retrieved_chunks || 0
        }
      ]);
    } catch (err) {
      setError(
        err.message || "Unable to get an answer. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setError("");
  };

  return (
    <div className="document-chat-page">

      <div className="document-chat-header">
        <div>
          <div className="document-chat-title">
            <div className="chat-heading-icon">
              <Sparkles size={22} />
            </div>

            <div>
              <h1>Document Chat</h1>
              <p>Ask questions and get answers from your documents.</p>
            </div>
          </div>
        </div>

        <button
          className="clear-chat-button"
          onClick={clearChat}
          disabled={messages.length === 0 || loading}
        >
          <Trash2 size={16} />
          Clear chat
        </button>
      </div>

      <div className="document-chat-container">

        <div className="chat-messages">

          {messages.length === 0 ? (
            <div className="chat-welcome">

              <div className="welcome-icon">
                <Bot size={36} />
              </div>

              <h2>What would you like to know?</h2>

              <p>
                Ask questions about your uploaded PDFs.
                Organix will search your documents and generate an answer.
              </p>

              <div className="suggested-questions">
                <button
                  onClick={() =>
                    setQuestion("Summarize my uploaded documents.")
                  }
                >
                  <FileText size={16} />
                  Summarize my documents
                </button>

                <button
                  onClick={() =>
                    setQuestion("What are the most important points in my documents?")
                  }
                >
                  <Sparkles size={16} />
                  Find important points
                </button>

                <button
                  onClick={() =>
                    setQuestion("Explain the main concepts in my documents.")
                  }
                >
                  <MessageSquare size={16} />
                  Explain key concepts
                </button>
              </div>

              <button
                className="view-documents-link"
                onClick={() => navigate("/documents")}
              >
                Manage uploaded documents →
              </button>

            </div>
          ) : (
            messages.map((message, index) => (
              <div
                key={index}
                className={`chat-message ${
                  message.role === "user" ? "user-message" : "assistant-message"
                }`}
              >

                <div className="message-avatar">
                  {message.role === "user" ? (
                    <User size={18} />
                  ) : (
                    <Bot size={18} />
                  )}
                </div>

                <div className="message-content">

                  <span className="message-author">
                    {message.role === "user" ? "You" : "Organix AI"}
                  </span>

                  <div className="message-text">
                    {message.content}
                  </div>

                  {message.sources?.length > 0 && (
                    <div className="message-sources">

                      <h4>
                        <FileText size={15} />
                        Sources
                      </h4>

                      {message.sources.map((source, sourceIndex) => (
                        <div
                          className="source-item"
                          key={sourceIndex}
                        >
                          <FileText size={16} />

                          <div>
                            <strong>{source.filename}</strong>
                            <span>
                              Page {source.page}
                            </span>
                          </div>
                        </div>
                      ))}

                      <small>
                        Retrieved {message.retrievedChunks} relevant chunks
                      </small>

                    </div>
                  )}

                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="chat-message assistant-message">
              <div className="message-avatar">
                <Bot size={18} />
              </div>

              <div className="message-content">
                <span className="message-author">Organix AI</span>
                <div className="typing-indicator">
                  Searching documents and generating an answer...
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="chat-error">
              {error}
            </div>
          )}

          <div ref={messagesEndRef} />

        </div>

        <form
          className="chat-input-area"
          onSubmit={handleAsk}
        >
          <input
            type="text"
            placeholder="Ask something about your documents..."
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            disabled={loading}
          />

          <button
            type="submit"
            disabled={!question.trim() || loading}
          >
            <Send size={19} />
            <span>Send</span>
          </button>
        </form>

        <p className="chat-disclaimer">
          Organix AI answers using retrieved document content. Verify important information against the original documents.
        </p>

      </div>
    </div>
  );
}
