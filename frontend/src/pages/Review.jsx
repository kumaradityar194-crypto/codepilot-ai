import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ShieldCheck,
  AlertCircle,
  Copy,
  Check,
  ShieldAlert,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import RepositorySelector from "../components/RepositorySelector";
import { TextSkeleton } from "../components/SkeletonLoader";
import api from "../services/api";

function Review() {
  const [repository, setRepository] = useState(
    localStorage.getItem("activeRepo") || ""
  );
  const [review, setReview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handler = (e) => setRepository(e.detail);
    window.addEventListener("repoChanged", handler);
    return () => window.removeEventListener("repoChanged", handler);
  }, []);

  async function generateReview() {
    if (!repository) {
      setError("Please select a repository first.");
      return;
    }

    setLoading(true);
    setError("");
    setReview("");

    try {
      const res = await api.post("/review", { repository });
      setReview(
        res.data.review ||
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

  function handleCopy() {
    if (!review) return;
    navigator.clipboard.writeText(review).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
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
              AI code review
            </h1>
            <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>
              Find bugs, security issues, and improvements in your codebase
            </p>
          </div>

          {/* Controls */}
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
            <RepositorySelector
              value={repository}
              onChange={setRepository}
            />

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

            <button
              onClick={generateReview}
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
              <ShieldCheck size={14} />
              {loading ? "Reviewing..." : "Review repository"}
            </button>
          </div>

          {/* Skeleton */}
          {loading && <TextSkeleton />}

          {/* Result */}
          {!loading && review && (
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
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "12px",
                    fontWeight: 500,
                    color: "var(--text-muted)",
                  }}
                >
                  <ShieldAlert size={13} />
                  Review results — {repository}
                </div>

                <button
                  onClick={handleCopy}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "4px 10px",
                    background: "transparent",
                    border: "1px solid var(--border)",
                    borderRadius: "6px",
                    color: copied ? "#3fb950" : "var(--text-muted)",
                    fontSize: "12px",
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                >
                  {copied ? (
                    <><Check size={13} />Copied</>
                  ) : (
                    <><Copy size={13} />Copy</>
                  )}
                </button>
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
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {review}
                </ReactMarkdown>
              </div>
            </div>
          )}

          {/* Empty state */}
          {!loading && !review && !error && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "60px 0",
                gap: "12px",
                color: "var(--text-muted)",
              }}
            >
              <ShieldCheck size={40} />
              <p style={{ fontSize: "14px" }}>
                Select a repository and run a code review
              </p>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

export default Review;