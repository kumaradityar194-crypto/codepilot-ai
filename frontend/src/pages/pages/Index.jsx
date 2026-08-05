import { useState, useEffect } from "react";
import {
  PackageOpen,
  GitBranch,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ExternalLink,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import api from "../services/api";

const EXAMPLE_REPOS = [
  "https://github.com/pallets/click",
  "https://github.com/pallets/flask",
  "https://github.com/mitsuhiko/pluginbase",
  "https://github.com/kennethreitz/records",
];

function Index() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [indexedRepos, setIndexedRepos] = useState([]);

  useEffect(() => {
    api.get("/repositories")
      .then((res) => setIndexedRepos(res.data.repositories || []))
      .catch(() => {});
  }, [result]);

  async function handleIndex() {
    if (!url.trim()) {
      setError("Please enter a GitHub URL.");
      return;
    }
    if (!url.startsWith("https://github.com/")) {
      setError("Please enter a valid GitHub URL starting with https://github.com/");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await api.post("/index", {
        github_url: url.trim(),
      });

      setResult(res.data);

      // Update active repo
      const repoName = res.data.repository;
      if (repoName) {
        localStorage.setItem("activeRepo", repoName);
        window.dispatchEvent(
          new CustomEvent("repoChanged", { detail: repoName })
        );
      }
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
        "Indexing failed. Make sure the GitHub URL is correct and backend is running."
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
              Index repository
            </h1>
            <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>
              Clone and embed any public GitHub repository
            </p>
          </div>

          {/* Input card */}
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              borderRadius: "10px",
              padding: "16px",
              marginBottom: "20px",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            {/* URL input */}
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
              <GitBranch
                size={15}
                style={{ color: "var(--text-muted)", flexShrink: 0 }}
              />
              <input
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setError("");
                }}
                onKeyDown={(e) => e.key === "Enter" && handleIndex()}
                placeholder="https://github.com/owner/repository"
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

            {/* Index button */}
            <button
              onClick={handleIndex}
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
              {loading ? (
                <>
                  <Loader2
                    size={14}
                    style={{
                      animation: "spin 1s linear infinite",
                    }}
                  />
                  Indexing... this may take a few minutes
                  <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                </>
              ) : (
                <>
                  <PackageOpen size={14} />
                  Index repository
                </>
              )}
            </button>

            {/* Loading note */}
            {loading && (
              <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                Cloning and embedding the repository — do not close this tab.
              </p>
            )}
          </div>

          {/* Success result */}
          {result && (
            <div
              style={{
                background: "var(--bg-card)",
                border: "1px solid #1a4a2a",
                borderRadius: "10px",
                overflow: "hidden",
                marginBottom: "20px",
              }}
            >
              {/* Header */}
              <div
                style={{
                  padding: "10px 16px",
                  borderBottom: "1px solid #1a4a2a",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  background: "#0d2b1a",
                }}
              >
                <CheckCircle2 size={15} color="#3fb950" />
                <span
                  style={{
                    fontSize: "13px",
                    fontWeight: 500,
                    color: "#3fb950",
                  }}
                >
                  Repository indexed successfully
                </span>
              </div>

              {/* Stats */}
              <div
                style={{
                  display: "flex",
                  gap: "0",
                  padding: "16px",
                  gap: "12px",
                }}
              >
                <StatBox label="Repository" value={result.repository} />
                <StatBox label="Documents" value={result.documents} />
                <StatBox label="Chunks" value={result.chunks} />
                <StatBox label="Status" value={result.status} />
              </div>

              <div
                style={{
                  padding: "0 16px 16px",
                  fontSize: "12px",
                  color: "var(--text-muted)",
                }}
              >
                Repository is now active in the Navbar. You can search, ask, explain, review, and generate tests.
              </div>
            </div>
          )}

          {/* Example repos */}
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              borderRadius: "10px",
              overflow: "hidden",
              marginBottom: "20px",
            }}
          >
            <div
              style={{
                padding: "10px 16px",
                borderBottom: "1px solid var(--border)",
                fontSize: "12px",
                fontWeight: 500,
                color: "var(--text-muted)",
              }}
            >
              Example repositories to try
            </div>
            {EXAMPLE_REPOS.map((repo) => (
              <div
                key={repo}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 16px",
                  borderBottom: "1px solid var(--border)",
                  cursor: "pointer",
                  transition: "background 0.1s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "var(--bg-hover)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
                onClick={() => setUrl(repo)}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <GitBranch size={13} style={{ color: "var(--text-muted)" }} />
                  <span style={{ fontSize: "13px", color: "var(--text-primary)", fontFamily: "monospace" }}>
                    {repo.replace("https://github.com/", "")}
                  </span>
                </div>
                <ExternalLink size={13} style={{ color: "var(--text-muted)" }} />
              </div>
            ))}
          </div>

          {/* Already indexed repos */}
          {indexedRepos.length > 0 && (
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
                }}
              >
                Already indexed ({indexedRepos.length})
              </div>
              {indexedRepos.map((repo) => (
                <div
                  key={repo}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "10px 16px",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  <div
                    style={{
                      width: "6px",
                      height: "6px",
                      borderRadius: "50%",
                      background: "#3fb950",
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      fontSize: "13px",
                      color: "var(--text-primary)",
                      fontFamily: "monospace",
                    }}
                  >
                    {repo}
                  </span>
                  <span
                    style={{
                      marginLeft: "auto",
                      fontSize: "11px",
                      padding: "2px 8px",
                      borderRadius: "20px",
                      background: "#0d2b1a",
                      color: "#3fb950",
                      border: "1px solid #1a4a2a",
                    }}
                  >
                    indexed
                  </span>
                </div>
              ))}
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

const StatBox = ({ label, value }) => (
  <div
    style={{
      flex: 1,
      background: "var(--bg-secondary)",
      border: "1px solid var(--border)",
      borderRadius: "8px",
      padding: "10px 14px",
    }}
  >
    <p style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "4px" }}>
      {label}
    </p>
    <p style={{ fontSize: "16px", fontWeight: 600, color: "var(--text-primary)" }}>
      {String(value)}
    </p>
  </div>
);

export default Index;