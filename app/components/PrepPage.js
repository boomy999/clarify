"use client";
import { useState, useRef } from "react";
import { C, FRAMEWORKS, parseOutput, callClaude, toBase64 } from "../lib";
import { Panel, PanelHeader, Field, BtnRow, Btn, CopyBtn, Output, Disclaimer, PageHeader, Tabs, TwoCol } from "./ui";

export default function PrepPage() {
  const [tab, setTab] = useState("text");
  const [prior, setPrior] = useState("");
  const [presenting, setPresenting] = useState("");
  const [fw, setFw] = useState("CBT");
  const [pdfFile, setPdfFile] = useState(null);
  const [out, setOut] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const handleFile = async (file) => {
    if (!file) { setPdfFile(null); return; }
    setPdfFile(file);
    setLoading(true);
    try {
      const b64 = await toBase64(file);
      const text = await callClaude([{
        role: "user",
        content: [
          { type: "document", source: { type: "base64", media_type: "application/pdf", data: b64 } },
          { type: "text", text: "Extract the key clinical content from this session note or document: presenting concerns, what was explored, interventions used, client responses, anything left unresolved. Keep it factual. Refer to the client as Client." }
        ]
      }]);
      setPrior(text);
    } catch (e) {
      setPrior("Error reading PDF — please paste your notes manually.");
    }
    setLoading(false);
  };

  const generate = async () => {
    if (!prior.trim()) return;
    setLoading(true); setOut(null);
    try {
      const prompt = `You are a clinical supervision assistant helping a trainee therapist prepare for their next session.
Framework: ${fw}${presenting ? `\nPresenting concern: ${presenting}` : ""}

Prior session summary:
${prior}

Generate a structured pre-session brief with these sections:

**CORE CONCERN**
One precise sentence naming the core psychological issue.

**PROBABLE MAINTAINING MECHANISMS**
2–3 specific mechanisms keeping the problem alive. Be precise — not generic labels.

**UNRESOLVED THREADS**
What was left open, underdeveloped, or avoided last session?

**WORKING HYPOTHESIS**
Complete: "This client's distress is maintained by [X]. The mechanism that must shift is [Y]. I will use [Z]."

**PROBING QUESTIONS**
3–4 questions that open meaning layers, not just gather facts. These should feel like the natural next depth move.

**WATCH FOR**
1–2 defences or avoidance patterns to stay alert to during the session.

Use ${fw} language. Be specific and clinically grounded throughout.`;
      setOut(parseOutput(await callClaude([{ role: "user", content: prompt }])));
    } catch (e) { setOut([{ title: "Error", body: e.message }]); }
    setLoading(false);
  };

  const outText = out?.map(s => `${s.title}\n${s.body}`).join("\n\n") || "";

  return (
    <>
      <PageHeader
        title="Session Prep Assistant"
        subtitle="Working hypotheses, unresolved threads, and probing directions before your session"
        badge="Pre-session"
      />
      <div style={{ padding: 32 }}>
        <Disclaimer />
        <TwoCol>
          <div>
            <Panel>
              <Tabs
                tabs={[["text", "Type / Paste"], ["upload", "Upload PDF"]]}
                active={tab}
                onChange={setTab}
              />

              {tab === "text" && (
                <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
                  <Field label="Summary of prior session">
                    <textarea rows={7} value={prior} onChange={e => setPrior(e.target.value)}
                      placeholder="What was explored, what interventions were used, how the client responded, what was left unresolved..." />
                  </Field>
                  <Field label="Presenting concern">
                    <textarea rows={3} value={presenting} onChange={e => setPresenting(e.target.value)}
                      placeholder="e.g. Anxiety rooted in perfectionism and fear of not meeting high internal standards" />
                  </Field>
                  <Field label="Framework">
                    <select value={fw} onChange={e => setFw(e.target.value)}>
                      {FRAMEWORKS.map(f => <option key={f}>{f}</option>)}
                    </select>
                  </Field>
                </div>
              )}

              {tab === "upload" && (
                <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
                  <p style={{ fontSize: 12, color: C.tx3, lineHeight: 1.6 }}>
                    Upload the prior session's progress note as a PDF. Key content will be extracted automatically.
                  </p>
                  <div
                    style={{ border: `2px dashed ${C.bor}`, borderRadius: 10, padding: "28px 20px", textAlign: "center", cursor: "pointer", background: C.sur2, color: C.tx3 }}
                    onClick={() => fileRef.current.click()}
                    onDragOver={e => e.preventDefault()}
                    onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
                  >
                    <input ref={fileRef} type="file" accept=".pdf" style={{ display: "none" }} onChange={e => { if (e.target.files[0]) handleFile(e.target.files[0]); }} />
                    <div style={{ fontSize: 28, marginBottom: 8 }}>📄</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: pdfFile ? C.acc2 : C.tx2 }}>
                      {pdfFile ? pdfFile.name : "Drop PDF or click to upload"}
                    </div>
                    <div style={{ fontSize: 11, marginTop: 4 }}>Prior session note or clinical summary</div>
                  </div>
                  {pdfFile && (
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span style={{ background: "rgba(123,158,135,.15)", color: C.acc2, border: `1px solid rgba(123,158,135,.3)`, borderRadius: 20, padding: "3px 10px", fontSize: 11 }}>✓ {pdfFile.name}</span>
                      <Btn onClick={() => { setPdfFile(null); setPrior(""); }} style={{ fontSize: 11, padding: "3px 10px" }}>Remove</Btn>
                    </div>
                  )}
                  {prior && (
                    <div>
                      <p style={{ fontSize: 11, color: C.tx3, marginBottom: 6, letterSpacing: "0.04em", textTransform: "uppercase" }}>Extracted content (editable)</p>
                      <textarea rows={5} value={prior} onChange={e => setPrior(e.target.value)} />
                    </div>
                  )}
                  <Field label="Presenting concern">
                    <textarea rows={2} value={presenting} onChange={e => setPresenting(e.target.value)}
                      placeholder="e.g. Anxiety rooted in perfectionism..." />
                  </Field>
                  <Field label="Framework">
                    <select value={fw} onChange={e => setFw(e.target.value)}>
                      {FRAMEWORKS.map(f => <option key={f}>{f}</option>)}
                    </select>
                  </Field>
                </div>
              )}

              <BtnRow>
                <Btn primary onClick={generate} disabled={loading || !prior.trim()}>
                  {loading ? "..." : "▶"} Generate Prep Brief
                </Btn>
                <Btn onClick={() => { setPrior(""); setPresenting(""); setPdfFile(null); setOut(null); }}>Clear</Btn>
              </BtnRow>
            </Panel>
          </div>

          <div>
            <Panel style={{ minHeight: 400 }}>
              <PanelHeader title="Pre-Session Brief" action={out && <CopyBtn getText={() => outText} />} />
              <div style={{ padding: 20 }}>
                <Output sections={out} loading={loading} label="Building pre-session brief..." />
              </div>
            </Panel>
          </div>
        </TwoCol>
      </div>
    </>
  );
}
