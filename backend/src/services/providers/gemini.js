const { GoogleGenAI } = require("@google/genai");
const { buildSystemPrompt, buildUserPrompt } = require("../promptBuilder");

let ai = null;

function getClient() {
  if (!ai) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not set in the environment (.env)");
    }

    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });
  }

  return ai;
}

async function extractBatch(rows) {
  const client = getClient();

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  const prompt = `
${buildSystemPrompt()}

${buildUserPrompt(rows)}
`;

  const response = await client.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      temperature: 0,
    },
  });

  const text = response.text;

  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  return JSON.parse(text);
}

module.exports = {
  extractBatch,
};