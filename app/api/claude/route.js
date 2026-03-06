import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req) {
  try {
    const body = await req.json();
    const { messages, max_tokens = 1200 } = body;

    const response = await client.messages.create({
      model: "claude-opus-4-5",
      max_tokens,
      messages,
    });

    return Response.json(response);
  } catch (err) {
    console.error("Claude API error:", err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
