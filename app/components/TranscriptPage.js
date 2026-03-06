"use client";
import { useState, useRef } from "react";
import { C, FORMATS, FRAMEWORKS, planRules, parseOutput, callClaude, toBase64 } from "../lib";
import { Panel, PanelHeader, Field, BtnRow, Btn, CopyBtn, Output, Disclaimer, PageHeader, Tabs, TwoCol } from "./ui";

export default function TranscriptPage() {
  const [tab, setTab] = useState("doc");
  const [docFile, setDocFile] = useState(null);
  const [transcript, setTranscript] = useState("");
  const [fmt, setFmt] = useState("BIRP");
  const [fw, setFw] = useState("CBT");
  const [out, setOut] = useState(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState("");
  const fileRef = useRef();
  const transcriptFileRef = useRef();

  const notePrompt = (content, source) => `You are a clinical documentation assistant. Based on this ${source}, write a professional ${fmt} progress note using ${fw} framework.

${source === "transcript" ? "Session transcript" : "Extracted session content"}:
${content}

Rules:
- Clinical language: "Clinician guided...", "Client reported...", "Client engaged in..."
- Factual and concise, no narrative storytelling
- Refer to client as "Client" throughout — never use real names
- Each section 2–5 sentences
- Label each section **SECTION NAME**
${planRules()}`;

  const processDoc = async () => {
    if (!docFile) return;
    setLoading(true); setOut(null); setStep("Reading document...");
    try {
      const b64 = await toBase64(docFile);
      setStep("Extracting clinical content...");
      const extracted = await callClaude([{
        role: "user",
        content: [
          { type: "document", source: { type: "base64", media_type: "application/pdf", data: b64 } },
          { type: "text", text: "Extract all clinical session content: presenting problem, key themes discussed, client quotes, clinician interventions used, client responses, risk indicators, and any plan discussed. Be factual. Refer to client as Client." }
        ]
      }]);
      setStep("Generating structured note...");
      setOut(parseOutput(await callClaude([{ role: "user", content: notePrompt(extracted, "document") }])));
    } catch (e) { setOut([{ title: "Error", body: e.message }]); }
    setLoading(false); setStep("");
  };

  const processTranscript = async () => {
    if (!transcript.trim()) return;
    setLoading(true); setOut(null); setStep("Generating note from transcript...");
    try {
      setOut(parseOutput(await callClaude([{ role: "user", content: notePrompt(transcript, "transcript") }])));
    } catch (e) { setOut([{ title: "Error", body: e.message }]); }
    setLoading(false); setStep("");
  };

  const handleTranscriptFile = async (file) => {
    if (!file) return;
    // If it's a PDF, extract text. If it's a txt/vtt/srt, read directly.
    if (file.type === "application/pdf") {
      setLoading(true); setStep("Extracting transcript from PDF...");
      try {
        const b64 = await toBase64(file);
        const text = await callClaude([{
          role: "user",
          content: [
            { type: "document", source: { type: "base64", media_type: "application/pdf", data: b64 } },
            { type: "text", text: "Extract the raw transcript text from this document. Keep speaker labels (Clinician:, Client:) and all dialogue exactly as written." }
          ]
        }]);
        setTranscript(text);
      } catch (e) { setTranscript("Error reading file."); }
      setLoading(false); setStep("");
    } else {
      const reader = new FileReader();
      reader.onload = e => setTranscript(e.target.result);
      reader.readAsText(file);
    }
  };

  const outText = out?.map(s => `${s.title}\n${s.body}`).join("\n\n") || "";

  return (
    <>
      <PageHeader
        title="Transcript & Document Analyzer"
        subtitle="Upload session documents or transcripts — generate structured notes automatically"
        badge="New"
      />
      <div style={{ padding: 32 }}>
        <Disclaimer />
        <TwoCol>
          <div>
            {/* Format / Framework */}
            <Panel style={{ marginBottom: 16 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, padding: 16 }}>
                <Field label="Output Format">
                  <select value={fmt} onChange={e => setFmt(e.target.value)}>
                    {FORMATS.map(f => <option key={f}>{f}</option>)}
                  </select>
                </Field>
                <Field label="Framework">
                  <select value={fw} onChange={e => setFw(e.target.value)}>
                    {FRAMEWORKS.map(f => <option key={f}>{f}</option>)}
                  </select>
                </Field>
              </div>
            </Panel>

            <Panel>
              <Tabs
                tabs={[["doc", "📄 Document"], ["transcript", "🎥 Transcript"]]}
                active={tab}
                onChange={setTab}
              />

              {tab === "doc" && (
                <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
                  <p style={{ fontSize: 12, color: C.tx3, lineHeight: 1.6 }}>
                    Upload a PDF session note, intake form, or clinical report. Content will be extracted and a structured progress note generated automatically.
                  </p>
                  <div
                    style={{ border: `2px dashed ${C.bor}`, borderRadius: 10, padding: "32px 20px", textAlign: "center", cursor: "pointer", background: C.sur2, color: C.tx3 }}
                    onClick={() => fileRef.current.click()}
                    onDragOver={e => e.preventDefault()}
                    onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) setDocFile(f); }}
                  >
                    <input ref={fileRef} type="file" accept=".pdf" style={{ display: "none" }} onChange={e => { if (e.target.files[0]) setDocFile(e.target.files[0]); }} />
                    <div style={{ fontSize: 28, marginBottom: 8 }}>📄</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: docFile ? C.acc2 : C.tx2 }}>
                      {docFile ? docFile.name : "Drop PDF or click to upload"}
                    </div>
                    <div style={{ fontSize: 11, marginTop: 4 }}>Session notes, intake forms, clinical reports</div>
                  </div>
                  {docFile && (
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span style={{ background: "rgba(123,158,135,.15)", color: C.acc2, border: `1px solid rgba(123,158,135,.3)`, borderRadius: 20, padding: "3px 10px", fontSize: 11 }}>✓ {docFile.name}</span>
                      <Btn onClick={() => setDocFile(null)} style={{ fontSize: 11, padding: "3px 10px" }}>Remove</Btn>
                    </div>
                  )}
                  <BtnRow>
                    <Btn primary onClick={processDoc} disabled={!docFile || loading}>
                      {loading ? "..." : "▶"} {step || "Generate from Document"}
                    </Btn>
                  </BtnRow>
                </div>
              )}

              {tab === "transcript" && (
                <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
                  <p style={{ fontSize: 12, color: C.tx3, lineHeight: 1.6 }}>
                    Paste a session transcript or upload a transcript file (PDF, TXT). Zoom, Teams, and Google Meet all generate automatic transcripts you can copy directly.
                  </p>
                  <textarea
                    rows={9}
                    value={transcript}
                    onChange={e => setTranscript(e.target.value)}
                    placeholder={"Clinician: Where would you like to begin today?\nClient: I've been feeling really overwhelmed...\n\nPaste your transcript here, or upload a file below."}
                  />
                  <div>
                    <Btn onClick={() => transcriptFileRef.current.click()} style={{ fontSize: 12 }}>
                      📎 Upload transcript file
                    </Btn>
                    <input ref={transcriptFileRef} type="file" accept=".pdf,.txt,.vtt,.srt" style={{ display: "none" }} onChange={e => { if (e.target.files[0]) handleTranscriptFile(e.target.files[0]); }} />
                  </div>
                  <BtnRow>
                    <Btn primary onClick={processTranscript} disabled={!transcript.trim() || loading}>
                      {loading ? "..." : "▶"} {step || "Generate from Transcript"}
                    </Btn>
                    <Btn onClick={() => { setTranscript(""); setOut(null); }}>Clear</Btn>
                  </BtnRow>
                </div>
              )}
            </Panel>
          </div>

          <div>
            <Panel style={{ minHeight: 400 }}>
              <PanelHeader title="Generated Note" action={out && <CopyBtn getText={() => outText} />} />
              <div style={{ padding: 20 }}>
                <Output sections={out} loading={loading} label={step || "Processing..."} />
              </div>
            </Panel>
          </div>
        </TwoCol>
      </div>
    </>
  );
}
