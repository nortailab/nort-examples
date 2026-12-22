// Receive nort's alerts on your own server and check they really came from nort.
//   NORT_WEBHOOK_SECRET=whsec_... node alert-webhook.mjs
// Put it behind a public https address, then subscribe at https://nortai.xyz/alerts to get the secret.
import { createHmac, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";

const MAX_AGE_SEC = 300;
const MAX_BODY = 1_000_000;

/** nort sends `x-nort-signature: t=<unix seconds>,v1=<hex HMAC-SHA256(secret, "<t>.<raw body>")>`. */
export function fromNort(secret, rawBody, header, nowSec = Math.floor(Date.now() / 1000)) {
  const m = /^t=(\d+),v1=([0-9a-f]{64})$/.exec(header ?? "");
  if (!m || Math.abs(nowSec - Number(m[1])) > MAX_AGE_SEC) return false;
  const expected = createHmac("sha256", secret).update(`${m[1]}.${rawBody}`).digest();
  return timingSafeEqual(expected, Buffer.from(m[2], "hex"));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const secret = process.env.NORT_WEBHOOK_SECRET;
  if (!secret) {
    console.error("Set NORT_WEBHOOK_SECRET to the secret you got when you subscribed.");
    process.exit(2);
  }
  const port = Number(process.env.PORT ?? 8787);
  createServer(async (req, res) => {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > MAX_BODY) return void res.writeHead(413).end();
      chunks.push(chunk);
    }
    const body = Buffer.concat(chunks).toString("utf8");
    if (req.method !== "POST" || !fromNort(secret, body, req.headers["x-nort-signature"])) return void res.writeHead(401).end();
    res.writeHead(204).end();
    const alert = JSON.parse(body);
    console.log(`[${alert.topic}] ${alert.title}\n${alert.text}\n`);
  }).listen(port, () => console.log(`Listening for nort alerts on port ${port}`));
}
