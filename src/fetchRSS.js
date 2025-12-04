import Parser from "feedparser-promised";

export async function fetchAllFeeds(feeds) {
  let items = [];
  for (const url of feeds) {
    try {
      console.log("fetch:",url)
      const feedItems = await Parser.parse(url);
      console.log("feedItems:",feedItems.length)
      items = items.concat(feedItems);
    } catch (err) {
      console.error("RSS 拉取失败:", url, err.message);
    }
  }
  return items;
}
