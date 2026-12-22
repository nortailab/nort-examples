// Ask nort before a swap, and only go on when it says allow.
//   node before-swap.mjs NVDAx buy 500
const [symbol = "NVDAx", side = "buy", amount = "500"] = process.argv.slice(2);

const res = await fetch("https://nortai.xyz/v1/council/check-trade", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ symbol, side, amount_usd: Number(amount) }),
  signal: AbortSignal.timeout(60_000),
});
const answer = await res.json();
// No answer is not a yes: stop when nort can't be reached or can't check the token.
if (!res.ok) {
  console.error("nort couldn't check this trade:", answer.error?.message ?? `HTTP ${res.status}`);
  process.exit(2);
}

console.log(answer.line);
for (const r of answer.reasons) console.log(`  ${r.tone.padEnd(8)} ${r.source}: ${r.text}`);
console.log(`  record   ${answer.run_id}`);

if (answer.action === "allow") {
  console.log("\nnort found nothing against it. Your swap would go here.");
} else {
  console.log(`\nStopping: nort says ${answer.action}.`);
  process.exit(1);
}
