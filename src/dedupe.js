import crypto from "crypto";

export function makeHash(str) {
  return crypto.createHash("md5").update(str).digest("hex");
}

export function dedupe(news, history) {
  const exists = new Set(history.map(i => i.hash));
  return news.filter(n => !exists.has(n.hash));
}
