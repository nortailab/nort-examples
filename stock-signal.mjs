// Ask nort if a stock token's price is good to use right now, check nort really signed the answer, then decide.
//   node stock-signal.mjs NVDA
const NORT = "https://nortai.xyz";
const NORT_SIGNER = "0xef8fd175165ec752d6EC524D6d2606bf814F7Db7";
const symbol = process.argv[2] ?? "NVDA";

// No answer is not a yes: stop when nort can't be reached or doesn't know the token.
async function call(path, options = {}) {
  const res = await fetch(NORT + path, { ...options, signal: AbortSignal.timeout(30_000) });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body) throw new Error(body?.error?.message ?? `HTTP ${res.status}`);
  return body;
}

try {
  const answer = await call(`/v1/assets/${encodeURIComponent(symbol)}/state`);
  const check = await call("/v1/verify", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(answer),
  });

  console.log(`${answer.asset_identity.symbol}: market session is ${answer.session.end_user_clock.name}\n`);
  for (const s of answer.signals) console.log(`  ${s.severity.padEnd(8)} ${s.type}: ${s.status}`);

  const signed = check.valid && check.recovered_signer?.toLowerCase() === NORT_SIGNER.toLowerCase();
  console.log(`\n  signed by nort and unchanged: ${signed ? "yes" : "no"}`);

  // This is your agent's own rule. Change it to fit how careful you want to be.
  const problems = answer.signals.filter((s) => s.severity === "critical");
  if (!signed || problems.length > 0) {
    console.log("\nStopping: don't use this price.");
    process.exitCode = 1;
  } else {
    console.log("\nNothing critical. Read any warnings above, then your agent decides.");
  }
} catch (e) {
  console.error("nort couldn't answer:", e.message);
  process.exitCode = 2;
}
