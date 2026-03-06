"use client";
import { useState, useRef } from "react";
import { C, FORMATS, FRAMEWORKS, planRules, parseOutput, callClaude, toBase64 } from "../lib";
import { Panel, PanelHeader, Field, BtnRow, Btn, CopyBtn, Output, Disclaimer, PageHeader, Tabs, TwoCol } from "./ui";

export default function NotesPage() {
  const [tab, setTab] = useState("notes");
  const [notes, setNotes] = useState("");
  const [fmt, setFmt] = useState("BIRP");
  const [fw, setFw] = useState("CBT");
  const [snum, setSnum] = useState("");
  const [goal, setGoal] = useState("");
  const [risk, setRisk] = useState("");
  const [pdfFile, setPdfFile] = useState(null);
  const [out, setOut] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const handleFile = async (file) => {
    if (!file) { setPdfFile(null); return; }
    setPdfFile(file);
    // Auto-extract text from PDF and populate notes field
    setLoading(true);
    setOut(null);
    try {
      const b64 = await toBase64(file);
      const text = await callClaude([{
        role: "user",
        content: [
          { type: "document", source: { type: "base64", media_type: "application/pdf", data: b64 } },
          { type: "text", text: "Extract all clinical session notes from this document as bullet points. Keep the original language and detail. Do not summarise or interpret — just extract the raw notes." }
        ]
      }]);
      setNotes(text);
    } catch (e) {
      setNotes("Error reading PDF — please paste your notes manually.");
    }
    setLoading(false);
  };

  const generate = async () => {
    if (!notes.trim()) return;
    setLoading(true); setOut(null);
    try {
      const prompt = `You are a clinical documentation assistant. Write a professional ${fmt} progress note.
Framework: ${fw}${snum ? `\nSession: ${snum}` : ""}${goal ? `\nTreatment Goal: ${goal}` : ""}${risk ? `\nRisk Status: ${risk}` : ""}

Therapist notes:
${notes}

Rules:
- Clinical language only: "Clinician guided...", "Client reported...", "Client engaged in..."
- Factual and concise — no narrative storytelling
- Refer to client as "Client" throughout — never use real names
- Each section 2–5 sentences
- Label each section **SECTION NAME**
${planRules()}`;
      setOut(parseOutput(await callClaude([{ role: "user", content: prompt }])));
    } catch (e) { setOut([{ title: "Error", body: e.message }]); }
    setLoading(false);
  };

  const outText = out?.map(s => `${s.title}\n${s.body}`).join("\n\n") || "";

  return (
    <>
      <PageHeader
        title="Session Note Generator"
        subtitle="Turn rough post-session notes into structured clinical documentation"
        badge="BIRP · SOAP · DAP · TARP"
      />
      <div style={{ padding: 32 }}>
        <Disclaimer />
        <TwoCol>
          {/* Input column */}
          <div>
            <Panel>
              <Tabs
                tabs={[["notes", "Notes"], ["upload", "Upload PDF"], ["context", "Context"]]}
                active={tab}
                onChange={setTab}
              />

              {tab === "notes" && (
                <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
                  <Field label="Your rough post-session notes">
                    <textarea
                      rows={10}
                      value={notes}
                      onChange={e => setNotes(e.target.value)}
                      placeholder={"- Client presented with...\n- Explored...\n- Intervention used...\n- Client responded by...\n- Risk: no SI/HI"}
                    />
                  </Field>
                </div>
              )}

              {tab === "upload" && (
                <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
                  <p style={{ fontSize: 12, color: C.tx3, lineHeight: 1.6 }}>
                    Upload a PDF of your session notes. The text will be extracted automatically and used to generate the note.
                  </p>
                  <div
                    style={{
                      border: `2px dashed ${C.bor}`, borderRadius: 10,
                      padding: "28px 20px", textAlign: "center", cursor: "pointer",
                      background: C.sur2, color: C.tx3, transition: "all .2s",
                    }}
                    onClick={() => fileRef.current.click()}
                    onDragOver={e => e.preventDefault()}
                    onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
                  >
                    <input ref={fileRef} type="file" accept=".pdf" style={{ display: "none" }} onChange={e => { if (e.target.files[0]) handleFile(e.target.files[0]); }} />
                    <div style={{ fontSize: 28, marginBottom: 8 }}>📄</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: pdfFile ? C.acc2 : C.tx2 }}>
                      {pdfFile ? pdfFile.name : "Drop PDF or click to upload"}
                    </div>
                    <div style={{ fontSize: 11, marginTop: 4 }}>Session notes, intake forms, clinical reports</div>
                  </div>
                  {pdfFile && (
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span style={{ background: "rgba(123,158,135,.15)", color: C.acc2, border: `1px solid rgba(123,158,135,.3)`, borderRadius: 20, padding: "3px 10px", fontSize: 11 }}>✓ {pdfFile.name}</span>
                      <Btn onClick={() => { setPdfFile(null); setNotes(""); }} style={{ fontSize: 11, padding: "3px 10px" }}>Remove</Btn>
                    </div>
                  )}
                  {notes && (
                    <div>
                      <p style={{ fontSize: 11, color: C.tx3, marginBottom: 6, letterSpacing: "0.04em", textTransform: "uppercase" }}>Extracted text (editable)</p>
                      <textarea rows={6} value={notes} onChange={e => setNotes(e.target.value)} />
                    </div>
                  )}
                </div>
              )}

              {tab === "context" && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, padding: 18 }}>
                  <Field label="Note Format">
                    <select value={fmt} onChange={e => setFmt(e.target.value)}>
                      {FORMATS.map(f => <option key={f}>{f}</option>)}
                    </select>
                  </Field>
                  <Field label="Framework">
                    <select value={fw} onChange={e => setFw(e.target.value)}>
                      {FRAMEWORKS.map(f => <option key={f}>{f}</option>)}
                    </select>
                  </Field>
                  <Field label="Session Number">
                    <input value={snum} onChange={e => setSnum(e.target.value)} placeholder="e.g. Session 4" />
                  </Field>
                  <Field label="Primary Goal">
                    <input value={goal} onChange={e => setGoal(e.target.value)} placeholder="e.g. Emotional regulation" />
                  </Field>
                  <div style={{ gridColumn: "span 2" }}>
                    <Field label="Risk Status">
                      <input value={risk} onChange={e => setRisk(e.target.value)} placeholder="e.g. CSSRS administered — all negative" />
                    </Field>
                  </div>
                </div>
              )}

              <BtnRow>
                <Btn primary onClick={generate} disabled={loading || (!notes.trim() && !pdfFile)}>
                  {loading ? "..." : "▶"} Generate Note
                </Btn>
                <Btn onClick={() => { setNotes(""); setPdfFile(null); setOut(null); }}>Clear</Btn>
              </BtnRow>
            </Panel>
          </div>

          {/* Output column */}
          <div>
            <Panel style={{ minHeight: 400 }}>
              <PanelHeader title="Generated Note" action={out && <CopyBtn getText={() => outText} />} />
              <div style={{ padding: 20 }}>
                <Output sections={out} loading={loading} label="Generating note..." />
              </div>
            </Panel>
          </div>
        </TwoCol>
      </div>
    </>
  );
}
