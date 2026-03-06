"use client";
import { useState } from "react";
import { C } from "../lib";

export function Spinner() {
  return (
    <div style={{
      width: 16, height: 16,
      border: `2px solid ${C.bor}`,
      borderTopColor: C.acc,
      borderRadius: "50%",
      animation: "spin .7s linear infinite",
      flexShrink: 0,
    }} />
  );
}

export function Panel({ children, style }) {
  return (
    <div style={{
      background: C.sur, border: `1px solid ${C.bor}`,
      borderRadius: 12, overflow: "hidden", ...style
    }}>
      {children}
    </div>
  );
}

export function PanelHeader({ title, action }) {
  return (
    <div style={{
      padding: "13px 18px", borderBottom: `1px solid ${C.bor}`,
      background: C.sur2, display: "flex", alignItems: "center", justifyContent: "space-between"
    }}>
      <span style={{ fontSize: 13, fontWeight: 600, color: C.tx }}>{title}</span>
      {action}
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <label style={{ fontSize: 10, color: C.tx3, letterSpacing: "0.06em", textTransform: "uppercase" }}>
        {label}
      </label>
      {children}
    </div>
  );
}

export function BtnRow({ children }) {
  return (
    <div style={{ padding: "13px 18px", display: "flex", gap: 10, borderTop: `1px solid ${C.bor}` }}>
      {children}
    </div>
  );
}

export function Btn({ primary, onClick, disabled, children, style }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        display: "inline-flex", alignItems: "center", gap: 7,
        padding: "9px 18px", borderRadius: 8,
        fontFamily: "Georgia, serif", fontSize: 13,
        fontWeight: primary ? 600 : 400,
        cursor: disabled ? "not-allowed" : "pointer",
        border: primary ? "none" : `1px solid ${C.bor}`,
        background: primary ? C.acc : "transparent",
        color: primary ? "#0f0f11" : C.tx2,
        opacity: disabled ? 0.55 : 1,
        transition: "all .15s",
        ...style,
      }}
    >
      {children}
    </button>
  );
}

export function CopyBtn({ getText }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(getText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} style={{
      fontSize: 11, color: C.tx3, background: C.sur2,
      border: `1px solid ${C.bor}`, borderRadius: 6,
      padding: "3px 10px", cursor: "pointer",
    }}>
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

export function Output({ sections, loading, label }) {
  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, color: C.tx2, fontSize: 13, padding: "40px 20px", justifyContent: "center" }}>
      <Spinner /> {label || "Generating..."}
    </div>
  );
  if (!sections) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 180, color: C.tx3, fontSize: 13, gap: 8, textAlign: "center" }}>
      <div style={{ fontSize: 28, opacity: .3 }}>📋</div>
      <div>Output will appear here</div>
    </div>
  );
  return (
    <div style={{ animation: "fadeUp .3s ease" }}>
      {sections.map((s, i) => (
        <div key={i} style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: C.acc, marginBottom: 5, fontWeight: 700 }}>
            {s.title}
          </div>
          <div style={{ fontSize: 13, lineHeight: 1.8, color: C.tx, whiteSpace: "pre-wrap" }}>
            {s.body}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Disclaimer() {
  return (
    <div style={{
      background: "rgba(201,123,90,.08)", border: `1px solid rgba(201,123,90,.2)`,
      borderRadius: 8, padding: "10px 14px", fontSize: 12, color: C.warn,
      marginBottom: 24, display: "flex", gap: 10, lineHeight: 1.5,
    }}>
      <span>⚠</span>
      <span><strong>Training use only.</strong> Do not enter real client names or PHI. Always review AI-generated output before clinical use.</span>
    </div>
  );
}

export function Badge({ children }) {
  return (
    <div style={{
      background: "rgba(123,158,135,.15)", color: C.acc2,
      border: `1px solid rgba(123,158,135,.25)`,
      borderRadius: 20, padding: "4px 12px", fontSize: 11,
    }}>
      {children}
    </div>
  );
}

export function PageHeader({ title, subtitle, badge }) {
  return (
    <div style={{
      background: C.sur, borderBottom: `1px solid ${C.bor}`,
      padding: "16px 32px", display: "flex", alignItems: "center", justifyContent: "space-between",
      position: "sticky", top: 0, zIndex: 10,
    }}>
      <div>
        <div style={{ fontSize: 20, fontFamily: "Georgia, serif", color: C.tx }}>{title}</div>
        <div style={{ fontSize: 12, color: C.tx3, marginTop: 2 }}>{subtitle}</div>
      </div>
      {badge && <Badge>{badge}</Badge>}
    </div>
  );
}

export function Tabs({ tabs, active, onChange }) {
  return (
    <div style={{ display: "flex", borderBottom: `1px solid ${C.bor}`, background: C.sur2 }}>
      {tabs.map(([id, label]) => (
        <div
          key={id}
          onClick={() => onChange(id)}
          style={{
            padding: "11px 20px", fontSize: 13, cursor: "pointer",
            color: active === id ? C.acc2 : C.tx3,
            borderBottom: `2px solid ${active === id ? C.acc : "transparent"}`,
            background: active === id ? "rgba(123,158,135,.05)" : "transparent",
            transition: "all .15s",
          }}
        >
          {label}
        </div>
      ))}
    </div>
  );
}

export function TwoCol({ children }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
      {children}
    </div>
  );
}

export function DropZone({ onFile, file, accept, label, hint }) {
  const [drag, setDrag] = useState(false);
  const inputRef = useState(null);
  const ref = { current: null };

  return (
    <div>
      <div
        style={{
          border: `2px dashed ${drag ? C.acc : C.bor}`, borderRadius: 10,
          padding: "28px 20px", textAlign: "center", cursor: "pointer",
          background: drag ? "rgba(123,158,135,.06)" : C.sur2,
          color: drag ? C.acc2 : C.tx3, transition: "all .2s",
        }}
        onDragOver={e => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={e => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) onFile(f); }}
        onClick={() => ref.current?.click()}
      >
        <input
          ref={ref}
          type="file"
          accept={accept}
          style={{ display: "none" }}
          onChange={e => { if (e.target.files[0]) onFile(e.target.files[0]); }}
        />
        <div style={{ fontSize: 26, marginBottom: 6 }}>📄</div>
        <div style={{ fontSize: 13, fontWeight: 600, color: file ? C.acc2 : C.tx2 }}>
          {file ? file.name : label}
        </div>
        {hint && <div style={{ fontSize: 11, marginTop: 4 }}>{hint}</div>}
      </div>
      {file && (
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 10 }}>
          <span style={{ background: "rgba(123,158,135,.15)", color: C.acc2, border: `1px solid rgba(123,158,135,.3)`, borderRadius: 20, padding: "3px 10px", fontSize: 11 }}>
            ✓ {file.name}
          </span>
          <Btn onClick={() => onFile(null)} style={{ fontSize: 11, padding: "3px 10px" }}>Remove</Btn>
        </div>
      )}
    </div>
  );
}
