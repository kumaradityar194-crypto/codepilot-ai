import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import remarkGfm from "remark-gfm";
import { Send, Bot, User, AlertCircle, MessageCircle, Trash2 } from "lucide-react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import RepositorySelector from "../components/RepositorySelector";
import api from "../services/api";

const MarkdownRenderer = ({ content }) => (
  <ReactMarkdown
    remarkPlugins={[remarkGfm]}
    components={{
      code({ node, inline, className, children, ...props }) {
        const match = /language-(\w+)/.exec(className || "");
        return !inline && match ? (
          <SyntaxHighlighter
            style={oneDark}
            language={match[1]}
            PreTag="div"
            customStyle={{
              margin: 0,
              borderRadius: "8px",
              fontSize: "12px",
              border: "1px solid var(--border)",
            }}
            {...props}
          >
            {String(children).replace(/\n$/, "")}
          </SyntaxHighlighter>
        ) : (
          <code
            style={{
              background: "var(--bg-hover)",
              border: "1px solid var(--border)",
              borderRadius: "4px",
              padding: "1px 6px",
              fontFamily: "monospace",
              fontSize: "12px",
              color: "#e06c75",
            }}
            {...props}
          >
            {children}
          </code>
        );
      },
    }}
  >
    {content}
  </ReactMarkdown>
);

const HISTORY_KEY = (repo) => `chat_history_${repo}`;

