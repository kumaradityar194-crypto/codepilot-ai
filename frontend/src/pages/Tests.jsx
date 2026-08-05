import { useState, useEffect } from "react";
import {
  FlaskConical,
  AlertCircle,
  Copy,
  Check,
  Download,
  Code2,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import RepositorySelector from "../components/RepositorySelector";
import { CodeSkeleton } from "../components/SkeletonLoader";
import api from "../services/api";

function Tests() {
  const [repository, setRepository] = useState(
    localStorage.getItem("activeRepo") || ""
  );
  const [file, setFile] = useState("");
  const [tests, setTests] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handler = (e) => setRepository(e.detail);
    window.addEventListener("repoChanged", handler);
    return () => window.removeEventListener("repoChanged", handler);
  }, []);

  async function generateTests() {
    if (!repository) {
      setError("Please select a repository first.");
      return;
    }
    if (!file.trim()) {
      setError("Please enter a file path.");
      return;
    }

    setLoading(true);
    setError("");
    setTests("");

    try {
      const res = await api.post("/generate-tests", {
        repository,
        file: file.trim(),
      });

      setTests(
        res.data.tests ||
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
    if (!tests) return;
    navigator.clipboard.writeText(tests).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function handleDownload() {
    if (!tests) return;
    const fileName = file
      ? `test_${file.split("/").pop().replace(".py", "")}.py`
      : "generated_tests.py";
    const blob = new Blob([tests], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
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
              Test generator
            </h1>
            <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>
              Automatically generate pytest cases for any file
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
                placeholder="File path — e.g. src/auth.py"
                onKeyDown={(e) => e.key === "Enter" && generateTests()}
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
              onClick={generateTests}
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
              <FlaskConical size={14} />
              {loading ? "Generating..." : "Generate tests"}
            </button>
          </div>

          {/* Skeleton */}
          {loading && <CodeSkeleton />}

          {/* Result */}
          {!loading && tests && (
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
                  <FlaskConical size={13} />
                  {file
                    ? `test_${file.split("/").pop()}`
                    : "generated_tests.py"}
                </div>

                <div style={{ display: "flex", gap: "8px" }}>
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
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.borderColor = "var(--border-hover)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.borderColor = "var(--border)")
                    }
                  >
                    {copied ? (
                      <><Check size={13} />Copied</>
                    ) : (
                      <><Copy size={13} />Copy</>
                    )}
                  </button>

                  <button
                    onClick={handleDownload}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      padding: "4px 10px",
                      background: "transparent",
                      border: "1px solid var(--border)",
                      borderRadius: "6px",
                      color: "var(--text-muted)",
                      fontSize: "12px",
                      cursor: "pointer",
                      transition: "all 0.15s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "var(--border-hover)";
                      e.currentTarget.style.color = "var(--text-primary)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "var(--border)";
                      e.currentTarget.style.color = "var(--text-muted)";
                    }}
                  >
                    <Download size={13} />
                    Download
                  </button>
                </div>
              </div>

              <pre
                style={{
                  margin: 0,
                  padding: "20px",
                  fontSize: "12px",
                  lineHeight: "1.6",
                  color: "var(--text-primary)",
                  background: "var(--bg-secondary)",
                  overflowX: "auto",
                  whiteSpace: "pre",
                  fontFamily: "monospace",
                }}
              >
                {tests}
              </pre>
            </div>
          )}

          {/* Empty state */}
          {!loading && !tests && !error && (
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
              <FlaskConical size={40} />
              <p style={{ fontSize: "14px" }}>
                Select a repository and file to generate tests
              </p>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

export default Tests;