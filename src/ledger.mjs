import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const STATUSES = ["holds", "partly", "didnt", "contested", "retracted", "too_early"];
export const DATA_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "claims.json");

export function load(file = DATA_FILE) {
  const d = JSON.parse(fs.readFileSync(file, "utf8"));
  return d.claims;
}

export function filter(claims, { status, field, q } = {}) {
  return claims.filter((c) =>
    (!status || c.status === status) &&
    (!field || c.field === field) &&
    (!q || `${c.short_name} ${c.statement} ${c.owner_org}`.toLowerCase().includes(q.toLowerCase())));
}

export function stats(claims) {
  const byField = {};
  for (const c of claims) {
    const f = (byField[c.field] ||= { total: 0 });
    f.total++;
    f[c.status] = (f[c.status] || 0) + 1;
  }
  return { total: claims.length, byField };
}

/** Sentences of a markdown paragraph that carry no [text](url) link. */
export function unlinkedSentences(md) {
  const masked = md.replace(/\[[^\]]*\]\(https?:\/\/(?:[^()\s]|\([^()\s]*\))+\)/g, "\u0001L\u0001");
  return masked.split(/(?<=[.!?])\s+(?=[A-Z\u0001`"“])/).map((s) => s.trim()).filter(Boolean).filter((s) => !s.includes("\u0001L\u0001"));
}

/** Problems found in one claim: the same rules the ledger holds itself to. */
export function lint(c) {
  const p = [];
  if (!STATUSES.includes(c.status)) p.push(`unknown status ${c.status}`);
  if ((c.sources || []).length < 2) p.push("fewer than 2 sources");
  if ((c.events || []).length < 2) p.push("fewer than 2 dated events");
  const refs = new Set((c.sources || []).map((s) => s.ref));
  for (const e of c.events || []) if (e.source && !refs.has(e.source)) p.push(`event cites unknown source ${e.source}`);
  const loose = unlinkedSentences(c.rationale_md || "");
  if (loose.length) p.push(`${loose.length} rationale sentence(s) without a source link`);
  for (const k of ["recheck_3m_on", "recheck_12m_on", "recheck_24m_on"]) if (!/^\d{4}-\d{2}-\d{2}$/.test(c[k] || "")) p.push(`missing ${k}`);
  return p;
}
