import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import remarkGfm from "remark-gfm";
import {
  FileText,
  FunctionSquare,
  AlertCircle,
  Code2,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import RepositorySelector from "../components/RepositorySelector";
import LoadingSpinner from "../components/LoadingSpinner";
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

const TABS = [
  { id: "file", label: "Explain file", icon: FileText },
  { id: "function", label: "Explain function", icon: FunctionSquare },
];

function Explain() {
  const [tab, setTab] = useState("file");
  const [repository, setRepository] = useState(
    localStorage.getItem("activeRepo") || ""
  );
  const [file, setFile] = useState("");
  const [fn, setFn] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const handler = (e) => setRepository(e.detail);
    window.addEventListener("repoChanged", handler);
    return () => window.removeEventListener("repoChanged", handler);
  }, []);

  useEffect(() => {
    setResult("");
    setError("");
  }, [tab]);

  async function handleExplain() {
    if (!repository) {
      setError("Please select a repository first.");
      return;
    }
    if (!file.trim()) {
      setError("Please enter a file path.");
      return;
    }
    if (tab === "function" && !fn.trim()) {
      setError("Please enter a function name.");
      return;
    }

    setLoading(true);
    setError("");
    setResult("");

    try {
      let res;

      if (tab === "file") {
        res = await api.post("/explain-file", {
          repository,
          file: file.trim(),
        });
      } else {
        res = await api.post("/explain-function", {
          repository,
          file: file.trim(),
          function: fn.trim(),
        });
      }

      setResult(
        res.data.explanation ||
        res.data.answer ||
        res.data.result ||
        JSON.stringify(res.data, null, 2)
      );
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
        "Request failed. Make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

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
          <div style={{ marginBottom: "20px" }}>
            <h1
              style={{
                fontSize: "18px",
                fontWeight: 600,
                color: "var(--text-primary)",
                marginBottom: "4px",
              }}
            >
              Explain
            </h1>
            <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>
              Understand any file or function in your codebase
            </p>
          </div>

          {/* Card */}
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              borderRadius: "10px",
              overflow: "hidden",
              marginBottom: "20px",
            }}
          >
            {/* Tabs */}
            <div
              style={{
                display: "flex",
                borderBottom: "1px solid var(--border)",
              }}
            >
              {TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "11px 18px",
                    fontSize: "13px",
                    fontWeight: tab === id ? 500 : 400,
                    color: tab === id ? "var(--accent)" : "var(--text-muted)",
                    background: "transparent",
                    border: "none",
                    borderBottom: tab === id
                      ? "2px solid var(--accent)"
                      : "2px solid transparent",
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                >
                  <Icon size={14} />
                  {label}
                </button>
              ))}
            </div>

            {/* Inputs */}
            <div
              style={{
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <RepositorySelector
                value={repository}
                onChange={setRepository}
              />

              {/* File path */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  background: "var(--bg-secondary)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  padding: "10px 14px",
                  transition: "border-color 0.15s",
                }}
                onFocusCapture={(e) =>
                  (e.currentTarget.style.borderColor = "var(--accent)")
                }
                onBlurCapture={(e) =>
                  (e.currentTarget.style.borderColor = "var(--border)")
                }
              >
                <Code2
                  size={15}
                  style={{ color: "var(--text-muted)", flexShrink: 0 }}
                />
                <input
                  value={file}
                  onChange={(e) => setFile(e.target.value)}
                  placeholder="File path — e.g. src/main.py"
                  style={{
                    flex: 1,
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    color: "var(--text-primary)",
                    fontSize: "13px",
                    fontFamily: "monospace",
                  }}
                />
              </div>

              {/* Function name */}
              {tab === "function" && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    background: "var(--bg-secondary)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                    padding: "10px 14px",
                    transition: "border-color 0.15s",
                  }}
                  onFocusCapture={(e) =>
                    (e.currentTarget.style.borderColor = "var(--accent)")
                  }
                  onBlurCapture={(e) =>
                    (e.currentTarget.style.borderColor = "var(--border)")
                  }
                >
                  <FunctionSquare
                    size={15}
                    style={{ color: "var(--text-muted)", flexShrink: 0 }}
                  />
                  <input
                    value={fn}
                    onChange={(e) => setFn(e.target.value)}
                    placeholder="Function name — e.g. authenticate_user"
                    style={{
                      flex: 1,
                      background: "transparent",
                      border: "none",
                      outline: "none",
                      color: "var(--text-primary)",
                      fontSize: "13px",
                      fontFamily: "monospace",
                    }}
                  />
                </div>
              )}

              {/* Error */}
              {error && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "10px 14px",
                    background: "#2a1515",
                    border: "1px solid #4a2020",
                    borderRadius: "8px",
                    color: "#f87171",
                    fontSize: "13px",
                  }}
                >
                  <AlertCircle size={15} style={{ flexShrink: 0 }} />
                  {error}
                </div>
              )}

              {/* Submit button */}
              <button
                onClick={handleExplain}
                disabled={loading}
                style={{
                  alignSelf: "flex-start",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "9px 20px",
                  background: loading ? "var(--bg-hover)" : "var(--accent)",
                  border: "none",
                  borderRadius: "8px",
                  color: loading ? "var(--text-muted)" : "#fff",
                  fontSize: "13px",
                  fontWeight: 500,
                  cursor: loading ? "not-allowed" : "pointer",
                  transition: "background 0.15s",
                }}
              >
                {tab === "file" ? (
                  <FileText size={14} />
                ) : (
                  <FunctionSquare size={14} />
                )}
                {loading
                  ? "Explaining..."
                  : tab === "file"
                  ? "Explain file"
                  : "Explain function"}
              </button>
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <LoadingSpinner
              text={tab === "file" ? "Analyzing file..." : "Analyzing function..."}
            />
          )}

          {/* Result */}
          {!loading && result && (
            <div
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
                borderRadius: "10px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  padding: "10px 16px",
                  borderBottom: "1px solid var(--border)",
                  fontSize: "12px",
                  fontWeight: 500,
                  color: "var(--text-muted)",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                {tab === "file" ? (
                  <FileText size={13} />
                ) : (
                  <FunctionSquare size={13} />
                )}
                {tab === "file" ? "File explanation" : "Function explanation"}
              </div>

              <div
                style={{
                  padding: "20px",
                  fontSize: "13px",
                  lineHeight: "1.7",
                  color: "var(--text-primary)",
                }}
                className="markdown-body"
              >
                <MarkdownRenderer content={result} />
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

export default Explain;