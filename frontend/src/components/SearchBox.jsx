import React from "react";
import { Search } from "lucide-react";

const SearchBox = ({ value, onChange, placeholder, onEnter }) => {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        background: "var(--bg-card)",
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
      <Search
        size={15}
        style={{ color: "var(--text-muted)", flexShrink: 0 }}
      />
      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder || "Search..."}
        onKeyDown={(e) => e.key === "Enter" && onEnter?.()}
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
  );
};

export default SearchBox;