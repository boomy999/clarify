export const C = {
  bg: "#0f0f11", sur: "#16161a", sur2: "#1e1e24", bor: "#2a2a32",
  acc: "#7b9e87", acc2: "#a8c5b5", warn: "#c97b5a",
  tx: "#e8e6e0", tx2: "#9a9890", tx3: "#5a5855",
};

export const FORMATS = ["BIRP", "SOAP", "DAP", "TARP"];
export const FRAMEWORKS = ["ACT", "CBT", "EFT", "DBT", "General/Integrative"];

export const MECH = `Threat amplification→Cognitive restructuring | Avoidance→Graduated exposure | Safety behaviours→Safety behaviour reduction | Intolerance of uncertainty→Uncertainty tolerance training | Withdrawal→Behavioural activation | Negative self-schema→Schema-focused CBT | Shame→Compassion-focused therapy | Meaning collapse→ACT values clarification | Attachment insecurity→Attachment-based exploration | Reactivity cycles→DBT TIPP | Vulnerability avoidance→EFT chair work | Internalized critic→EFT two-chair | Conditions of worth→Schema work | Comparison identity→ACT defusion | Hyperarousal→Grounding/box breathing/5-4-3-2-1 | Dissociation→Window of tolerance psychoeducation | Anxiety avoidance→Behavioural activation+ACT | Perfectionism→Continuum technique | Shame anticipation→Shame resilience | Secondary emotion masking hurt→EFT emotion deepening | Threat bias→Cognitive restructuring | Control strategies→DBT DEAR MAN | Emotion regulation deficit→DBT emotion regulation module | Relief cycle→Urge surfing+chain analysis | Attachment rupture→Continuing bonds work | Identity instability→ACT values+narrative identity | Chronic overextension→Boundary-setting+recovery scheduling | Role over-identification→ACT defusion from productivity-worth | Boundary failure→Assertiveness training | Values-behaviour misalignment→ACT values-action alignment | Fear of rejection→Attachment exploration+boundary experiments | Conditional worth schema→Schema work | Conflict avoidance→Assertiveness+role play | Inflated responsibility→Responsibility pie chart | Fusion of thought and action→ACT defusion | All-or-nothing cognition→Continuum technique | Identity fused with achievement→ACT defusion | Fear of exposure→Gradual disclosure experiments | Catastrophic bodily misinterpretation→Interoceptive exposure | Reassurance-seeking→ERP-style elimination | Rejection sensitivity→Cognitive restructuring | Self-fulfilling withdrawal→Behavioural activation | Core inadequacy schema→Schema-focused therapy | Over-analysis→Worry postponement+ACT | Identity diffusion→Narrative identity work | Emotional numbing→Emotion awareness+mindfulness`;

export const planRules = () => `
CRITICAL — Plan section must include ALL of the following:
1. Identify the 1-2 active maintaining mechanisms from the session content
2. Match each to its best intervention using this map: ${MECH}
3. Write a specific client homework task: what they will do, how often, for how long (e.g. "Client will practice box breathing for 5 minutes daily when anxiety exceeds 5/10, over the next 7 days")
4. Write the clinician's next-session intervention tied to the identified mechanism
5. Include next session date or state "to be scheduled"
Every intervention must name a specific mechanism. Never be vague.`;

export function parseOutput(text) {
  const parts = text.split(/\*\*([^*]+)\*\*/g).filter(p => p.trim());
  if (parts.length < 2) return [{ title: "Output", body: text }];
  const out = [];
  for (let i = 0; i < parts.length - 1; i += 2) {
    out.push({ title: parts[i].trim(), body: parts[i + 1].trim() });
  }
  return out;
}

export async function callClaude(messages, max_tokens = 1200) {
  const res = await fetch("/api/claude", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, max_tokens }),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data.content.find(b => b.type === "text")?.text || "";
}

export function toBase64(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result.split(",")[1]);
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}
