import test from "node:test";
import assert from "node:assert/strict";
import { load, filter, stats, lint, unlinkedSentences } from "../src/ledger.mjs";

const claims = load();

test("the shipped data loads and every claim passes lint", () => {
  assert.ok(claims.length >= 30);
  for (const c of claims) assert.deepEqual(lint(c), [], c.slug);
});
test("filter by status and field", () => {
  assert.ok(filter(claims, { status: "partly" }).every((c) => c.status === "partly"));
  assert.ok(filter(claims, { field: "mathematics" }).every((c) => c.field === "mathematics"));
});
test("stats totals add up", () => {
  const s = stats(claims);
  assert.equal(Object.values(s.byField).reduce((n, f) => n + f.total, 0), s.total);
});
test("an unlinked sentence is caught", () => {
  assert.equal(unlinkedSentences("A [claim](https://example.org/a) holds. Nothing backs this one.").length, 1);
});
