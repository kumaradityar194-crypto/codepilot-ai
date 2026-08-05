import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  PackageOpen,
  Search,
  MessageCircle,
  FileText,
  FunctionSquare,
  BookOpen,
  ShieldCheck,
  FlaskConical,
  Sparkles,
  Clock,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import api from "../services/api";

const features = [
  {
    icon: PackageOpen,
    title: "Index repo",
    description: "Clone and embed",
    path: "/index",
  },
  {
    icon: Search,
    title: "Semantic search",
    description: "Find by meaning",
    path: "/search",
  },
  {
    icon: FileText,
    title: "Explain file",
    description: "Whole-file walkthrough",
    path: "/explain",
  },
  {
    icon: FunctionSquare,
    title: "Explain function",
    description: "Line by line",
    path: "/explain",
  },
  {
    icon: ShieldCheck,
    title: "Code review",
    description: "Bugs and smells",
    path: "/review",
  },
  {
    icon: FlaskConical,
    title: "Generate tests",
    description: "Pytest cases",
    path: "/tests",
  },
];

const StatCard = ({ label, value }) => (
  <div
    style={{
      background: "var(--bg-card)",
      border: "1px solid var(--border)",
      borderRadius: "8px",
      padding: "12px 16px",
      flex: 1,
    }}
  >
    <p style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "4px" }}>
      {label}
    </p>
    <p style={{ fontSize: "22px", fontWeight: 600, color: "var(--text-primary)" }}>
      {value}
    </p>
  </div>
);

const FeatureCard = ({ icon: Icon, title, description, onClick }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? "var(--bg-hover)" : "var(--bg-card)",
        border: `1px solid ${hovered ? "var(--border-hover)" : "var(--border)"}`,
        borderRadius: "10px",
        padding: "14px",
        cursor: "pointer",
        transition: "all 0.15s ease",
      }}
    >
      <Icon
        size={20}
        style={{ color: "var(--accent)", marginBottom: "8px" }}
      />
      <p style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-primary)", marginBottom: "2px" }}>
        {title}
      </p>
      <p style={{ fontSize: "11px", color: "var(--text-muted)" }}>
        {description}
      </p>
    </div>
  );
};

const ActivityItem = ({ icon: Icon, title, meta }) => (
  <div
    style={{
      display: "flex",
      alignItems: "flex-start",
      gap: "10px",
      padding: "10px 14px",
      borderBottom: "1px solid var(--border)",
    }}
  >
    <Icon size={15} style={{ color: "var(--text-muted)", marginTop: "1px", flexShrink: 0 }} />
    <div>
      <p style={{ fontSize: "12px", fontWeight: 500, color: "var(--text-primary)" }}>
        {title}
      </p>
      <p style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "1px" }}>
        {meta}
      </p>
    </div>
  </div>
);

const Home = () => {
  const navigate = useNavigate();
  const [activeRepo, setActiveRepo] = useState(
    localStorage.getItem("activeRepo") || ""
  );
  const [repoCount, setRepoCount] = useState(0);
  const [askQuery, setAskQuery] = useState("");

  useEffect(() => {
    const handler = (e) => setActiveRepo(e.detail);
    window.addEventListener("repoChanged", handler);
    return () => window.removeEventListener("repoChanged", handler);
  }, []);

  useEffect(() => {
    api.get("/repositories")
      .then((res) => setRepoCount(res.data.repositories?.length || 0))
      .catch(() => {});
  }, []);

  const handleAsk = () => {
    if (askQuery.trim()) {
      localStorage.setItem("pendingQuery", askQuery.trim());
      navigate("/ask");
    } else {
      navigate("/ask");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>

      <Navbar />

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

        <Sidebar />

        <main
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "16px",
            background: "var(--bg-secondary)",
          }}
        >
          {/* Stat row */}
          <div style={{ display: "flex", gap: "8px", marginBottom: "14px" }}>
            <StatCard label="Repositories" value={repoCount} />
            <StatCard label="Status" value={repoCount > 0 ? "Ready" : "No repos"} />
            <StatCard label="Backend" value="Online" />
            <StatCard
              label="Active repo"
              value={activeRepo ? activeRepo.split("/").pop() || activeRepo : "—"}
            />
          </div>

          {/* Ask bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              borderRadius: "8px",
              padding: "10px 14px",
              marginBottom: "14px",
              cursor: "text",
            }}
            onClick={() => document.getElementById("ask-input").focus()}
          >
            <Sparkles size={16} style={{ color: "var(--accent)", flexShrink: 0 }} />
            <input
              id="ask-input"
              value={askQuery}
              onChange={(e) => setAskQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAsk()}
              placeholder="Ask anything about this codebase"
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                color: "var(--text-primary)",
                fontSize: "13px",
              }}
            />
            <span
              onClick={handleAsk}
              style={{
                fontSize: "11px",
                color: "var(--text-muted)",
                border: "1px solid var(--border)",
                borderRadius: "4px",
                padding: "2px 8px",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              enter
            </span>
          </div>

          {/* Feature grid + Activity panel */}
          <div style={{ display: "flex", gap: "12px" }}>

            {/* Feature cards */}
            <div
              style={{
                flex: "1 1 0",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "8px",
                alignContent: "start",
              }}
            >
              {features.map((f) => (
                <FeatureCard
                  key={f.title}
                  icon={f.icon}
                  title={f.title}
                  description={f.description}
                  onClick={() => navigate(f.path)}
                />
              ))}
            </div>

            {/* Recent activity */}
            <div
              style={{
                width: "240px",
                flexShrink: 0,
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
                borderRadius: "10px",
                overflow: "hidden",
                alignSelf: "start",
              }}
            >
              <div
                style={{
                  padding: "10px 14px",
                  borderBottom: "1px solid var(--border)",
                  fontSize: "12px",
                  fontWeight: 500,
                  color: "var(--text-muted)",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <Clock size={13} />
                Recent activity
              </div>

              {activeRepo ? (
                <>
                  <ActivityItem
                    icon={FlaskConical}
                    title="Tests ready"
                    meta={`${activeRepo} · now`}
                  />
                  <ActivityItem
                    icon={ShieldCheck}
                    title="Review available"
                    meta={`${activeRepo} · now`}
                  />
                  <ActivityItem
                    icon={MessageCircle}
                    title="Ask AI ready"
                    meta="Connected to backend"
                  />
                  <ActivityItem
                    icon={PackageOpen}
                    title="Repo indexed"
                    meta={`${repoCount} repos total`}
                  />
                </>
              ) : (
                <div
                  style={{
                    padding: "20px 14px",
                    fontSize: "12px",
                    color: "var(--text-muted)",
                    textAlign: "center",
                  }}
                >
                  Index a repository to see activity
                </div>
              )}
            </div>

          </div>
        </main>
      </div>
    </div>
  );
};

export default Home;