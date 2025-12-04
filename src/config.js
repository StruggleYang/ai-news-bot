export const FEEDS = [
  "https://openai.com/blog/rss.xml",
  // DeepMind no longer exposes a standard RSS/Atom feed at the old URL, so it is disabled for now.
  // "https://deepmind.google/discover/blog/feed.xml",
  "https://huggingface.co/blog/feed.xml",
  // Anthropic currently does not provide a valid RSS/Atom feed at this URL, so it is disabled for now.
  // "https://www.anthropic.com/index.xml",
  // Use The Verge global RSS feed instead of the AI section URL which is not a valid feed.
  "https://www.theverge.com/rss/index.xml",
  "https://www.techmeme.com/feed.xml",
  "https://techcrunch.com/tag/artificial-intelligence/feed/",
  "http://export.arxiv.org/rss/cs.AI",
  "http://export.arxiv.org/rss/cs.CL"
];

export const MAX_ITEMS = 50;

// 只对最近多少天内的新闻做 summary，可按需调整
export const MAX_DAYS = 7;
