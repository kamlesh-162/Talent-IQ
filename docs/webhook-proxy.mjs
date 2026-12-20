// Local-only target for a temporary Cloudflare tunnel.
import { createServer, request } from "node:http";

createServer((req, res) => {
  if (req.method !== "POST" || req.url !== "/api/webhooks/clerk") {
    res.writeHead(404).end();
    return;
  }
  const headers = {};
  for (const name of ["content-type", "svix-id", "svix-timestamp", "svix-signature"]) {
    if (req.headers[name]) headers[name] = req.headers[name];
  }
  const upstream = request({
    hostname: "127.0.0.1", port: 3000, path: "/api/webhooks/clerk",
    method: "POST", headers,
  }, response => {
    response.resume();
    res.writeHead(response.statusCode).end();
  });
  upstream.setTimeout(15000, () => upstream.destroy());
  upstream.on("error", () => {
    if (!res.headersSent) res.writeHead(502).end();
  });
  req.pipe(upstream);
}).listen(3010, "127.0.0.1", () => console.log("Clerk proxy listening on 127.0.0.1:3010"));