function Ask() {
  const [repository, setRepository] = useState(
    localStorage.getItem("activeRepo") || ""
  );
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  // Load history when repo changes
  useEffect(() => {
    if (repository) {
      const saved = localStorage.getItem(HISTORY_KEY(repository));
      setMessages(saved ? JSON.parse(saved) : []);
    } else {
      setMessages([]);
    }
  }, [repository]);

  // Save history whenever messages change
  useEffect(() => {
    if (repository && messages.length > 0) {
      localStorage.setItem(
        HISTORY_KEY(repository),
        JSON.stringify(messages)
      );
    }
  }, [messages, repository]);

  // Pending query from Dashboard
  useEffect(() => {
    const pending = localStorage.getItem("pendingQuery");
    if (pending) {
      setQuestion(pending);
      localStorage.removeItem("pendingQuery");
    }
  }, []);

  // Auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Repo change from Navbar
  useEffect(() => {
    const handler = (e) => setRepository(e.detail);
    window.addEventListener("repoChanged", handler);
    return () => window.removeEventListener("repoChanged", handler);
  }, []);

  async function askAI() {
    if (!repository) {
      setError("Please select a repository first.");
      return;
    }
    if (!question.trim()) {
      setError("Please enter a question.");
      return;
    }

    const userMessage = { role: "user", content: question.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setQuestion("");
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/ask", {
        repository,
        question: userMessage.content,
      });

      const aiMessage = {
        role: "ai",
        content: res.data.answer || "No response received.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
        "Request failed. Make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      askAI();
    }
  }

  function clearChat() {
    setMessages([]);
    setError("");
    if (repository) {
      localStorage.removeItem(HISTORY_KEY(repository));
    }
  }

  const formatTime = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>

      <Navbar />

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

        <Sidebar />

        <main
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            background: "var(--bg-secondary)",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "16px 24px",
              borderBottom: "1px solid var(--border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexShrink: 0,
            }}
          >
            <div>
              <h1
                style={{
                  fontSize: "18px",
                  fontWeight: 600,
                  color: "var(--text-primary)",
                  marginBottom: "2px",
                }}
              >
                Ask AI
              </h1>
              <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>
                {messages.length > 0
                  ? `${messages.length} message${messages.length > 1 ? "s" : ""} — ${repository}`
                  : "Ask anything about your codebase"}
              </p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              {messages.length > 0 && (
                <button
                  onClick={clearChat}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    fontSize: "12px",
                    color: "#f87171",
                    background: "transparent",
                    border: "1px solid #4a2020",
                    borderRadius: "6px",
                    padding: "5px 12px",
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#2a1515")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  <Trash2 size={13} />
                  Clear history
                </button>
              )}
              <div style={{ width: "220px" }}>
                <RepositorySelector
                  value={repository}
                  onChange={setRepository}
                />
              </div>
            </div>
          </div>

          {/* Messages area */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              gap: "20px",
            }}
          >
            {/* Empty state */}
            {messages.length === 0 && !loading && (
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "12px",
                  color: "var(--text-muted)",
                  paddingTop: "80px",
                }}
              >
                <MessageCircle size={40} />
                <p style={{ fontSize: "14px" }}>
                  Ask a question about your codebase
                </p>
                <p style={{ fontSize: "12px" }}>
                  Shift + Enter for new line · Enter to send · History saved per repo
                </p>
              </div>
            )}

            {/* Chat messages */}
            {messages.map((msg, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  gap: "12px",
                  flexDirection: msg.role === "user" ? "row-reverse" : "row",
                }}
              >
                {/* Avatar */}
                <div
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    background: msg.role === "user"
                      ? "var(--accent-dim)"
                      : "var(--bg-hover)",
                    border: "1px solid var(--border)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {msg.role === "user" ? (
                    <User size={15} style={{ color: "var(--accent)" }} />
                  ) : (
                    <Bot size={15} style={{ color: "var(--text-muted)" }} />
                  )}
                </div>

                {/* Bubble + timestamp */}
                <div
                  style={{
                    maxWidth: "70%",
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                    alignItems: msg.role === "user" ? "flex-end" : "flex-start",
                  }}
                >
                  <div
                    style={{
                      background: msg.role === "user"
                        ? "var(--accent-dim)"
                        : "var(--bg-card)",
                      border: `1px solid ${msg.role === "user"
                        ? "var(--accent)"
                        : "var(--border)"}`,
                      borderRadius: "10px",
                      padding: "12px 16px",
                      fontSize: "13px",
                      lineHeight: "1.6",
                      color: "var(--text-primary)",
                    }}
                  >
                    {msg.role === "user" ? (
                      <p style={{ margin: 0 }}>{msg.content}</p>
                    ) : (
                      <div className="markdown-body">
                        <MarkdownRenderer content={msg.content} />
                      </div>
                    )}
                  </div>

                  {/* Timestamp */}
                  {msg.timestamp && (
                    <span
                      style={{
                        fontSize: "11px",
                        color: "var(--text-muted)",
                        paddingLeft: "4px",
                        paddingRight: "4px",
                      }}
                    >
                      {formatTime(msg.timestamp)}
                    </span>
                  )}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                <div
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    background: "var(--bg-hover)",
                    border: "1px solid var(--border)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Bot size={15} style={{ color: "var(--text-muted)" }} />
                </div>
                <div
                  style={{
                    background: "var(--bg-card)",
                    border: "1px solid var(--border)",
                    borderRadius: "10px",
                    padding: "14px 16px",
                    display: "flex",
                    gap: "4px",
                    alignItems: "center",
                  }}
                >
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      style={{
                        width: "6px",
                        height: "6px",
                        borderRadius: "50%",
                        background: "var(--text-muted)",
                        animation: "bounce 1.2s ease-in-out infinite",
                        animationDelay: `${i * 0.2}s`,
                      }}
                    />
                  ))}
                  <style>{`
                    @keyframes bounce {
                      0%, 60%, 100% { transform: translateY(0); }
                      30% { transform: translateY(-6px); }
                    }
                  `}</style>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Error */}
          {error && (
            <div
              style={{
                margin: "0 24px 8px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 14px",
                background: "#2a1515",
                border: "1px solid #4a2020",
                borderRadius: "8px",
                color: "#f87171",
                fontSize: "13px",
                flexShrink: 0,
              }}
            >
              <AlertCircle size={15} style={{ flexShrink: 0 }} />
              {error}
            </div>
          )}

          {/* Input bar */}
          <div
            style={{
              padding: "16px 24px",
              borderTop: "1px solid var(--border)",
              flexShrink: 0,
              background: "var(--bg-primary)",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "10px",
                alignItems: "flex-end",
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
                borderRadius: "10px",
                padding: "10px 14px",
              }}
            >
              <textarea
                ref={textareaRef}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything... (Enter to send, Shift+Enter for new line)"
                rows={1}
                style={{
                  flex: 1,
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: "var(--text-primary)",
                  fontSize: "13px",
                  resize: "none",
                  lineHeight: "1.5",
                  maxHeight: "120px",
                  overflowY: "auto",
                  fontFamily: "inherit",
                }}
                onInput={(e) => {
                  e.target.style.height = "auto";
                  e.target.style.height =
                    Math.min(e.target.scrollHeight, 120) + "px";
                }}
              />
              <button
                onClick={askAI}
                disabled={loading || !question.trim()}
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "6px",
                  background: loading || !question.trim()
                    ? "var(--bg-hover)"
                    : "var(--accent)",
                  border: "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: loading || !question.trim()
                    ? "not-allowed"
                    : "pointer",
                  flexShrink: 0,
                  transition: "background 0.15s",
                }}
              >
                <Send
                  size={15}
                  color={loading || !question.trim()
                    ? "var(--text-muted)"
                    : "#fff"}
                />
              </button>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}

export default Ask;