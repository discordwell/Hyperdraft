// A4 r2 integrator (2026-12-19; LN443, LN448, the owner: "stuff like the reminder text being off makes me wonder about
// how well it's coded"): the census of every card's and keepsake's words against the engine found seven mismatches, each
// held where it was mended (test/pool/mason.test.ts, test/noise.test.ts, client/test/words.test.tsx). This file holds the
// plainest words over the whole pool by test: every sentence that names whom a card hits and for how much is read
// against the hits the real turn end makes (course/forecast.ts `preview`, the one function the fight and the preview
// share), the card laid alone on block 1 of a meadow fight at stone and two tiers up.

import { describe, expect, it } from "vitest";
import type { CardUid, CaseId, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, encSim, createLog } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { preview } from "../mechanics/course/forecast.ts";
import { STATUS_ID } from "../content/statuses.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { cardText } from "../mechanics/course/words.ts";
import { COURSE, STATUS_WORDS } from "../mechanics/types.ts";

/** A sentence that says how hard a card hits and whom: "Hit 5." is the front foe, "Hit 5 twice.", "Hit 5 or dig 2.", "Hit every foe for 5, twice." */
const HIT = /(?<=^|\. )Hit (?:(the last|every) foe for )?(\d+)(,? twice)?(?:\.| or dig \d+\.)/g;

/** The hits a card's words promise, by foe (0 the front, 2 the farthest of three), each sorted. */
function promised(text: string): number[][] {
  const out: number[][] = [[], [], []];
  for (const m of text.matchAll(HIT)) {
    const n = Number(m[2]);
    const times = m[3] === undefined ? 1 : 2;
    const foes = m[1] === "every" ? [0, 1, 2] : m[1] === undefined ? [0] : [2];
    for (let k = 0; k < times; k++) for (const f of foes) out[f]!.push(n);
  }
  return out.map((xs) => xs.sort((a, b) => a - b));
}

