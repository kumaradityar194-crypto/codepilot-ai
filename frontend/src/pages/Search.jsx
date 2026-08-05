import { useState, useEffect } from "react";
import { Search as SearchIcon, FileCode2, AlertCircle, SearchX } from "lucide-react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import RepositorySelector from "../components/RepositorySelector";
import SearchBox from "../components/SearchBox";
import { SearchSkeleton } from "../components/SkeletonLoader";
import api from "../services/api";

function Search() {
  const [repository, setRepository] = useState(
    localStorage.getItem("activeRepo") || ""
  );
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    const handler = (e) => setRepository(e.detail);
    window.addEventListener("repoChanged", handler);
    return () => window.removeEventListener("repoChanged", handler);
  }, []);

  async function searchCode() {
    if (!repository) {
      setError("Please select a repository first.");
      return;
    }
    if (!query.trim()) {
      setError("Please enter a search query.");
      return;
    }

    setLoading(true);
    setError("");
    setSearched(false);

    try {
      const res = await api.post("/search", {
        repository,
        query: query.trim(),
      });
      setResults(res.data.results || []);
      setSearched(true);
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
        "Search failed. Make sure the backend is running."
      );
      setResults([]);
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
              Semantic search
            </h1>
            <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>
              Search your codebase by meaning, not just keywords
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

            <div style={{ display: "flex", gap: "10px" }}>
              <div style={{ flex: 1 }}>
                <SearchBox
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. how is authentication handled?"
                  onEnter={searchCode}
                />
              </div>
              <button
                onClick={searchCode}
                disabled={loading}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "10px 18px",
                  background: loading ? "var(--bg-hover)" : "var(--accent)",
                  border: "none",
                  borderRadius: "8px",
                  color: loading ? "var(--text-muted)" : "#fff",
                  fontSize: "13px",
                  fontWeight: 500,
                  cursor: loading ? "not-allowed" : "pointer",
                  flexShrink: 0,
                  transition: "background 0.15s",
                }}
              >
                <SearchIcon size={15} />
                {loading ? "Searching..." : "Search"}
              </button>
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
          </div>

          {/* Skeleton */}
          {loading && <SearchSkeleton />}

          {/* Results */}
          {!loading && searched && (
            <>
              <p
                style={{
                  fontSize: "12px",
                  color: "var(--text-muted)",
                  marginBottom: "12px",
                }}
              >
                {results.length > 0
                  ? `${results.length} result${results.length > 1 ? "s" : ""} found`
                  : ""}
              </p>

              {results.length === 0 ? (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "60px 0",
                    gap: "12px",
                  }}
                >
                  <SearchX size={36} style={{ color: "var(--text-muted)" }} />
                  <p style={{ fontSize: "14px", color: "var(--text-muted)" }}>
                    No results found for "{query}"
                  </p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {results.map((item, index) => (
                    <ResultCard key={index} item={item} index={index} />
                  ))}
                </div>
              )}
            </>
          )}

          {/* Initial state */}
          {!loading && !searched && !error && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "60px 0",
                gap: "12px",
              }}
            >
              <SearchIcon size={36} style={{ color: "var(--text-muted)" }} />
              <p style={{ fontSize: "14px", color: "var(--text-muted)" }}>
                Enter a query to search your codebase
              </p>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

const ResultCard = ({ item, index }) => {
  const [hovered, setHovered] = useState(false);

  const file =
    item.file ||
    item.metadata?.source ||
    item.source ||
    "Unknown file";

  const snippet =
    item.snippet ||
    item.content ||
    item.page_content ||
    item.text ||
    "";

  const score = item.score ?? item.relevance_score ?? null;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? "var(--bg-hover)" : "var(--bg-card)",
        border: `1px solid ${hovered ? "var(--border-hover)" : "var(--border)"}`,
        borderRadius: "10px",
        overflow: "hidden",
        transition: "all 0.15s ease",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "10px 14px",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <FileCode2 size={15} style={{ color: "var(--accent)", flexShrink: 0 }} />
        <span
          style={{
            flex: 1,
            fontSize: "12px",
            fontWeight: 500,
            color: "var(--accent)",
            fontFamily: "monospace",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {file}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {score !== null && (
            <span
              style={{
                fontSize: "11px",
                padding: "2px 8px",
                borderRadius: "20px",
                background: "var(--accent-dim)",
                color: "var(--accent)",
              }}
            >
              {(score * 100).toFixed(0)}% match
            </span>
          )}
          <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>
            #{index + 1}
          </span>
        </div>
      </div>

      <pre
        style={{
          margin: 0,
          padding: "14px",
          fontSize: "12px",
          lineHeight: "1.6",
          color: "var(--text-primary)",
          background: "transparent",
          overflowX: "auto",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          fontFamily: "monospace",
        }}
      >
        {snippet || "No preview available"}
      </pre>
    </div>
  );
};

export default Search;