import React, { useState, useEffect } from "react";
import { GitBranch, ChevronDown, Circle } from "lucide-react";
import api from "../services/api";

const Navbar = () => {
  const [repos, setRepos] = useState([]);
  const [selected, setSelected] = useState(
    localStorage.getItem("activeRepo") || ""
  );
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchRepos = async () => {
      setLoading(true);
      try {
        const res = await api.get("/repositories");
        const list = res.data.repositories || [];
        setRepos(list);
        if (!selected && list.length > 0) {
          setSelected(list[0]);
          localStorage.setItem("activeRepo", list[0]);
        }
      } catch (err) {
        console.error("Failed to fetch repositories:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRepos();
  }, []);

  const handleSelect = (repo) => {
    setSelected(repo);
    localStorage.setItem("activeRepo", repo);
    setOpen(false);
    window.dispatchEvent(new CustomEvent("repoChanged", { detail: repo }));
  };

  return (
    <nav
      style={{
        background: "var(--bg-primary)",
        borderBottom: "1px solid var(--border)",
        height: "48px",
        display: "flex",
        alignItems: "center",
        paddingLeft: "16px",
        paddingRight: "16px",
        gap: "12px",
        flexShrink: 0,
        position: "relative",
        zIndex: 50,
      }}
    >
      {/* Logo */}
      <div
        style={{
          width: "28px",
          height: "28px",
          borderRadius: "8px",
          background: "var(--accent)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <GitBranch size={16} color="#fff" />
      </div>

      {/* Repo Selector */}
      <div style={{ position: "relative" }}>
        <button
          onClick={() => setOpen((p) => !p)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            background: "transparent",
            border: "none",
            color: "var(--text-primary)",
            cursor: "pointer",
            fontSize: "13px",
            fontWeight: 500,
            padding: "4px 6px",
            borderRadius: "6px",
            transition: "background 0.15s",
          }}
          onMouseEnter={e => e.currentTarget.style.background = "var(--bg-hover)"}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"}
        >
          <GitBranch size={14} style={{ color: "var(--text-muted)" }} />
          <span>
            {loading
              ? "Loading..."
              : selected || "Select repository"}
          </span>
          <ChevronDown size={14} style={{ color: "var(--text-muted)" }} />
        </button>

        {/* Indexed badge */}
        {selected && (
          <span
            style={{
              marginLeft: "6px",
              fontSize: "11px",
              padding: "2px 8px",
              borderRadius: "20px",
              background: "#0d2b1a",
              color: "#3fb950",
              border: "1px solid #1a4a2a",
              fontWeight: 500,
            }}
          >
            indexed
          </span>
        )}

        {/* Dropdown */}
        {open && (
          <div
            style={{
              position: "absolute",
              top: "calc(100% + 8px)",
              left: 0,
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              borderRadius: "8px",
              minWidth: "220px",
              overflow: "hidden",
              boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
              zIndex: 100,
            }}
          >
            {repos.length === 0 ? (
              <div
                style={{
                  padding: "12px 14px",
                  fontSize: "13px",
                  color: "var(--text-muted)",
                }}
              >
                No repositories indexed yet
              </div>
            ) : (
              repos.map((repo) => (
                <button
                  key={repo}
                  onClick={() => handleSelect(repo)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "9px 14px",
                    background: repo === selected ? "var(--bg-hover)" : "transparent",
                    border: "none",
                    color: repo === selected ? "var(--accent)" : "var(--text-primary)",
                    cursor: "pointer",
                    fontSize: "13px",
                    textAlign: "left",
                    transition: "background 0.1s",
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "var(--bg-hover)"}
                  onMouseLeave={e => {
                    e.currentTarget.style.background =
                      repo === selected ? "var(--bg-hover)" : "transparent";
                  }}
                >
                  <Circle
                    size={6}
                    fill={repo === selected ? "var(--accent)" : "var(--text-muted)"}
                    color={repo === selected ? "var(--accent)" : "var(--text-muted)"}
                  />
                  {repo}
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Right side — AI Powered label */}
      <span
        style={{
          fontSize: "12px",
          color: "var(--text-muted)",
        }}
      >
        AI Powered Code Assistant
      </span>
    </nav>
  );
};

export default Navbar;