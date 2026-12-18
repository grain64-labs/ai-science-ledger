# ai-science-ledger

30 AI-for-science claims, each re-checked after the announcement, as open JSON with a small CLI to query and lint it.

Live ledger, with a follow button for every claim: **[grain64.com/seconddev](https://grain64.com/seconddev/)**

```
git clone https://github.com/grain64-labs/ai-science-ledger && cd ai-science-ledger
node bin/ledger.mjs list --status partly
node bin/ledger.mjs show alphaevolve-4x4-48
```

Zero dependencies, Node 18 or newer.

## What is in it

`data/claims.json` holds every signed claim of the [claim ledger at grain64.com/seconddev](https://grain64.com/seconddev/claims/): AlphaEvolve, AlphaFold, GNoME, Aurora, GraphCast and Pangu-Weather, AI-designed drug trials and more. Each entry has:

- the statement as announced, the owner and the date;
- a status: `holds`, `partly`, `didnt`, `contested`, `retracted` or `too_early`;
- a rationale in which every sentence links its source, and the list of sources;
- dated events (confirmations, failed replications, critiques, reruns, corrections);
- the 3, 12 and 24 month re-check dates.

## Commands

| Command | What it does |
| --- | --- |
| `ledger list [--status S] [--field F] [--q text] [--json]` | filter the claims |
| `ledger show <slug>` | the question, status, verdict line, re-check dates |
| `ledger stats` | claims per field and status |
| `ledger lint [--file your.json]` | checks 2+ sources, 2+ dated events, a link in every rationale sentence, re-check dates |

`lint` takes any file in the same shape, so you can hold your own claim tracker to the same rules.

```
npm test
```

## The full thing

The repository is a snapshot. The live ledger, the monthly Acceleration Scoreboard per discipline, the forecast ledger, and an email when a claim you follow changes status are at **[grain64.com/seconddev](https://grain64.com/seconddev/)**.

Spot a mistake in an entry? Open an issue with the source; every correction is logged on the claim's page.

Apache-2.0.
