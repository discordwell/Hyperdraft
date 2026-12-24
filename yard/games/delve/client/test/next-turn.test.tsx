// Wren's tag is her health as her next turn starts (ADDENDUM-13 item 1, 2026-12-20; LN446: a preview is as accurate as
// the fight). The Mac's browser check of the hosted build: her tag read →70 and the turn ended at 69. The tag drew her
// health once the course fired, before the foes act, and left out the foes' shown hits: there, a shown hit got past
// the Guard the Work left her by 1 (found again below: the Work leaves 9 Guard and the foes' shown hits come to 10).
//
// Held here: on real fights in each act, under every keepsake and a deck of each road, the number the page draws before
// End Turn is her health when her next turn starts wherever every foe that acts shows its move. Where a foe in the dark acts
// it is what is certain (2026-12-24): never less than she has then, and exactly what she has with every hidden move taken
// away. The page draws it with the dark's sign behind it.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CaseId, EncounterView, GameState, Observation, RelicId } from "../../../../packages/core/src/index.ts";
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
import { NEXT_TITLE, darkActing, nextLine } from "../fight.tsx";
import client from "../index.tsx";
import type { DelveState, Laid, Shape } from "../shape.tsx";
import { HERO, VALUE, foeFigure } from "../shape.tsx";
import { INK } from "../skin.tsx";
import { turnOf, waits } from "../turn.tsx";
import { foeFight } from "../../test/helpers/foe-fight.ts";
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

/** The same fight with every move the dark hides lost, so that only what she can see happens. */
function onlySeen(s: GameState, o: Observation): GameState {
  if (s.screen.screen !== "encounter") return s;
  const hidden = new Set((o.screen as EncounterView).enemies.flatMap((e) => (e.intentHidden === true ? [e.uid] : [])));
  return { ...s, screen: { ...s.screen, enc: { ...s.screen.enc, enemies: s.screen.enc.enemies.map((e) => (hidden.has(e.uid) && e.intent !== null ? { ...e, intent: { ...e.intent, hesitate: true } } : e)) } } };
}

/** The foes in the dark that act after the row's Work, as the page counts them. */
const darkAfter = (o: Observation, turn: NonNullable<ReturnType<typeof turnOf>>): number => darkActing((o.screen as EncounterView).enemies, turn.after);

const RELICS = Object.keys(game.content.relics);
/** Every fight of the three acts, in their order, each with its place in it (the keepsake a deck holds there goes by it). */
const CASES = [1, 2, 3].flatMap((act) => Object.values(game.content.cases).filter((x) => x.act === act)).map((c, at) => ({ id: c.id as string, act: c.act, at }));

/** Up to five turns of a fight with deck `d`, the longest row worked each turn: each turn's state, what is seen of it, and its rows. */
function* turnsOf(s0: GameState): Generator<{ readonly s: GameState; readonly o: Observation; readonly t: number; readonly rows: readonly string[] }> {
  let s = s0;
  for (let t = 0; t < 5 && waits(s); t++) {
    const rows = rowsOf(s);
    yield { s, o: observe(game, s), t, rows };
    const r = step(game, s, { t: "endTurn", payload: rows[0] ?? "" });
    if (!r.ok) return;
    s = r.state;
  }
}

