// Local play helper: serves game/ on http://localhost:8080.
// Not part of the hand-in, main.ts is the entrypoint.
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

const root = join(import.meta.dirname, "game");
const types = {
  ".html": "text/html", ".js": "text/javascript",
  ".css": "text/css", ".json": "application/json",
};

createServer((req, res) => {
  const path = (req.url || "/").split("?")[0].split("#")[0];
  const file = join(root, path === "/" ? "index.html" : path);
  if (!existsSync(file)) { res.writeHead(404); res.end("not found"); return; }
  res.writeHead(200, { "content-type": types[extname(file)] || "text/plain" });
  res.end(readFileSync(file));
}).listen(8080, () => console.log("Lantern Ferry at http://localhost:8080"));
