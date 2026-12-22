// Wren's tag is her health as her next turn starts (ADDENDUM-13 item 1, 2026-12-20; LN446: a preview is as accurate as
// the fight). The Mac's browser check of the hosted build: her tag read →70 and the turn ended at 69. The tag drew her
// health once the course fired, before the foes act, and left out the foes' shown hits: there, a shown hit got past
// the Guard the Work left her by 1 (found again below: the Work leaves 9 Guard and the foes' shown hits come to 10).
//
// Held here: on real fights in each act, under every keepsake and a deck of each road, the number the page draws before
// End Turn is her health when her next turn starts wherever every foe that acts shows its move, and the most she can
// have where a foe in the dark acts.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CaseId, EncounterView, GameState, RelicId } from "../../../../packages/core/src/index.ts";
import { legalActions, observe, step } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { rowOf } from "../../mechanics/course/row.ts";
import { NEXT_TITLE, darkActing, darkWords, nextLine } from "../fight.tsx";
import client from "../index.tsx";
import type { DelveState, Laid, Shape } from "../shape.tsx";
import { HERO, VALUE } from "../shape.tsx";
import { turnOf, waits } from "../turn.tsx";
import { firstFight } from "./first-fight.tsx";

/** The page a state opens on, at 1440 by 900. */
function render(state: DelveState): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

const html = (s: string): string => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");

/** The starter twice over, and a deck of each road's cards raised once, with a Pick and a Brace among them. */
const STARTER = (game.content as unknown as { readonly starterDeck: readonly string[] }).starterDeck;
const ROADS: readonly (readonly KindKey[])[] = [
  ["wall", "wall", "fold", "rampart", "buttress", "brace", "pick", "turf"],
  ["lamp", "lightroom", "glowworm", "dazzle", "pail", "pick", "mattock", "brace"],
  ["cairn", "cairn", "drive", "waymark", "standing", "pick", "brace", "wall"],
  ["swing", "grain", "hail", "salt", "getbehind", "pick", "brace", "wall"],
  ["split", "shatter", "wedge", "drill", "pick", "brace", "wall", "lamp"],
];
const DECKS = [[...STARTER, ...STARTER].map((c) => ({ card: c as never, upgraded: false, tier: 1 })), ...ROADS.map((ks) => ks.map((k) => ({ card: kindId(k) as never, upgraded: true, tier: 2 })))];

/** A fight on deck `d` holding `relics`, at 90 health, Hard. */
const fight = (caseId: string, d: number, relics: readonly string[], seed: number): GameState =>
  encounterState(game, { caseId: caseId as CaseId, difficulty: "hard", soured: false, deck: DECKS[d]!, relics: relics as RelicId[], flags: [], hp: 90 }, seed);

/** The rows of the turn the pack takes: up to three of the longest, in the pack's order, and none laid. */
function rowsOf(s: GameState): string[] {
  const pays = [...new Set(legalActions(game, s).flatMap((l) => (l.action.t === "endTurn" ? [l.action.payload] : [])))];
  return [...new Set([...[...pays].sort((a, b) => b.length - a.length).slice(0, 3), ...(pays.includes("") ? [""] : [])])];
}

/** Her health as her next turn starts, the row worked by the step itself: 0 when she falls, null when the Work or the foes' turn ends the fight won. */
function nextTurnHp(s: GameState, payload: string): number | null {
  const r = step(game, s, { t: "endTurn", payload });
  if (!r.ok) throw new Error(`the step refused a row the pack takes: ${payload}`);
  const n = r.state;
  if (n.screen.screen === "over") return 0;
  if (n.screen.screen !== "encounter" || n.screen.enc.outcome !== null) return null;
  return n.run.hp;
}

/** The foes in the dark that act after the row's Work, as the page counts them. */
const darkAfter = (s: GameState, row: readonly Laid[]): number => {
  const e = observe(game, s).screen as EncounterView;
  return darkActing(e.enemies, turnOf(game, s, row)?.after ?? null);
};

