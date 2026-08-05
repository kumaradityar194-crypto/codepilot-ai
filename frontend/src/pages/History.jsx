import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  History,
  MessageCircle,
  Trash2,
  ChevronDown,
  ChevronRight,
  Bot,
  User,
  Search,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

function getRepoHistories() {
  const histories = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.startsWith("chat_history_")) {
      const repo = key.replace("chat_history_", "");
      const messages = JSON.parse(localStorage.getItem(key) || "[]");
      if (messages.length > 0) {
        histories.push({ repo, messages, key });
      }
    }
  }
  return histories.sort((a, b) => {
    const aTime = a.messages[a.messages.length - 1]?.timestamp || "";
    const bTime = b.messages[b.messages.length - 1]?.timestamp || "";
    return bTime.localeCompare(aTime);
  });
}

function formatTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function HistoryPage() {
  const navigate = useNavigate();
  const [histories, setHistories] = useState([]);
  const [expanded, setExpanded] = useState({});
  const [search, setSearch] = useState("");

  useEffect(() => {
    setHistories(getRepoHistories());
  }, []);

  function toggleExpand(repo) {
    setExpanded((prev) => ({ ...prev, [repo]: !prev[repo] }));
  }

  function deleteHistory(key, repo) {
    localStorage.removeItem(key);
    setHistories((prev) => prev.filter((h) => h.repo !== repo));
  }

  function openChat(repo) {
    localStorage.setItem("activeRepo", repo);
    window.dispatchEvent(new CustomEvent("repoChanged", { detail: repo }));
    navigate("/ask");
  }

  const filtered = histories.filter(
    (h) =>
      h.repo.toLowerCase().includes(search.toLowerCase()) ||
      h.messages.some((m) =>
        m.content.toLowerCase().includes(search.toLowerCase())
      )
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <Navbar />

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        <Sidebar />

        <main
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "24px",
            background: "var(--bg-secondary)",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "20px",
            }}
          >
            <div>
              <h1
                style={{
                  fontSize: "18px",
                  fontWeight: 600,
                  color: "var(--text-primary)",
                  marginBottom: "4px",
                }}
              >
                Chat history
              </h1>
              <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>
                All saved conversations across repositories
              </p>
            </div>

            {histories.length > 0 && (
              <button
                onClick={() => {
                  histories.forEach((h) => localStorage.removeItem(h.key));
                  setHistories([]);
                }}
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
                }}
              >
                <Trash2 size={13} />
                Clear all
              </button>
            )}
          </div>

          {/* Search */}
          {histories.length > 0 && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                padding: "10px 14px",
                marginBottom: "16px",
              }}
            >
              <Search size={15} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search conversations..."
                style={{
                  flex: 1,
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: "var(--text-primary)",
                  fontSize: "13px",
                }}
              />
            </div>
          )}

          {/* Empty state */}
          {histories.length === 0 && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "80px 0",
                gap: "12px",
                color: "var(--text-muted)",
              }}
            >
              <History size={40} />
              <p style={{ fontSize: "14px" }}>No chat history yet</p>
              <p style={{ fontSize: "12px" }}>
                Start a conversation in Ask AI
              </p>
              <button
                onClick={() => navigate("/ask")}
                style={{
                  marginTop: "8px",
                  padding: "8px 18px",
                  background: "var(--accent)",
                  border: "none",
                  borderRadius: "8px",
                  color: "#fff",
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                Go to Ask AI
              </button>
            </div>
          )}

          {/* No search results */}
          {histories.length > 0 && filtered.length === 0 && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                padding: "60px 0",
                gap: "12px",
                color: "var(--text-muted)",
              }}
            >
              <Search size={36} />
              <p style={{ fontSize: "14px" }}>No results for "{search}"</p>
            </div>
          )}

          {/* History list */}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {filtered.map(({ repo, messages, key }) => (
              <div
                key={repo}
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  borderRadius: "10px",
                  overflow: "hidden",
                }}
              >
                {/* Repo header */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "12px 16px",
                    borderBottom: expanded[repo]
                      ? "1px solid var(--border)"
                      : "none",
                    cursor: "pointer",
                  }}
                  onClick={() => toggleExpand(repo)}
                >
                  {expanded[repo] ? (
                    <ChevronDown size={15} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
                  ) : (
                    <ChevronRight size={15} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
                  )}

                  <MessageCircle
                    size={15}
                    style={{ color: "var(--accent)", flexShrink: 0 }}
                  />

                  <span
                    style={{
                      fontSize: "13px",
                      fontWeight: 500,
                      color: "var(--text-primary)",
                      flex: 1,
                    }}
                  >
                    {repo}
                  </span>

                  <span
                    style={{
                      fontSize: "11px",
                      padding: "2px 8px",
                      borderRadius: "20px",
                      background: "var(--accent-dim)",
                      color: "var(--accent)",
                    }}
                  >
                    {messages.length} messages
                  </span>

                  {/* Last message time */}
                  <span
                    style={{ fontSize: "11px", color: "var(--text-muted)" }}
                  >
                    {formatTime(
                      messages[messages.length - 1]?.timestamp
                    )}
                  </span>

                  {/* Actions */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openChat(repo);
                    }}
                    style={{
                      fontSize: "11px",
                      padding: "3px 10px",
                      background: "var(--accent)",
                      border: "none",
                      borderRadius: "5px",
                      color: "#fff",
                      cursor: "pointer",
                    }}
                  >
                    Continue
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteHistory(key, repo);
                    }}
                    style={{
                      padding: "3px 8px",
                      background: "transparent",
                      border: "1px solid #4a2020",
                      borderRadius: "5px",
                      color: "#f87171",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>

                {/* Messages */}
                {expanded[repo] && (
                  <div
                    style={{
                      maxHeight: "400px",
                      overflowY: "auto",
                      padding: "12px 16px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    {messages.map((msg, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: "flex",
                          gap: "10px",
                          flexDirection:
                            msg.role === "user" ? "row-reverse" : "row",
                        }}
                      >
                        <div
                          style={{
                            width: "28px",
                            height: "28px",
                            borderRadius: "50%",
                            background:
                              msg.role === "user"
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
                            <User size={13} style={{ color: "var(--accent)" }} />
                          ) : (
                            <Bot size={13} style={{ color: "var(--text-muted)" }} />
                          )}
                        </div>

                        <div
                          style={{
                            maxWidth: "70%",
                            background:
                              msg.role === "user"
                                ? "var(--accent-dim)"
                                : "var(--bg-secondary)",
                            border: `1px solid ${
                              msg.role === "user"
                                ? "var(--accent)"
                                : "var(--border)"
                            }`,
                            borderRadius: "8px",
                            padding: "8px 12px",
                            fontSize: "12px",
                            lineHeight: "1.6",
                            color: "var(--text-primary)",
                          }}
                        >
                          <p
                            style={{
                              margin: 0,
                              whiteSpace: "pre-wrap",
                              wordBreak: "break-word",
                            }}
                          >
                            {msg.content.length > 300
                              ? msg.content.slice(0, 300) + "..."
                              : msg.content}
                          </p>
                          {msg.timestamp && (
                            <p
                              style={{
                                margin: "4px 0 0",
                                fontSize: "10px",
                                color: "var(--text-muted)",
                              }}
                            >
                              {formatTime(msg.timestamp)}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

export default HistoryPage;