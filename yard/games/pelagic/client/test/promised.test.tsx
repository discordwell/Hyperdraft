// What is promised of a card, an Act or an ink still in the hand is what comes when it is let go (the rules, 12: "What the
// screen must show before she lets go of anything"; the owner, 2026-12-21: "precise combat calculations"). Random
// fights with any cards (test/loose.ts): every key the page's `ahead` answers is let go in the engine, and the two are held
// together: what it tells, her floor and each figure, the foes, the food and the mana, and the turn planned from there.
// Where a card nobody has seen comes in it is held all the same: the stand-in's own name is all that is not.
// From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/promised.test.tsx

import { describe, expect, it } from "vitest";
import type { GameEvent, LogEntry } from "../../../../packages/core/src/index.ts";
import { fallOf } from "../../mechanics/state.ts";
import { FALL, FALL_EV } from "../../mechanics/types.ts";
import { asEarlier } from "../earlier.ts";
import { engine } from "../engine.tsx";
import type { Ahead, Outcome, PgState } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { ahead, outcomeOf, quiet, unreadBy } from "../turn.tsx";
import { dice, loose, looseKeys } from "./loose.ts";

const flat = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x as GameEvent]));
const fallOnly = (es: readonly GameEvent[]): { readonly ev: string; readonly n: number }[] => es.flatMap((e) => (e.e === "mech" && e.by === FALL ? [{ ev: e.ev, n: e.n }] : []));

/** What stands on the board after a step, as `Now` says it: hers by their ids, for a guest that swims off its host stands last under the id it had. */
function standing(s: PgState) {
  const es = quiet(s.inner);
  const v = mechOf(engine.observe(s))!.fall;
  return {
    hers: v.followers.map((f) => ({ id: f.id, kind: f.kind, power: f.plate.power, toughness: f.plate.toughness, stung: f.stung, tapped: f.tapped })).sort((a, b) => a.id - b.id),
    foes: es.enc.enemies.map((e) => ({ uid: e.uid as number, hp: e.hp, max: e.maxHp, stung: v.kin.find((k) => k.uid === (e.uid as number))?.stung ?? v.hunter?.stung })),
    food: v.fall,
    mana: v.mana,
    sources: v.sources.map((x) => x.card),
    kept: v.kept.map((k) => k.card),
    hp: es.run.hp,
  };
}
function promised(a: Ahead) {
  const now = a.now!;
  return {
    hers: Object.values(now.hers).filter((h) => h.fate === "stays" || h.fate === "joins").map((h) => ({ id: h.id, kind: h.kind, ...h.body, stung: now.fall.followers.find((f) => f.id === h.id)!.stung, tapped: now.fall.followers.find((f) => f.id === h.id)!.tapped })),
    foes: Object.entries(now.foes).filter(([, f]) => !f.gone).map(([uid, f]) => ({ uid: Number(uid), hp: f.hp, max: f.max, stung: now.fall.kin.find((k) => k.uid === Number(uid))?.stung ?? now.fall.hunter?.stung })),
    food: now.fall.fall,
    mana: now.fall.mana,
    sources: now.fall.sources.map((x) => x.card),
    kept: now.fall.kept.map((k) => k.card),
    hp: now.hp,
  };
}

const SEEDS = Number(process.env["SEEDS"] ?? 40);