/** The card alone in hand with two Braces, laid on block 1 of the wolves' meadow fight; three foes at 300 health, bare; ore in the pack for a card that costs some. */
function laidAlone(card: string, tier: number): { readonly s: GameState; readonly uid: number; readonly foes: readonly number[] } {
  const deck = [card, kindId("brace"), kindId("brace")].map((c, i) => ({ card: c as never, upgraded: true, tier: i === 0 ? tier : 1 }));
  const s = cloneState(encounterState(game, { caseId: "delve_fight_5" as CaseId, difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 3));
  const es = encSim({ game, state: s, log: createLog(false) });
  for (const e of es.enc.enemies) Object.assign(e, { hp: 300, maxHp: 300, block: 0, statuses: Object.fromEntries(Object.keys(e.statuses).map((k) => [k, 0])) });
  es.run.mech = { ...(es.run.mech ?? {}), [COURSE]: { ore: { "1": 9 } } };
  const uid = Number(Object.keys(s.run.deck).find((u) => s.run.deck[Number(u) as CardUid]!.card === card));
  return { s, uid, foes: es.enc.enemies.map((e) => e.uid) };
}

describe("A4 r2: every card's words that name a hit hit as they say (LN443, LN448)", () => {
  const cards = Object.values(game.content.cards).filter((c) => c.type !== "junk");
  const rows = cards.flatMap((c) => [1, 3].map((tier) => ({ c, tier, text: cardText(game, c, tier) ?? "" }))).filter((r) => promised(r.text).some((xs) => xs.length > 0));

  it("the census reads a good share of the pool: every card that hits by a plain number", () => {
    expect(new Set(rows.map((r) => r.c.name)).size).toBeGreaterThanOrEqual(15);
  });

  it("each such card, laid alone, deals each foe what its words say, at stone and two tiers up", () => {
    const wrong: string[] = [];
    for (const { c, tier, text } of rows) {
      const { s, uid, foes } = laidAlone(c.id, tier);
      const p = preview(game, s, `${uid}@0`);
      if (p === null) {
        wrong.push(`${c.name} t${tier}: refused`);
        continue;
      }
      const dealt = foes.map((f) => p.dealt.filter((d) => d.card === uid && d.foe === f).map((d) => d.amount).sort((a, b) => a - b));
      const said = promised(text);
      if (JSON.stringify(dealt) !== JSON.stringify(said)) wrong.push(`${c.name} t${tier}: says ${JSON.stringify(said)}, deals ${JSON.stringify(dealt)}`);
    }
    expect(wrong).toEqual([]);
  });
});

// A4 r3 integrator (2026-12-19; LN482: the new cards' and trophies' words read against the engine). Round 3 added Cracking
// Hammer and Wedge Cairn, whose words name a status a foe gains; the census holds every such plain sentence in the pool:
// "Give 5 Cracks.", "Give every foe 1 Undermined.", read against the statuses each foe holds after the
// Work (`preview`'s state after), the card laid alone as above. A sentence with a condition or a count ("for each
// light lit") is not a plain one and is read in its card's own test.
const GAIN = /(?<=^|\. )Give (?:(the last|every) foe )?(\d+) ([A-Z][a-z]+)(?: each turn)?\.(?! Every other foe)/g;

/** The statuses a card's words promise each foe (0 the front, 2 the farthest of three), by core status id. */
function promisedStatus(text: string): Record<string, number>[] {
  const out: Record<string, number>[] = [{}, {}, {}];
  for (const m of text.matchAll(GAIN)) {
    const word = STATUS_WORDS.find((w) => w === m[3]!.toLowerCase());
    if (word === undefined) throw new Error(`"${m[3]}" is no status's word`);
    const id = STATUS_ID[word] as string;
    for (const f of m[1] === "every" ? [0, 1, 2] : m[1] === undefined ? [0] : [2]) out[f]![id] = (out[f]![id] ?? 0) + Number(m[2]);
  }
  return out;
}

describe("A4 r3: every card's words that name a status a foe gains give it as they say (LN443, LN482)", () => {
  const cards = Object.values(game.content.cards).filter((c) => c.type !== "junk");
  const rows = cards.flatMap((c) => [1, 3].map((tier) => ({ c, tier, text: cardText(game, c, tier) ?? "" }))).filter((r) => [...r.text.matchAll(GAIN)].length > 0);

  it("the census reads the pool's plain status sentences, the round's new cards among them", () => {
    const names = new Set(rows.map((r) => r.c.name));
    expect(names.size).toBeGreaterThanOrEqual(8);
    for (const n of ["Cracking Hammer", "Wedge Cairn", "Wedge", "Split the Stone"]) expect(names).toContain(n);
  });

  it("each such card, laid alone, leaves each foe the statuses its words say, at stone and two tiers up", () => {
    const wrong: string[] = [];
    for (const { c, tier, text } of rows) {
      const { s, uid, foes } = laidAlone(c.id, tier);
      const p = preview(game, s, `${uid}@0`);
      if (p === null) {
        wrong.push(`${c.name} t${tier}: refused`);
        continue;
      }
      const said = promisedStatus(text);
      const ids = [...new Set(said.flatMap((x) => Object.keys(x)))].sort();
      const screen = p.after.screen;
      const after = screen.screen === "encounter" ? screen.enc.enemies : [];
      const got = foes.map((f) => {
        const e = after.find((x) => x.uid === f);
        return Object.fromEntries(ids.map((id) => [id, (e?.statuses as Record<string, number> | undefined)?.[id] ?? 0]));
      });
      const want = foes.map((_, i) => Object.fromEntries(ids.map((id) => [id, said[i]![id] ?? 0])));
      if (JSON.stringify(got) !== JSON.stringify(want)) wrong.push(`${c.name} t${tier}: says ${JSON.stringify(want)}, leaves ${JSON.stringify(got)}`);
    }
    expect(wrong).toEqual([]);
  });
});
