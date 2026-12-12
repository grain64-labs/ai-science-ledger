#!/usr/bin/env node
import { load, filter, stats, lint } from "../src/ledger.mjs";

const [cmd = "help", ...rest] = process.argv.slice(2);
const opt = (k) => { const i = rest.indexOf("--" + k); return i > -1 ? rest[i + 1] : undefined; };
const SITE = "https://seconddev.grain64.com/claims/";

if (cmd === "help" || cmd === "--help") {
  console.log(`ai-science-ledger: a signed ledger of AI-for-science claims, re-checked after the announcement.

  ledger list [--status holds|partly|didnt|contested|retracted|too_early] [--field materials|protein|weather-climate|mathematics|drug-discovery] [--q text] [--json]
  ledger show <slug>
  ledger stats
  ledger lint        every claim: 2+ sources, 2+ dated events, every rationale sentence linked

  --file <claims.json> reads your own file in the same shape.`);
} else {
  const claims = load(opt("file"));
  if (cmd === "list") {
    const rows = filter(claims, { status: opt("status"), field: opt("field"), q: opt("q") });
    if (rest.includes("--json")) console.log(JSON.stringify(rows.map(({ slug, status, field, short_name, next_recheck_on }) => ({ slug, status, field, short_name, next_recheck_on })), null, 1));
    else for (const c of rows) console.log(`${c.status.padEnd(9)} ${c.field.padEnd(15)} ${c.slug}  (next re-check ${c.next_recheck_on})`);
    console.error(`${rows.length} of ${claims.length} claims`);
  } else if (cmd === "show") {
    const c = claims.find((x) => x.slug === rest[0]);
    if (!c) { console.error("no such claim: " + rest[0]); process.exitCode = 1; }
    else console.log(`${c.title_question}\nstatus: ${c.status}\n${c.verdict_line}\nre-checks: ${c.recheck_3m_on}, ${c.recheck_12m_on}, ${c.recheck_24m_on}\nsources: ${c.sources.length}, events: ${c.events.length}\nfull page: ${SITE}${c.slug}/`);
  } else if (cmd === "stats") {
    const s = stats(claims);
    console.log(`${s.total} claims`);
    for (const [f, v] of Object.entries(s.byField)) console.log(`${f}: ${Object.entries(v).map(([k, n]) => `${k} ${n}`).join(", ")}`);
  } else if (cmd === "lint") {
    let bad = 0;
    for (const c of claims) { const p = lint(c); if (p.length) { bad++; console.log(`${c.slug}: ${p.join("; ")}`); } }
    console.log(bad ? `${bad} claim(s) with problems` : `all ${claims.length} claims pass`);
    process.exitCode = bad ? 1 : 0;
  } else {
    console.error(`unknown command: ${cmd} (try: ledger help)`);
    process.exitCode = 2;
  }
}
