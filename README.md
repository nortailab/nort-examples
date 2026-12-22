# nort-examples

Small, complete examples that ask [nort](https://nortai.xyz) before a trade. No API key and no sign-up.

| Example | What it does | Run it |
|---|---|---|
| [before-swap.mjs](before-swap.mjs) | Checks a stock token trade and stops unless nort says allow | `node before-swap.mjs NVDAx buy 500` |
| [before_swap.py](before_swap.py) | The same in Python, no packages needed | `python3 before_swap.py NVDAx buy 500` |
| [mcp-client.mjs](mcp-client.mjs) | Uses nort's MCP server from your own code to run a rug check | `npm install && node mcp-client.mjs` |
| [alert-webhook.mjs](alert-webhook.mjs) | Receives nort's alerts and checks their signature | `NORT_WEBHOOK_SECRET=whsec_… node alert-webhook.mjs` |

The JavaScript examples need Node 22 or newer.

## No code at all

Add nort to Claude Code, or any client that speaks MCP:

```bash
claude mcp add --transport http nortai https://nortai.xyz/mcp
```

Then ask: *"Check with nort before you buy $500 of NVDAx."*

## Three habits worth copying

1. **No answer is not a yes.** If nort can't be reached, stop.
2. **Check the size you'll really trade.** $100 can be fine where $10,000 moves the price.
3. **Keep the `run_id`.** It points to the signed record, which you can re-check with
   [nort-verify](https://github.com/nortailab/nort-verify).

These examples never place a trade. nort flags risk and is not financial advice. The free tier allows 30 requests a
minute.

MIT licensed.
