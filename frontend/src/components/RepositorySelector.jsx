import { useEffect, useState } from "react";
import { ChevronDown, GitBranch } from "lucide-react";
import api from "../services/api";

function RepositorySelector({ value, onChange }) {
  const [repositories, setRepositories] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    async function loadRepositories() {
      try {
        const res = await api.get("/repositories");
        const list = res.data.repositories || [];
        setRepositories(list);

        const saved = localStorage.getItem("activeRepo");
        if (saved && list.includes(saved)) {
          onChange(saved);
        } else if (list.length > 0) {
          onChange(list[0]);
          localStorage.setItem("activeRepo", list[0]);
        }
      } catch (err) {
        console.error("Failed to load repositories:", err);
      }
    }
    loadRepositories();
  }, []);

  useEffect(() => {
    const handler = (e) => {
      onChange(e.detail);
    };
    window.addEventListener("repoChanged", handler);
    return () => window.removeEventListener("repoChanged", handler);
  }, []);

  const handleSelect = (repo) => {
    onChange(repo);
    localStorage.setItem("activeRepo", repo);
    window.dispatchEvent(new CustomEvent("repoChanged", { detail: repo }));
    setOpen(false);
  };

  return (
    <div style={{ position: "relative", width: "100%" }}>

      {/* Trigger button */}
      <button
        onClick={() => setOpen((p) => !p)}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          borderRadius: "8px",
          padding: "10px 14px",
          color: value ? "var(--text-primary)" : "var(--text-muted)",
          fontSize: "13px",
          cursor: "pointer",
          transition: "border-color 0.15s",
        }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.borderColor = "var(--border-hover)")
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.borderColor = "var(--border)")
        }
      >
        <GitBranch size={15} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
        <span style={{ flex: 1, textAlign: "left" }}>
          {value || "Select repository"}
        </span>
        <ChevronDown
          size={15}
          style={{
            color: "var(--text-muted)",
            flexShrink: 0,
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.15s",
          }}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            left: 0,
            right: 0,
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            overflow: "hidden",
            boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
            zIndex: 100,
          }}
        >
          {repositories.length === 0 ? (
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
            repositories.map((repo) => (
              <button
                key={repo}
                onClick={() => handleSelect(repo)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "10px 14px",
                  background: repo === value ? "var(--bg-hover)" : "transparent",
                  border: "none",
                  color: repo === value ? "var(--accent)" : "var(--text-primary)",
                  fontSize: "13px",
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "background 0.1s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "var(--bg-hover)")
                }
                onMouseLeave={(e) => {
                  e.currentTarget.style.background =
                    repo === value ? "var(--bg-hover)" : "transparent";
                }}
              >
                <GitBranch size={13} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
                {repo}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default RepositorySelector;