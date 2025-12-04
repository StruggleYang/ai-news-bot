import http from "http";
import fs from "fs-extra";

const PORT = process.env.PORT || 3000;

function sendJSON(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
  });
  res.end(JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.url === "/" || req.url === "/index.html") {
      const html = await fs.readFile("public/index.html", "utf-8");
      res.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
      });
      res.end(html);
      return;
    }

    if (req.url === "/latest.json") {
      try {
        const json = await fs.readFile("data/latest.json", "utf-8");
        res.writeHead(200, {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
        });
        res.end(json);
      } catch (err) {
        if (err.code === "ENOENT") {
          sendJSON(res, 404, { error: "latest.json not found, please run `npm start` first." });
        } else {
          console.error("读取 latest.json 失败:", err);
          sendJSON(res, 500, { error: "读取 latest.json 失败" });
        }
      }
      return;
    }

    // 简单 404
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
  } catch (err) {
    console.error("Server error:", err);
    sendJSON(res, 500, { error: "Internal Server Error" });
  }
});

server.listen(PORT, () => {
  console.log(`AI 新闻页面已启动：http://localhost:${PORT}`);
});
