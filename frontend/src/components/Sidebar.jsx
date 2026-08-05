import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutGrid,
  Search,
  MessageCircle,
  FileText,
  BookOpen,
  ShieldCheck,
  FlaskConical,
  History,
  PackageOpen,
} from "lucide-react";

const navItems = [
  { icon: LayoutGrid,    label: "Dashboard", path: "/" },
  { icon: PackageOpen,   label: "Index repo", path: "/index" },
  { icon: Search,        label: "Search",     path: "/search" },
  { icon: MessageCircle, label: "Ask AI",     path: "/ask" },
  { icon: FileText,      label: "Explain",    path: "/explain" },
  { icon: BookOpen,      label: "Summary",    path: "/summary" },
  { icon: ShieldCheck,   label: "Review",     path: "/review" },
  { icon: FlaskConical,  label: "Tests",      path: "/tests" },
  { icon: History,       label: "History",    path: "/history" },
];

const Sidebar = () => {
  return (
    <aside
      style={{
        width: "52px",
        background: "var(--bg-primary)",
        borderRight: "1px solid var(--border)",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: "12px",
        paddingBottom: "12px",
        gap: "4px",
        flexShrink: 0,
      }}
    >
      {navItems.map(({ icon: Icon, label, path }) => (
        <NavLink
          key={path}
          to={path}
          end={path === "/"}
          title={label}
          style={({ isActive }) => ({
            width: "36px",
            height: "36px",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: isActive ? "var(--accent)" : "var(--text-muted)",
            background: isActive ? "var(--accent-dim)" : "transparent",
            transition: "all 0.15s ease",
            textDecoration: "none",
            flexShrink: 0,
          })}
          onMouseEnter={(e) => {
            const el = e.currentTarget;
            const isActive = el.getAttribute("aria-current") === "page";
            if (!isActive) {
              el.style.color = "var(--text-primary)";
              el.style.background = "var(--bg-hover)";
            }
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget;
            const isActive = el.getAttribute("aria-current") === "page";
            if (!isActive) {
              el.style.color = "var(--text-muted)";
              el.style.background = "transparent";
            }
          }}
        >
          <Icon size={18} />
        </NavLink>
      ))}
    </aside>
  );
};

export default Sidebar;