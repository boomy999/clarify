"use client";
import { useState } from "react";
import { C } from "./lib";
import NotesPage from "./components/NotesPage";
import PrepPage from "./components/PrepPage";
import TranscriptPage from "./components/TranscriptPage";

const NAV = [
  { id: "notes", icon: "📋", label: "Session Notes" },
  { id: "prep", icon: "🧠", label: "Session Prep" },
  { id: "transcript", icon: "📁", label: "Upload & Analyze" },
];

const COMING = ["📊 Progress Tracking", "👤 Client Profiles"];

export default function App() {
  const [page, setPage] = useState("notes");

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: C.bg }}>
      {/* Sidebar */}
      <aside style={{
        width: 220, background: C.sur, borderRight: `1px solid ${C.bor}`,
        display: "flex", flexDirection: "column", padding: "24px 0",
        position: "sticky", top: 0, height: "100vh", flexShrink: 0,
      }}>
        {/* Logo */}
        <div style={{ padding: "0 20px 22px", borderBottom: `1px solid ${C.bor}`, marginBottom: 16 }}>
          <div style={{ fontSize: 22, fontFamily: "Georgia, serif", color: C.tx, letterSpacing: "-0.3px" }}>Clarify</div>
          <div style={{ fontSize: 10, color: C.tx3, letterSpacing: "0.1em", textTransform: "uppercase", marginTop: 2 }}>Clinical AI Assistant</div>
        </div>

        {/* Nav */}
        <div style={{ padding: "0 8px", flex: 1 }}>
          <div style={{ fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", color: C.tx3, padding: "0 12px 8px" }}>Tools</div>
          {NAV.map(n => (
            <div
              key={n.id}
              onClick={() => setPage(n.id)}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "9px 16px", margin: "1px 0", borderRadius: 8, cursor: "pointer",
                fontSize: 13, transition: "all .15s",
                color: page === n.id ? C.acc2 : C.tx2,
                background: page === n.id ? "rgba(123,158,135,.12)" : "transparent",
                border: `1px solid ${page === n.id ? "rgba(123,158,135,.2)" : "transparent"}`,
              }}
            >
              <span style={{ fontSize: 14 }}>{n.icon}</span>
              {n.label}
            </div>
          ))}

          <div style={{ fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", color: C.tx3, padding: "20px 12px 8px" }}>Coming Soon</div>
          {COMING.map(l => (
            <div key={l} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 16px", fontSize: 13, color: C.tx3, opacity: .35 }}>
              {l}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{ padding: "14px 20px 0", borderTop: `1px solid ${C.bor}`, fontSize: 11, color: C.tx3 }}>
          <span style={{
            display: "inline-block", width: 6, height: 6, borderRadius: "50%",
            background: C.acc, marginRight: 6, boxShadow: `0 0 5px ${C.acc}`,
          }} />
          Beta · No data stored
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflowY: "auto" }}>
        {page === "notes" && <NotesPage />}
        {page === "prep" && <PrepPage />}
        {page === "transcript" && <TranscriptPage />}
      </main>
    </div>
  );
}
