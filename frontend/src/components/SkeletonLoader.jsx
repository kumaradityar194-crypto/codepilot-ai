import React from "react";

const shimmer = `
  @keyframes shimmer {
    0% { background-position: -600px 0; }
    100% { background-position: 600px 0; }
  }
`;

const SkeletonBox = ({ width = "100%", height = "16px", borderRadius = "6px", style = {} }) => (
  <>
    <style>{shimmer}</style>
    <div
      style={{
        width,
        height,
        borderRadius,
        background: "linear-gradient(90deg, var(--bg-card) 25%, var(--bg-hover) 50%, var(--bg-card) 75%)",
        backgroundSize: "600px 100%",
        animation: "shimmer 1.5s infinite linear",
        flexShrink: 0,
        ...style,
      }}
    />
  </>
);

// Search result skeleton
export const SearchSkeleton = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
    {[1, 2, 3].map((i) => (
      <div
        key={i}
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          borderRadius: "10px",
          overflow: "hidden",
        }}
      >
        {/* Card header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 14px",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <SkeletonBox width="16px" height="16px" borderRadius="4px" />
          <SkeletonBox width="200px" height="12px" />
          <div style={{ marginLeft: "auto" }}>
            <SkeletonBox width="60px" height="20px" borderRadius="20px" />
          </div>
        </div>
        {/* Code lines */}
        <div style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "8px" }}>
          <SkeletonBox width="90%" height="12px" />
          <SkeletonBox width="75%" height="12px" />
          <SkeletonBox width="85%" height="12px" />
          <SkeletonBox width="60%" height="12px" />
        </div>
      </div>
    ))}
  </div>
);

// Text block skeleton — for Summary and Review
export const TextSkeleton = () => (
  <div
    style={{
      background: "var(--bg-card)",
      border: "1px solid var(--border)",
      borderRadius: "10px",
      overflow: "hidden",
    }}
  >
    {/* Header */}
    <div
      style={{
        padding: "10px 16px",
        borderBottom: "1px solid var(--border)",
        display: "flex",
        alignItems: "center",
        gap: "8px",
      }}
    >
      <SkeletonBox width="16px" height="16px" borderRadius="4px" />
      <SkeletonBox width="150px" height="12px" />
    </div>
    {/* Content lines */}
    <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
      <SkeletonBox width="100%" height="14px" />
      <SkeletonBox width="92%" height="14px" />
      <SkeletonBox width="96%" height="14px" />
      <SkeletonBox width="80%" height="14px" />
      <div style={{ height: "8px" }} />
      <SkeletonBox width="60%" height="16px" borderRadius="4px" />
      <SkeletonBox width="100%" height="12px" />
      <SkeletonBox width="88%" height="12px" />
      <SkeletonBox width="94%" height="12px" />
      <div style={{ height: "8px" }} />
      <SkeletonBox width="50%" height="16px" borderRadius="4px" />
      <SkeletonBox width="100%" height="12px" />
      <SkeletonBox width="76%" height="12px" />
      <SkeletonBox width="90%" height="12px" />
      <SkeletonBox width="65%" height="12px" />
    </div>
  </div>
);

// Code skeleton — for Tests and Explain
export const CodeSkeleton = () => (
  <div
    style={{
      background: "var(--bg-card)",
      border: "1px solid var(--border)",
      borderRadius: "10px",
      overflow: "hidden",
    }}
  >
    {/* Header */}
    <div
      style={{
        padding: "10px 16px",
        borderBottom: "1px solid var(--border)",
        display: "flex",
        alignItems: "center",
        gap: "8px",
      }}
    >
      <SkeletonBox width="16px" height="16px" borderRadius="4px" />
      <SkeletonBox width="180px" height="12px" />
    </div>
    {/* Code lines */}
    <div
      style={{
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        background: "var(--bg-secondary)",
      }}
    >
      {[90, 60, 75, 45, 80, 55, 70, 40, 85, 65, 50, 78].map((w, i) => (
        <SkeletonBox key={i} width={`${w}%`} height="12px" borderRadius="4px" />
      ))}
    </div>
  </div>
);


export default SkeletonBox;