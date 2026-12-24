// The face's dig is the fight's dig (A4 r2 fixer, 2026-12-19; LN446, LN457: what the page previews of the Work is what
// the Work does, read off the one run the preview and the fight share). The face's chip said what the card laid there
// digs from a dig rule of its own (client/table.tsx `digFires`, `faceSoft`: the card's printed digs at each fire's tier,
// up to the seam's ore before the Work), and the fight digs by the module's (ops/dig.ts `dig`, `digsHere`). They parted:
// - Keld's Stamp: a Pick digs no more and hits, and the face said it dug;
// - the Deep Drill digs a seam of any metal (`deep`), and the face said it was too soft and hit;
// - Behind the Ore to its left adds ore, Strip the Seam digs the seam out first, a Pick after Follow the Vein digs first, and
//   the face counted the ore the seam held before the Work.
// Held here over every card that digs, laid on the face at two tiers, on a soft seam and a hard one, with and without
// Keld's Stamp, alone and after each card that changes the seam or fires it twice.

import { describe, expect, it } from "vitest";
import type { CaseId, GameEvent, GameState, LogEntry, RelicId } from "../../../../packages/core/src/index.ts";
import { cloneState, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { keepsakeId } from "../../mechanics/course/keepsakes.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { payloadOf } from "../../mechanics/course/row.ts";
import type { CourseCardData, CourseState } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import type { Laid } from "../shape.tsx";
import { digWords, faceWords } from "../course.tsx";
import { digFires, faceDiggers, faceSoft } from "../table.tsx";

const flat = (l: readonly LogEntry[]): GameEvent[] => l.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

const kinds = (Object.keys(KINDS) as KindKey[]).filter((k) => game.content.cards[kindId(k)] !== undefined);
/** Every card that digs. */
const DIGGERS: readonly KindKey[] = kinds.filter((k) => (KINDS[k].course as CourseCardData).digs !== undefined);
/** What may stand to the face card's left: nothing, a card that adds ore, has it dig more, digs the seam out, fires it twice, or digs first. */
const LEADS: readonly (readonly KindKey[])[] = [[], ["claimcairn"], ["prospector"], ["gad"], ["swing"], ["follow", "pick"]];
const STAMP = keepsakeId("stamp");

/** The meadow's first fight, its course long enough for every lead and digger. */
const FIGHT = Object.values(game.content.cases).find((c) => c.act === 1)!.id;

type Lay = { readonly row: readonly KindKey[]; readonly tier: number; readonly relics: readonly string[]; readonly metal: number; readonly ore: number };

/** A fight holding the row's cards in its hand, the row ending on the seam's face. Null when the course is too short. */
function laid(l: Lay): { readonly s: GameState; readonly row: readonly Laid[]; readonly face: number } | null {
  const deck = [...l.row, "brace", "brace", "brace", "brace", "brace"].slice(0, Math.max(5, l.row.length)).map((k) => ({ card: kindId(k as KindKey) as never, upgraded: true, tier: l.tier }));
  const s = cloneState(encounterState(game, { caseId: FIGHT as CaseId, difficulty: "hard", soured: false, deck, relics: l.relics as RelicId[], flags: [], hp: 90 }, 7));
  if (s.screen.screen !== "encounter") return null;
  const enc = s.screen.enc;
  // Every foe stands through the Work, so the Work fires every card.
  for (const e of enc.enemies) e.hp = 999;
  const c = enc.mech![COURSE] as unknown as CourseState;
  const widths = l.row.map((k) => KINDS[k].width as number);
  const span = widths.reduce((a, b) => a + b, 0);
  if (span > c.len || c.built.length > 0) return null;
  c.seam = { metal: l.metal, ore: l.ore, start: l.ore };
  const hand = enc.piles.hand.map((h) => h.uid as unknown as number);
  const used = new Set<number>();
  let at = c.len - span;
  const row = l.row.map((k, i) => {
    const uid = hand.find((u) => !used.has(u) && s.run.deck[u as never]?.card === kindId(k));
    used.add(uid ?? -1);
    const spot = { uid: uid ?? -1, at };
    at += widths[i]!;
    return spot;
  });
  if (row.some((x) => x.uid < 0)) return null;
  return { s, row, face: row.at(-1)!.uid };
}

/** Each fire of `card` in the step's own Work: the seam's ore it dug, 0 for a fire that dug none. */
function digsInFight(s: GameState, row: readonly Laid[], card: number): number[] | null {
  const r = step(game, s, { t: "endTurn", payload: payloadOf(row) });
  if (!r.ok) return null;
  const end = r.events.find((b) => b.block === "endTurn");
  const out: number[] = [];
  let mine = false;
  for (const e of end === undefined ? [] : flat(end.children)) {
    if (e.e === "mech" && e.by === COURSE && e.ev === "fired") {
      mine = (e.about?.card as number | undefined) === card;
      if (mine) out.push(0);
    } else if (mine && e.e === "mech" && e.by === COURSE && (e.ev === "dug" || e.ev === "quiet") && (e.about?.card as number | undefined) === card) out[out.length - 1]! += e.n;
  }
  return out;
}

function lays(): Lay[] {
  const out: Lay[] = [];
  for (const digger of DIGGERS)
    for (const lead of LEADS)
      for (const tier of [1, 3])
        for (const relics of [[], [STAMP]])
          for (const [metal, ore] of [
            [1, 2],
            [4, 2],
            [1, 9],
          ] as const)
            out.push({ row: [...lead, digger], tier, relics, metal, ore });
  return out;
}

describe("the face's dig is the fight's dig (LN446, LN457)", () => {
  it("finds every card that digs, the Deep Drill that digs any metal among them", () => {
    expect(DIGGERS).toEqual(expect.arrayContaining(["pick", "mattock", "auger"]));
    expect((KINDS.auger.course as CourseCardData).deep).toBe(true);
  });

  it("over every digger, tier, seam, lead and Keld's Stamp: the ore the face says it digs, and its fires that hit, are the fight's", () => {
    const wrong: string[] = [];
    let read = 0;
    for (const l of lays()) {
      const fight = laid(l);
      if (fight === null) continue;
      const { s, row, face } = fight;
      const fires = digsInFight(s, row, face);
      if (fires === null || fires.length === 0) continue;
      read++;
      const where = `${l.row.join(", ")} t${l.tier} ${l.relics.join() || "no keepsake"}, seam metal ${l.metal} ore ${l.ore}`;
      const took = fires.reduce((a, b) => a + b, 0);
      // The dig, as the page forecasts it; where else each card could lie is not asked (2026-12-23).
      const o = engine.counted!({ inner: s, row });
      const said = digFires(o);
      const want = took === 0 ? null : { took, hits: fires.filter((n) => n === 0).length };
      if (JSON.stringify(said) !== JSON.stringify(want)) wrong.push(`${where}: the face says ${JSON.stringify(said)}, the fight digs ${JSON.stringify(fires)}`);
      // Its words name no share of a seam smaller than the dig (Behind the Ore adds ore in the Work).
      const share = said === null ? null : /digs (\d+) of the seam's (\d+)/.exec(digWords(o.turn!.course, said));
      if (share !== null && Number(share[1]) > Number(share[2])) wrong.push(`${where}: the face's words say it digs ${share[1]} of its ${share[2]}`);
      // The face says the card is too soft only where it digs nothing, and says why whenever a seam with ore was too
      // hard for it: no lead took the ore first, and it is a card that digs (Keld's Stamp's Picks dig none).
      const soft = faceSoft(o);
      if (soft !== null && took > 0) wrong.push(`${where}: the face says ${soft.name} is too soft, and it digs ${took}`);
      const digs = !(l.relics.includes(STAMP) && KINDS[l.row.at(-1)!].name === "Pick");
      const alone = !l.row.slice(0, -1).some((k) => k === "gad" || k === "pick" || k === "claimcairn");
      if (soft === null && took === 0 && digs && alone) wrong.push(`${where}: it digs nothing on a seam with ore, and the face does not say it is too soft`);
    }
    expect(read).toBeGreaterThan(300);
    expect(wrong.slice(0, 12), `${wrong.length} of ${read}`).toEqual([]);
  });

  it("the face's words name a Pick as a card that digs there only while a Pick digs: under Keld's Stamp it hits", () => {
    const plain = laid({ row: ["mattock"], tier: 1, relics: [], metal: 1, ore: 2 })!;
    const stamped = laid({ row: ["mattock"], tier: 1, relics: [STAMP], metal: 1, ore: 2 })!;
    expect(faceWords(null, faceDiggers(engine.observe({ inner: plain.s, row: [] })))).toBe("The last block, where the ore is. A Pick or a Mattock laid here digs ore instead of hitting.");
    expect(faceWords(null, faceDiggers(engine.observe({ inner: stamped.s, row: [] })))).toBe("The last block, where the ore is. A Mattock laid here digs ore instead of hitting.");
  });
});
