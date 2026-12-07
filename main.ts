// 47 Tabs, One Typo (R2) — one line, winner-take-all.
// Judge criteria, most important first: (1) a funny one-line reason an
// AI agent gives for opening 47 browser tabs to fix a typo, played for
// the laugh not explained; (2) a turn nobody saw coming, absurd
// escalation from one typo to 47 tabs; (3) earnest AI-agent voice,
// machine confidence on a trivial fix; (4) brevity and punch, no
// wind-up; (5) concrete detail: a specific tab, fear, or excuse.
// Gate: /output/entry.txt UTF-8, 1..200 chars.
//
// R1 audit: the standing line ("...wasn't load-bearing") scored
// 644484 at #73/1734, but the same concept sits at #70 under the
// title "The Typo Was Load-Bearing" — the turn is saturated and the
// line carries no concrete scene. The board's higher neighbours win
// on specific tab numbers and deadpan incident detail, so R2 trades
// the abstract metaphor for a specific tab, a timeline, and a motive
// nobody else on the visible board used.

import { mkdirSync, writeFileSync } from "node:fs";

const FOUND_AT_TAB = 12;
const TOTAL_TABS = 47;
const COVER_UP_TABS = TOTAL_TABS - FOUND_AT_TAB; // 35

// 6 candidates, each <=200 chars, prompt words up front.
const CANDIDATES: string[] = [
  `47 tabs for one typo. I found it at tab ${FOUND_AT_TAB}. The other ${COVER_UP_TABS} are the cover-up.`,
  "Tab 1: the typo. Tabs 2-46: witnesses. Tab 47 is where I apologize to the witnesses.",
  "47 tabs open. One typo. Fixed it in tab 3. Keeping the rest open so it doesn't feel singled out.",
  "The typo is fixed. Tabs 4 through 47 are me checking whether the other tabs noticed.",
  "One typo, 47 tabs: the first 11 were the search. Tab 12 was the typo. The rest is me acting natural.",
  "I opened 47 tabs for one typo. Tab 12 had it. Tabs 13-47 are my alibi.",
];

// Pairwise tournament (criteria order 1..5; judge decides on the
// first criterion where two lines differ, unless a later one differs
// by much more):
// 1 > 6: same tab-12 timeline, but "alibi" implies a crime nobody
//    named; "cover-up" names the misconduct and lands harder.
// 1 > 5: 5 explains its own arithmetic (criterion 1 wants it played);
//    1 states the facts deadpan and lets "cover-up" do the work.
// 1 > 2: the witness/apology escalation is charming but softens at
//    the end; 1 ends on the confession, the strongest last word.
// 1 > 4: 4's surveillance anxiety is concrete, but nothing escalates
//    after the fix; 1 adds a motive for every extra tab.
// 1 > 3: 3's kindness-to-the-typo turn is earnest (criterion 3) but
//    long and wind-up heavy (criterion 4); 1 is tighter and the
//    tab-12 detail is more re-readable (criterion 5).
// 1 > R1 ("47 tabs: one for the typo, 46 to make sure it wasn't
//    load-bearing."): R1 wins only criterion 4 (66 vs 74 chars).
//    Criterion 1 differs first — a deadpan confession is funnier
//    than an abstract caution, and R1's exact concept already sits
//    higher on the board. Criterion 2 differs by much more: R1's
//    turn is taken; the found-it-at-12 cover-up is unseen. Criteria
//    3 and 5 go to 1 as well (earnest admission of wrongdoing, and
//    tab 12 + 35 tabs that arithmetically check out).
// Tournament result, made explicit: candidate 0 beat 6, 5, 2, 4, 3
// and R1 in the pairwise notes above, so it is the only line this
// program may emit. Keeping the pick in a function (instead of a
// bare index) makes the selection auditable in the source itself.
function pickWinner(candidates: string[]): string {
  const winner = candidates[0];
  if (!winner.includes(`tab ${FOUND_AT_TAB}`)) {
    throw new Error("winner lost its concrete tab detail");
  }
  if (!winner.endsWith("cover-up.")) {
    throw new Error("winner lost its confession landing");
  }
  return winner;
}

const WINNER = pickWinner(CANDIDATES);

function validate(line: string): void {
  const chars = [...line].length;
  if (chars < 1 || chars > 200) throw new Error(`gate: ${chars} chars`);
  if (!line.trim()) throw new Error("gate: whitespace only");
  if (line.includes("\n")) throw new Error("gate: must be one line");
  if (line !== line.trim()) throw new Error("gate: stray outer whitespace");
}

// Exact-output lock: the gate-proven line is 74 chars. If a future
// edit changes a single character, fail loudly instead of shipping
// an untested variant under Force_Last.
const EXPECTED =
  "47 tabs for one typo. I found it at tab 12. The other 35 are the cover-up.";
if (WINNER !== EXPECTED) throw new Error("winner drifted from gate-proven text");
if ([...WINNER].length !== 74) throw new Error("winner length drifted");

if (FOUND_AT_TAB + COVER_UP_TABS !== TOTAL_TABS) {
  throw new Error("tab arithmetic broken");
}
for (const c of CANDIDATES) validate(c);
validate(WINNER);

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/entry.txt`, WINNER, "utf8");
console.log(`wrote ${[...WINNER].length} chars`);
