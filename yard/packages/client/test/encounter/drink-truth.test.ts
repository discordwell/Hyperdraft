// Drinking's marks tell the truth (BRIEF 5.3; ui-v2 D18; audit 5.6 item 7).
// The owner will not playtest, so a mark the screen puts on a card must be
// what the engine rolled and what the rules then do. On each drinking state
// (the five-drink night's second turn, Iron Liver's and Rosa's Tab's nights,
// ten drinks in), the hand is drawn as the page draws it and read back from
// its markup: the cards stamped to miss, paid to hit, struck and refused are
// exactly the observation's; every legal play of a card stamped to miss takes
// no HP from anyone; a card whose symbols are struck is never spent for them
// (under Rosa's Tab it is spent as the one wild it shows); and a refused drink
// has no legal play.
//
// Why no older test caught a card mark that lies: drunk.test.ts read the
// stamp's words on one card of one state and never played or spent it.

import { describe, expect, it } from "vitest";
import type { CardUid, EventBlock, GameEvent, LogEntry } from "@yard/core";
import { noir } from "@yard/content-noir";
import { exampleSession, referenceSession } from "../../src/shared/hooks/fixtures.ts";
import type { Session } from "../../src/shared/session/session.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, render } from "./helpers.ts";
import { parseSpendPayload } from "@yard/core";

/** What each hand card wears, read from the page: the stamps on its picture and the struck symbols on its band. */
function drawnMarks(markup: string): Map<number, { miss: "misses" | "paid" | null; dead: string; refused: boolean }> {
  const out = new Map<number, { miss: "misses" | "paid" | null; dead: string; refused: boolean }>();
  const at = [...markup.matchAll(/data-hand-uid="(\d+)"/g)];
  at.forEach((m, i) => {
    const part = markup.slice(m.index!, at[i + 1]?.index ?? markup.length);
    out.set(Number(m[1]), {
      miss: part.includes('data-misses-stamp="true"') ? "misses" : part.includes('data-miss-paid="true"') ? "paid" : null,
      dead: part.match(/data-dead-symbols="([^"]*)"/)?.[1] ?? "",
      refused: part.includes('data-refused-stamp="true"'),
    });
  });
  return out;
}

const isBlock = (x: LogEntry): x is EventBlock => "block" in x && "children" in x;
const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => (isBlock(x) ? flat(x.children) : [x]));

const STATES: readonly { readonly name: string; readonly session: () => Session }[] = [
  { name: "the five-drink night, turn 2 (v2-drunk)", session: () => referenceSession("v2-drunk") },
  { name: "Iron Liver's night", session: () => exampleSession(noir, "client-drunk-iron-liver", "end") },
  { name: "Rosa's Tab's night", session: () => exampleSession(noir, "client-drunk-rosas-tab", "end") },
  { name: "ten drinks in (v2-refused)", session: () => referenceSession("v2-refused") },
];

describe("drinking's marks are what the engine rolled, and what the rules do", () => {
  for (const st of STATES) {
    it(st.name, async () => {
      await assets();
      const t = testStore();
      t.store.load(st.session());
      t.clock.advance(400);
      const o = t.store.getSnapshot().obs!;
      if (o.screen.view !== "encounter") throw new Error("not in an encounter");
      const enc = o.screen;
      const drawn = drawnMarks(render(t.store));
      // The page's marks are the observation's, card by card.
      expect(drawn.size).toBe(enc.hand.length);
      for (const h of enc.hand) expect(drawn.get(h.uid), h.name).toEqual({ miss: h.miss, dead: h.deadSymbols.join(" "), refused: h.refused });
      let checked = 0;
      for (const h of enc.hand) {
        const mark = drawn.get(h.uid)!;
        // A card stamped to miss deals no damage, whichever enemy it is played on.
        if (mark.miss === "misses") {
          const plays = o.legal.filter((l) => l.action.t === "play" && l.action.card === h.uid);
          expect(plays.length, `${h.name} can still be played`).toBeGreaterThan(0);
          for (const l of plays) {
            const s = st.session();
            const r = s.act(l.key);
            if (!r.ok) throw new Error("refused");
            const hurt = flat(r.replay.events).filter((e) => e.e === "hp" && e.unit.unit === "enemy" && e.delta < 0);
            expect(hurt, `${h.name} stamped to miss, played (${l.key})`).toEqual([]);
            checked++;
          }
        }
        // Iron Liver's paid miss hits: its stamp is not the miss's.
        if (mark.miss === "paid") {
          const play = o.legal.find((l) => l.action.t === "play" && l.action.card === h.uid);
          expect(play, `${h.name} paid to hit can be played`).toBeDefined();
          const r = st.session().act(play!.key);
          if (!r.ok) throw new Error("refused");
          expect(flat(r.replay.events).some((e) => e.e === "hp" && e.unit.unit === "enemy" && e.delta < 0), `${h.name} paid to hit, played`).toBe(true);
          checked++;
        }
        // Struck symbols place nothing: no legal end of turn spends the card for them.
        if (mark.dead !== "") {
          const spends = o.legal.filter((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.includes(h.uid as CardUid));
          if (!enc.drinking.relief.deadSpendsWild) {
            expect(spends, `${h.name} struck, spent`).toEqual([]);
            checked++;
          }
          for (const l of spends) {
            const s = st.session();
            const r = s.act(l.key);
            if (!r.ok) throw new Error("refused");
            const spent = flat(r.replay.events).find((e) => e.e === "spent");
            const own = spent !== undefined && spent.e === "spent" ? spent.symbols : [];
            for (const dead of h.deadSymbols) expect(own.filter((x) => x === dead).length, `${h.name}'s struck ${dead} spent (${l.key})`).toBeLessThanOrEqual(enc.hand.filter((x) => x.uid !== h.uid && l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.includes(x.uid)).flatMap((x) => x.symbols).filter((x) => x === dead).length);
            // Under Rosa's Tab it is spent as the wild its band shows.
            if (l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 1) expect(own).toEqual(["wild"]);
            checked++;
          }
        }
        // A refused drink cannot be played.
        if (mark.refused) {
          expect(o.legal.some((l) => l.action.t === "play" && l.action.card === h.uid)).toBe(false);
          checked++;
        }
      }
      expect(checked, "a mark to check").toBeGreaterThan(0);
    });
  }
});
