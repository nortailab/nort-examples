# nort-examples

Small, complete agents that use [nort](https://nortai.xyz). No API key and no sign-up.

## Stock signals

[stock-signal.mjs](stock-signal.mjs) asks if a stock token's price is good to use right now, checks that nort signed the
answer, then decides.

```bash
node stock-signal.mjs NVDA
```

```
NVDA: market session is regular

  info     identity_check: official
  info     session_availability: tradable
  info     data_freshness: current
  info     data_freshness: current
  info     data_freshness: current
  info     source_agreement: agree
  info     source_agreement: agree
  info     source_agreement: agree
  info     source_agreement: agree
  warning  corporate_action_context: in_progress_corporate_action
  info     infrastructure_health: ok_without_sequencer_feed

  signed by nort and unchanged: yes

Nothing critical. Read any warnings above, then your agent decides.
```

It stops on anything critical, on a bad signature, or when nort can't answer. Change that rule to suit your agent. See
[how stock signals work](https://github.com/nortailab/nort/blob/main/stock-signals.md).

## Solana trades

These use nort's [Solana app](https://solana.nortai.xyz).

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

Then ask: *"Is the NVDA stock token price good to use right now?"*

## Three habits worth copying

1. **No answer is not a yes.** If nort can't be reached, stop.
2. **Check the size you'll really trade.** $100 can be fine where $10,000 moves the price.
3. **Keep the `run_id`.** On the Solana trade examples, it points to the signed record, which you can re-check with
   [nort-verify](https://github.com/nortailab/nort-verify).

These examples never place a trade. nort flags risk and is not financial advice. Free use has a limit per
minute, listed at [/v1/tiers](https://nortai.xyz/v1/tiers).

MIT licensed.
