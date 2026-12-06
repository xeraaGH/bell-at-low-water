// serve.ts — a tiny static server for play-testing: `node serve.ts`
// serves game/ at http://localhost:8080 with no dependencies.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const gameRoot = join(dirname(fileURLToPath(import.meta.url)), "game");
const port = Number(process.env.PORT || 8080);

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

const server = createServer(async (request, response) => {
  const urlPath = decodeURIComponent((request.url || "/").split("?")[0]);
  const relative = normalize(urlPath === "/" ? "index.html" : urlPath.slice(1));
  if (relative.startsWith("..")) {
    response.writeHead(403).end("outside the game directory");
    return;
  }
  try {
    const body = await readFile(join(gameRoot, relative));
    response.writeHead(200, {
      "content-type": MIME[extname(relative)] || "application/octet-stream",
    });
    response.end(body);
  } catch {
    response.writeHead(404).end("not found");
  }
});

server.listen(port, () => {
  console.log(`The Bell at Low Water is playing at http://localhost:${port}`);
});
