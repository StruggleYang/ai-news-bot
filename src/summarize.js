import OpenAI from "openai";
import axios from "axios";
import "dotenv/config";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com",
  apiKey: process.env.OPENAI_API_KEY,
});

const USE_OLLAMA = process.env.USE_OLLAMA === "1" || process.env.USE_OLLAMA === "true";
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "deepseek-r1:1.5b";

async function summarizeWithDeepseekAPI(prompt) {
  const resp = await client.chat.completions.create({
    model: "deepseek-chat",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
  });

  return JSON.parse(resp.choices[0].message.content);
}

async function summarizeWithOllama(prompt) {
  const resp = await axios.post(`${OLLAMA_BASE_URL}/api/chat`, {
    model: OLLAMA_MODEL,
    messages: [
      { role: "user", content: prompt },
    ],
    stream: false,
  });

  const content = resp.data?.message?.content || "";
  const match = content.match(/\{[\s\S]*\}/);
  const jsonText = match ? match[0] : content;

  return JSON.parse(jsonText);
}

export async function summarizeItem(item) {
  const text = `${item.title}\n\n${item.summary_raw || item.summary || item.description || ""}`;

  const prompt = `
给下面新闻生成一句话摘要（50 字内）并判断类别（模型/研究/产品/行业趋势/数据/政策）。

新闻内容：
${text}

只输出 JSON，且必须是下面这个格式：
{
  "summary": "...",
  "category": "..."
}
`;

  if (USE_OLLAMA) {
    try {
      return await summarizeWithOllama(prompt);
    } catch (err) {
      console.error("Ollama 总结失败，回退到 DeepSeek API:", err.message);
    }
  }

  return summarizeWithDeepseekAPI(prompt);
}
