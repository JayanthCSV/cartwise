import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { extname } from "node:path";
import { timingSafeEqual } from "node:crypto";
import { open } from "./lib/db.js";
import { run, rpc } from "./lib/actions.js";
const port = Number(process.env.PORT || 3000);
const pass = process.env.CARTWISE_PASSWORD;
if (!pass || pass.length < 12)
  throw Error("Set CARTWISE_PASSWORD to at least 12 characters");
const expected = Buffer.from(
  "Basic " + Buffer.from("owner:" + pass).toString("base64"),
);
const files = new Set(await readdir("dist"));
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".css": "text/css",
  ".webmanifest": "application/manifest+json",
  ".gz": "application/octet-stream",
};
createServer(async (req, res) => {
  const send = (status, data) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data));
  };
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Frame-Options", "DENY");
  try {
    const host = req.headers.host;
    if (
      !["localhost:" + port, "127.0.0.1:" + port].includes(host) ||
      (req.headers.origin && req.headers.origin !== "http://" + host)
    )
      return send(403, { error: "Invalid origin" });
    const auth = Buffer.from(req.headers.authorization || "");
    if (auth.length !== expected.length || !timingSafeEqual(auth, expected)) {
      res.setHeader("WWW-Authenticate", 'Basic realm="Cartwise"');
      return send(401, { error: "Sign in required" });
    }
    const url = new URL(req.url, "http://" + host);
    const path = url.pathname;
    if (req.method === "GET") {
      if (path === "/api") {
        const { revision, state } = await open();
        return send(200, { revision, state });
      }
      const file = path === "/" ? "index.html" : path.slice(1);
      if (!files.has(file)) return send(404, { error: "Unknown file" });
      res.setHeader("Content-Type", types[extname(file)] || "text/plain");
      return res.end(await readFile("dist/" + file));
    }
    if (
      req.method !== "POST" ||
      !req.headers["content-type"]?.startsWith("application/json")
    )
      return send(400, { error: "Expected JSON" });
    let size = 0,
      parts = [];
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 2000000) return send(413, { error: "Request too large" });
      parts.push(chunk);
    }
    const data = JSON.parse(Buffer.concat(parts).toString());
    if (path === "/api") {
      const { save } = await open();
      if (!Number.isInteger(data.revision)) throw Error("Missing revision");
      return send(200, {
        revision: await save(data.state, data.revision),
        state: data.state,
      });
    }
    if (path === "/api/tasks")
      return send(200, await run(data.name, data.args || {}));
    if (path === "/mcp") {
      const response = await rpc({ json: async () => data });
      return send(
        response.status,
        await response.text().then((t) => (t ? JSON.parse(t) : null)),
      );
    }
    send(404, { error: "Unknown endpoint" });
  } catch (e) {
    send(400, { error: e.message });
  }
}).listen(port, "127.0.0.1", () =>
  console.log("Cartwise listening on http://127.0.0.1:" + port),
);