describe("a key held over the water", () => {
  it("shows what letting it go then does, at once and at the turn's end, for any card, Act and ink", () => {
    const met: Record<string, number> = {};
    const count = (what: string): void => void (met[what] = (met[what] ?? 0) + 1);
    const cards = new Set<string>();
    for (let seed = 1; seed <= SEEDS; seed++) {
      const r = dice(seed);
      for (const s of loose(seed, 8)) {
        const o = engine.observe(s);
        if (o.turn === null) continue;
        const names = new Map(mechOf(o)!.fall.hand.map((h) => [h.card, h.name]));
        for (const key of looseKeys(r, o)) {
          const a = ahead(o.turn, { t: "key", key });
          const next = engine.step(s, key);
          const where = `seed ${seed}: ${key} (${names.get(Number(/^play:(\d+)/.exec(key)?.[1])) ?? ""})`;
          // A play that names nobody on a full floor is an earlier build's: a step still reads it, and the page never shows it (earlier.ts).
          if (a === null && next.ok && asEarlier(key) !== null) continue;
          expect(a !== null, where).toBe(next.ok);
          if (a === null || !next.ok) continue;
          count(key.split(/[:>]/).slice(0, key.startsWith("mech") ? 3 : 1).join(":"));
          if (key.startsWith("play:")) cards.add(names.get(Number(/^play:(\d+)/.exec(key)![1]))!);
          const now = a.now!;
          const did = fallOnly(flat(next.log as unknown as LogEntry[]));
          const said = now.told.map((t) => ({ ev: t.ev as string, n: t.n }));
          const known = now.unknown.from ?? said.length;
          expect(did.slice(0, known), where).toEqual(said.slice(0, known));
          const over = next.state.inner.screen.screen !== "encounter";
          // Even where what comes of a look is not known, this is how the key leaves the fight.
          if (a.doubt) count("doubt");
          expect(now.won, where).toBe(over);
          if (over) {
            count("won");
            expect(a.verdict, where).toBe("wins");
            continue;
          }
          expect(said, where).toEqual(did.slice(0, said.length));
          // The kin a Black Swallower had in it swims out as it goes: it is seen once it is there.
          const stands = standing(next.state);
          expect(promised(a), where).toEqual({ ...stands, foes: stands.foes.filter((f) => now.foes[f.uid] !== undefined) });
          // The turn from there: her fish stay where they were put, and END TURN does what was shown while the key was held.
          expect(a.draft, where).toEqual(next.state.draft);
          const then = engine.observe(next.state).plan;
          if (now.unknown.draws > 0) count(now.fall.look === null ? "draws" : "looks");
          // Which card nobody has seen is given up at the hand's limit, taken by a look as the turn ends, or the dearest a keepsake makes cheaper, is not known, and never named.
          const named = (x: Outcome | null) => (x === null || now.unknown.draws === 0 ? x : { ...x, told: x.told.map((t) => (t.ev === FALL_EV.spend || t.ev === FALL_EV.back || (t.ev === FALL_EV.given && t.gives === "costs") ? t.ev : t)) });
          // Where a card nobody has seen may end the turn otherwise, the page says that it does not know.
          if (a.doubt) continue;
          // Who comes out of her hand as the turn ends may be the card she draws here, which she has not seen.
          if (now.unknown.draws > 0 && (a.outcome?.joins.length ?? 0) > 0) continue;
          // Nor does it know which of the cards a look lets go are followers: a Feather Star+ grows for each.
          if (now.fall.look !== null && names.get(Number(/^play:(\d+)/.exec(key)?.[1])) === "Feather Star+") continue;
          expect({ blocks: a.blocks, outcome: named(a.outcome) }, where).toEqual({ blocks: then?.blocks ?? [], outcome: named(next.state.draft === null ? null : outcomeOf(next.state.inner, next.state.draft, unreadBy(s.inner))) });
          for (const h of Object.values(now.hers)) if (h.fate !== "stays") count(h.fresh && h.fate !== "joins" ? `came and ${h.fate}` : h.room ? "makes room" : h.fate);
          for (const f of Object.values(now.foes)) if (f.gone) count("kin gone");
          expect(fallOf(quiet(next.state.inner))!.followers.length, where).toBeLessThanOrEqual(now.fall.floor);
        }
      }
    }
    console.log(JSON.stringify(met), cards.size);
    // A seventh that joins, and one that rises to the hand, are rarer than the rest, and rarer the more cards the pack has.
    for (const what of ["makes room", "mech:fall:rise"]) expect(met[what] ?? 0, what).toBeGreaterThan(0);
    for (const what of ["play", "mech:fall:act", "mech:fall:ink", "mech:fall:stones", "joins", "sinks", "leaves", "kin gone", "draws", "looks"]) expect(met[what] ?? 0, what).toBeGreaterThan(5);
  });
});
