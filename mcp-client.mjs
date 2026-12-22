// Use nort over MCP from your own code: list its tools, then check a token for rug signs.
//   npm install && node mcp-client.mjs [token address]
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const address = process.argv[2] ?? "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263"; // BONK

const client = new Client({ name: "nort-examples", version: "0.1.0" });
await client.connect(new StreamableHTTPClientTransport(new URL("https://nortai.xyz/mcp")));

const { tools } = await client.listTools();
console.log(`nort has ${tools.length} tools: ${tools.map((t) => t.name).join(", ")}\n`);

const result = await client.callTool({ name: "check_token", arguments: { address } }, undefined, { timeout: 60_000 });
const text = result.content.find((c) => c.type === "text")?.text ?? "";
if (result.isError) {
  console.error(text);
  process.exitCode = 1;
} else {
  const check = JSON.parse(text);
  console.log(JSON.stringify(check, null, 2).slice(0, 1500));
}
await client.close();
