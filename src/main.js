import fs from "fs-extra";
import { FEEDS, MAX_ITEMS, MAX_DAYS } from "./config.js";
import { fetchAllFeeds } from "./fetchRSS.js";
import { summarizeItem } from "./summarize.js";
import { makeHash, dedupe } from "./dedupe.js";

const HISTORY_PATH = "data/history.json";
const LATEST_PATH = "data/latest.json";

async function main() {
  await fs.ensureDir("data");

  const history = (await fs.readJson(HISTORY_PATH).catch(() => []));
  const rawNews = await fetchAllFeeds(FEEDS);

  // 只处理最近 MAX_DAYS 天内的新闻，并且按发布时间全局排序，避免某个源占满配额
  const now = Date.now();
  const windowMs = MAX_DAYS * 24 * 60 * 60 * 1000;
  const cutoff = now - windowMs;

  let news = rawNews
    .map(item => ({
      title: item.title,
      link: item.link,
      published: item.pubDate,
      source: item.meta?.title || "",
      summary_raw: item.summary || item.description || "",
      hash: makeHash(item.link)
    }))
    .filter(item => {
      // 没有发布时间的先不过滤，防止误删
      if (!item.published) return true;
      const ts = new Date(item.published).getTime();
      if (Number.isNaN(ts)) return true;
      // 只保留最近 7 天的新闻
      return ts >= cutoff;
    })
    .sort((a, b) => {
      const ta = a.published ? new Date(a.published).getTime() : 0;
      const tb = b.published ? new Date(b.published).getTime() : 0;
      // 新 → 旧
      return tb - ta;
    });

  // 先去重再截断数量，保证尽量多的“真正新新闻”被处理
  news = dedupe(news, history).slice(0, MAX_ITEMS);

  console.log("新新闻数量:", news.length);

  const processed = [];
  for (const item of news) {
    try {
      const ai = await summarizeItem(item);
      processed.push({
        ...item,
        summary: ai.summary,
        category: ai.category,
        created_at: new Date().toISOString()
      });
    } catch (err) {
      console.error("摘要失败:", err.message);
    }
  }

  const newHistory = [...processed, ...history].slice(0, 2000);

  await fs.writeJson(HISTORY_PATH, newHistory, { spaces: 2 });
  await fs.writeJson(LATEST_PATH, processed, { spaces: 2 });

  console.log("完成，写入 JSON");
}

main();
