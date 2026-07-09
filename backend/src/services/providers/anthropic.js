const Anthropic = require("@anthropic-ai/sdk");
const { buildSystemPrompt, buildUserPrompt } = require("../promptBuilder");

let client = null;
function getClient() {
  if (!client) {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error("ANTHROPIC_API_KEY is not set in the environment (.env)");
    }
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return client;
}

/**
 * Sends one batch of raw CSV rows to Claude and returns the parsed
 * { records, skipped } payload.
 * @param {Record<string,string>[]} rows
 */
async function extractBatch(rows) {
  const anthropic = getClient();
  const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-5";

  const response = await anthropic.messages.create({
    model,
    max_tokens: 8000,
    system: buildSystemPrompt(),
    messages: [{ role: "user", content: buildUserPrompt(rows) }],
  });

  const textBlock = response.content.find((b) => b.type === "text");
  if (!textBlock) throw new Error("AI response contained no text content");

  return parseModelJson(textBlock.text);
}

function parseModelJson(raw) {
  const cleaned = raw.trim().replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "");
  try {
    return JSON.parse(cleaned);
  } catch (err) {
    throw new Error(`Failed to parse AI response as JSON: ${err.message}`);
  }
}

module.exports = { extractBatch };