describe("Wren's tag before End Turn (ADDENDUM-13 item 1, LN446)", () => {
  it("is her health when her next turn starts, on real fights in each act, under every keepsake, wherever every foe that acts shows its move", () => {
    const relics = Object.keys(game.content.relics);
    const wrong: string[] = [];
    const held = new Set<string>();
    let shown = 0;
    let pastGuard = 0;
    let dark = 0;
    let k = 0;
    for (const act of [1, 2, 3])
      for (const c of Object.values(game.content.cases).filter((x) => x.act === act))
        for (const d of DECKS.keys()) {
          const relic = relics[k++ % relics.length]!;
          let s = fight(c.id, d, [relic], 300 + d);
          for (let t = 0; t < 5 && waits(s); t++) {
            const rows = rowsOf(s);
            for (const payload of rows) {
              const row = rowOf(payload) ?? [];
              const turn = turnOf(game, s, row);
              if (turn === null) continue;
              const real = nextTurnHp(s, payload);
              if (real === null) continue;
              const where = `[${c.id}] deck ${d} ${relic} turn ${t + 1} row "${payload}"`;
              const h = turn.after.hero;
              held.add(relic);
              if (darkAfter(s, row) > 0) {
                dark++;
                if (h.next < real) wrong.push(`${where}: a foe in the dark acts, and the tag's most (${h.next}) is below her health then (${real})`);
                continue;
              }
              shown++;
              if (h.block > 0 && h.struck > 0) pastGuard++;
              if (h.next !== real) wrong.push(`${where}: the tag says ${h.next}, her next turn starts at ${real} (once the course fires ${h.hp}, past her Guard ${h.struck})`);
            }
            const r = step(game, s, { t: "endTurn", payload: rows[0] ?? "" });
            if (!r.ok) break;
            s = r.state;
          }
        }
    expect(wrong.slice(0, 10), `${wrong.length} wrong of ${shown + dark}`).toEqual([]);
    // The sweep reaches what it claims: rows where a shown hit gets past the Work's Guard (the tester's), rows with a foe
    // in the dark, and every keepsake held.
    expect(pastGuard).toBeGreaterThan(20);
    expect(dark).toBeGreaterThan(50);
    expect(relics.filter((r) => !held.has(r))).toEqual([]);
  });

  it("draws, where the Work's Guard falls short of the foes' shown hits by 1, the health her next turn starts with, not the health once the course fires", () => {
    // The Mac's →70 and 69, found again on the second Fell fight: a Work that leaves her Guard one short of the foes'
    // shown hits, every foe's move shown.
    let found: { readonly s: GameState; readonly row: readonly Laid[]; readonly real: number; readonly once: number } | null = null;
    for (let d = 0; d < DECKS.length && found === null; d++) {
      let s = fight("delve_fight_2", d, ["delve_sunstone"], 300 + d);
      for (let t = 0; t < 5 && found === null && waits(s); t++) {
        const rows = rowsOf(s);
        for (const payload of rows) {
          const row = rowOf(payload) ?? [];
          const h = turnOf(game, s, row)?.after.hero;
          if (h === undefined || h.block === 0 || h.struck !== 1 || darkAfter(s, row) > 0) continue;
          found = { s, row, real: nextTurnHp(s, payload)!, once: h.hp };
          break;
        }
        const r = step(game, s, { t: "endTurn", payload: rows[0] ?? "" });
        if (!r.ok) break;
        s = r.state;
      }
    }
    expect(found, "a row whose Work's Guard a shown hit passes by 1").not.toBeNull();
    const { real, once } = found!;
    expect(real).toBe(once - 1);
    const page = render({ inner: found!.s, row: found!.row });
    expect(page).toContain(`data-value-of="${VALUE.afterHp(HERO)}">${real}<`);
    expect(page).not.toContain(`data-value-of="${VALUE.afterHp(HERO)}">${once}<`);
    expect(page).toContain(`aria-label="${NEXT_TITLE}: ${real} health. `);
    expect(page).toContain(html("Then the foes' hits take 1 of your health."));
  });

  it("draws the most she can have, marked, where a foe in the dark acts, and says its hits are not counted", () => {
    const s = firstFight(2734, "regular");
    const o = s.inner.screen.screen === "encounter" ? observe(game, s.inner) : null;
    const hidden = (o?.screen as EncounterView).enemies.filter((e) => e.intentHidden === true && !e.justIn).length;
    expect(hidden, "the first fight has a foe in the dark").toBeGreaterThan(0);
    const page = render(s);
    expect(page).toContain(`data-after-most="${HERO}"`);
    expect(page).toContain(`data-after-dark="${HERO}"`);
    expect(page).toContain(`aria-label="${NEXT_TITLE}: at most `);
    expect(page).toContain(html(darkWords(hidden)));
    const h = { hp: 60, block: 0, snapped: 0, struck: 8, hits: 8, next: 52, kept: 0 };
    expect(nextLine(h, 1, false)).toMatch(/^At most 52 health when your next turn starts\./);
    expect(nextLine(h, 0, false)).toMatch(/^52 health when your next turn starts\./);
    expect(nextLine(h, 0, false)).not.toContain("dark");
  });
});
