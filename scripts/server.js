import http from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname } from "node:path";
import { files, root, production } from "./assets.js";
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".mp3": "audio/mpeg",
  ".txt": "text/plain; charset=utf-8",
};
export async function createServer(built = false) {
  const allowed = new Map(
    (await files(built)).map((name) => ["/" + name, name]),
  );
  allowed.set("/", "index.html");
  return http.createServer(async (req, res) => {
    const file = allowed.get(req.url.split("?")[0]);
    if (!file) {
      res.writeHead(404).end();
      return;
    }
    if (!["GET", "HEAD"].includes(req.method)) {
      res.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    try {
      const data = await readFile(join(built ? production : root, file));
      res.writeHead(200, {
        "Content-Type": mime[extname(file)],
        "Content-Length": data.length,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-cache",
      });
      res.end(req.method === "HEAD" ? undefined : data);
    } catch (err) {
      console.error(err.message);
      res.writeHead(500).end();
    }
  });
}
if (process.argv[1] === join(root, "scripts/server.js")) {
  const server = await createServer(process.argv.includes("--dist"));
  server.listen(Number(process.env.PORT || 5173), "127.0.0.1", () =>
    console.log("Atlas Arcade at http://localhost:" + server.address().port),
  );
}