describe("Wren's tag before End Turn (ADDENDUM-13 item 1, LN446)", () => {
  // A test a fight, each with its own time: one test over them all ran out of its five minutes on a loaded machine
  // (2026-12-22). What they met is counted together, in the last.
  const met = { held: new Set<string>(), fights: 0, pastGuard: 0, dark: 0 };

  it.each(CASES)("is her health when her next turn starts wherever every foe that acts shows its move: $id, act $act, every deck", ({ id, at }) => {
    const wrong: string[] = [];
    let shown = 0;
    let dark = 0;
    for (const d of DECKS.keys()) {
      const relic = RELICS[(at * DECKS.length + d) % RELICS.length]!;
      for (const { s, o, t, rows } of turnsOf(fight(id, d, [relic], 300 + d)))
        for (const payload of rows) {
          // "forecast": where each card may be put is not asked here, and is most of a turn's work.
          const turn = turnOf(game, s, rowOf(payload) ?? [], "forecast", o);
          if (turn === null) continue;
          const real = nextTurnHp(s, payload);
          if (real === null) continue;
          const where = `deck ${d} ${relic} turn ${t + 1} row "${payload}"`;
          const h = turn.after.hero;
          met.held.add(relic);
          if (darkAfter(o, turn) > 0) {
            dark++;
            if (h.next < real) wrong.push(`${where}: a foe in the dark acts, and the tag's most (${h.next}) is below her health then (${real})`);
            const seen = nextTurnHp(onlySeen(s, o), payload);
            if (seen !== null && h.next !== seen) wrong.push(`${where}: what she can see leaves her ${seen}, and the tag calls ${h.next} certain`);
            continue;
          }
          shown++;
          if (h.block > 0 && h.struck > 0) met.pastGuard++;
          if (h.next !== real) wrong.push(`${where}: the tag says ${h.next}, her next turn starts at ${real} (once the cards activate ${h.hp}, past her Guard ${h.struck})`);
        }
    }
    met.fights++;
    met.dark += dark;
    expect(wrong.slice(0, 10), `${wrong.length} wrong of ${shown + dark}`).toEqual([]);
  });

  it("and those fights reach what they claim: shown hits past the Work's Guard, foes in the dark, every keepsake held", () => {
    expect(met.fights, "every fight above ran (run the file whole)").toBe(CASES.length);
    expect(met.pastGuard).toBeGreaterThan(20);
    expect(met.dark).toBeGreaterThan(50);
    expect(RELICS.filter((r) => !met.held.has(r))).toEqual([]);
  });

  it("draws, where the Work's Guard falls short of the foes' shown hits by 1, the health her next turn starts with, not the health once the course fires", () => {
    // The Mac's →70 and 69, found again on the first fight that gives it: a Work that leaves her Guard one short of the
    // foes' shown hits, every foe's move shown. Any fight may give it: the second Fell fight did until its foes changed.
    const oneShort = (): { readonly s: GameState; readonly row: readonly Laid[]; readonly real: number; readonly once: number } | null => {
      for (const { id } of CASES)
        for (const d of DECKS.keys())
          for (const { s, o, rows } of turnsOf(fight(id, d, ["delve_sunstone"], 300 + d)))
            for (const payload of rows) {
              const row = rowOf(payload) ?? [];
              const turn = turnOf(game, s, row, "forecast", o);
              if (turn === null || turn.after.hero.block === 0 || turn.after.hero.struck !== 1 || darkAfter(o, turn) > 0) continue;
              const real = nextTurnHp(s, payload);
              if (real !== null) return { s, row, real, once: turn.after.hero.hp };
            }
      return null;
    };
    const found = oneShort();
    expect(found, "a row whose Work's Guard a shown hit passes by 1").not.toBeNull();
    const { real, once } = found!;
    expect(real).toBe(once - 1);
    const page = render({ inner: found!.s, row: found!.row });
    expect(page).toContain(`data-value-of="${VALUE.afterHp(HERO)}">${real}<`);
    expect(page).not.toContain(`data-value-of="${VALUE.afterHp(HERO)}">${once}<`);
    expect(page).toContain(`aria-label="${NEXT_TITLE}: ${real} health. `);
    expect(page).toContain(html("The foes' hits take 1."));
  });

  // Regressions (two strangers): "→≤69 I read as lose 1; a foe in the dark took 11" (2026-12-23), and "70 → ?" that "says
  // nothing at all" (2026-12-24). As asked: the number that is certain, and right behind it the sign over the head of who stands in the dark.
  it("draws what is certain and then the dark's own sign where a foe in the dark acts, never the sign alone", () => {
    const wolves = foeFight([{ key: "wolf" }, { key: "wolf" }], ["wall"], { meadow: true, len: 4 });
    // Something certain to go, and nothing: "70 → 64 ?" and "70 → 70 ?".
    for (const [s, harm] of [[{ inner: wolves.s, row: [] }, true], [firstFight(2734, "regular"), false]] as const) {
      const hidden = (observe(game, s.inner).screen as EncounterView).enemies.filter((e) => e.intentHidden === true && !e.justIn);
      expect(hidden.length, "a foe in the dark").toBeGreaterThan(0);
      const page = render(s), from = page.indexOf(`data-value-of="${HERO}.hp"`), plate = page.slice(from, page.indexOf(`data-value-of="${HERO}.maxHp"`, from));
      const { hero } = turnOf(game, s.inner, s.row)!.after;
      expect(hero.next < hero.was).toBe(harm);
      const [number, dark] = plate.split(`data-after-dark="${HERO}"`) as [string, string];
      expect(number.replace(/<[^>]*>/g, "").replace(/^[^>]*>/, "").replace(/<[^>]*$/, "")).toBe(`${hero.was}→${hero.next}`);
      const picture = (at: string): string => /<svg[^]*?<\/svg>/.exec(at)![0].replace(/ (?:width|height|style)="[^"]*"/g, "");
      expect(picture(dark)).toBe(picture(page.split(`data-intent-of="${foeFigure(hidden[0]!.uid as unknown as number)}"`)[1]!));
      // What is certain to go is in the colour of harm, as with no foe in the dark.
      expect(plate).toContain(`data-next-health="${harm ? "harm" : "whole"}"`);
      expect(page).toContain(`aria-label="${NEXT_TITLE}: ${hero.next} health or less. ${html(nextLine(hero, false, hidden.length))}"`);
    }
  });

  it("says at least how much goes, and that the dark may add to it", () => {
    const h = { was: 60, hp: 60, block: 0, snapped: 0, struck: 9, hits: 9, next: 51, kept: 0 }, none = { ...h, struck: 0, hits: 0, next: 60 };
    expect([nextLine(h, false), nextLine(h, false, 1), nextLine(h, false, 2)]).toEqual(["The foes' hits take 9.", ...Array(2).fill("At least 9. What stands in the dark may add to it.")]);
    // What a snap takes in the Work is as certain.
    expect(nextLine({ ...h, hp: 54, snapped: 1, next: 45 }, false, 1)).toBe("At least 15. What stands in the dark may add to it.");
    expect([nextLine(none, false, 1), nextLine({ ...none, hits: 4 }, false, 1)]).toEqual(["No hit you can see comes at you. What stands in the dark may hit you.", "No hit you can see gets through to you. What stands in the dark may hit you."]);
  });

  // Regression (a stranger, 2026-12-24): "I lost 19. The small '→ 51' had said so; I trusted my own sum." As asked: "as large as
  // her health itself, right behind it (70 → 51 read in one glance, desk and phone), in the colour of harm as soon as it falls".
  it("stands right behind her health, as large as it, in the colour of harm as soon as it falls", () => {
    const f = foeFight([{ key: "wolf", hp: 60 }], ["wall"], { meadow: true, lit: true, len: 4 });
    const at = (row: DelveState["row"]) => {
      const page = render({ inner: f.s, row }), from = page.indexOf(`data-value-of="${HERO}.hp"`);
      return page.slice(from, page.indexOf(`data-value-of="${HERO}.maxHp"`, from));
    };
    const { next } = turnOf(game, f.s, [])!.after.hero, bare = at([]);
    expect(next).toBeLessThan(70);
    expect(bare.replace(/<[^>]*>/g, "").replace(/^[^>]*>/, "")).toMatch(new RegExp(`^70→${next}`));
    // It takes the size of the number it stands behind: it sets none of its own.
    expect(bare).toContain('data-next-health="harm"');
    expect(bare).toContain(`color:${INK.rose}`);
    expect(bare).not.toContain("font-size");
    // A wall that takes the blow: nothing falls, and nothing is red.
    const walled = at(rowOf(f.payload)!);
    expect(turnOf(game, f.s, rowOf(f.payload)!)!.after.hero.next).toBe(70);
    expect(walled).not.toContain('data-next-health="harm"');
    expect(walled).not.toContain(INK.rose);
  });

  // Regression (a stranger, 2026-12-23): "Boss: hit of 22, wall of 16, and the sign said I lose 12. The rest was "Snaps
  // back", a tiny 6." As asked: "beside his blow over his head, as large as his blow, as long as this Work will bring it".
  it("draws what a foe snaps back for beside its blow over its head, while the Work as laid brings it", () => {
    const heads = (row: Parameters<typeof foeFight>[1]) => {
      const f = foeFight([{ key: "wolf", hp: 60 }], row, { meadow: true, lit: true, len: 4 });
      const page = render({ inner: f.s, row: rowOf(f.payload) ?? [] });
      const head = page.split(`data-intent-of="${foeFigure(f.foes[0]!)}"`)[1]!.split("</div>")[0]!;
      return { chips: [...head.matchAll(/data-chip-glyph="([^"]*)"(?: data-chip-n="(\d+)")?[^>]*data-chip-times="(\d+)"/g)].map((x) => x.slice(1)), plate: /data-rule="snap"/.test(page) };
    };
    const none = heads([]), blow = none.chips[0]!;
    expect(blow[0]).toBe("hit");
    // Its rule's own sign stands under it from the first turn on (2026-12-24).
    expect(none).toEqual({ chips: [blow], plate: true });
    expect(heads(["pick"])).toEqual({ chips: [blow, ["snap", "6", "1"]], plate: true });
    expect(heads(["pick", "pick"]).chips.at(-1)).toEqual(["snap", "6", "2"]);
    // A wall that stands before the hit stops it.
    expect(heads(["wall", "pick"]).chips.map((c) => c[0])).not.toContain("snap");
  });
});
