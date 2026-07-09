const OpenAI = require("openai");
const { buildSystemPrompt, buildUserPrompt } = require("../promptBuilder");

let client = null;
function getClient() {
  if (!client) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY is not set in the environment (.env)");
    }
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
}

/**
 * Sends one batch of raw CSV rows to OpenAI and returns the parsed
 * { records, skipped } payload.
 * @param {Record<string,string>[]} rows
 */
async function extractBatch(rows) {
  const openai = getClient();
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const response = await openai.chat.completions.create({
    model,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: buildSystemPrompt() },
      { role: "user", content: buildUserPrompt(rows) },
    ],
  });

  const text = response.choices[0]?.message?.content;
  if (!text) throw new Error("AI response contained no text content");

  return JSON.parse(text);
}

module.exports = { extractBatch };
