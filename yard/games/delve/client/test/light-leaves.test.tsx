// The owner, 2026-12-10 (LN87): "Light the Room seemed kind of broken. It didn't disappear sometimes." The fight page
// decided on its own which light leaves its block (table.tsx `faceCover`: every light, on the meadow only), so before
// Work the seam's face said a light laid on the face of the caves or the Old Country covers the seam, though the Work
// moves a Lampstone beside the course in every place since T4 round 3, and Light the Room too since T5 r8 (rule
// course.stands; standing.ts `goesBeside`). The face now reads what stands there after the forecast's own Work
// (`Outcome.onFace`, LN106; yard/notes/delve-why/fix-face-cover.patch), and this test is the patch's
// test-light-leaves.patch on the rules as they stand: LN106 was written while Light the Room kept its block, so it
// covered the meadow's face there; it leaves it now (ask T5-lightroom-leaves), and a Drystone Wall is the thing that
// stays (T7 r9 fight unit, 2026-12-11). Red without the fix: 4 of the 9 (both lights, in the caves and the Old
// Country). Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/light-leaves.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape, Log, LogEntry } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/fights.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { COURSE } from "../../mechanics/types.ts";
import { KINDS, STARTER, kindId } from "../../mechanics/course/kinds.ts";
import { goesBeside } from "../../mechanics/course/standing.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { coverWords } from "../course.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveEvent, DelveState, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";

function render(state: DelveState): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

const html = (s: string): string => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");

/**
 * A fight's first turn with the first hand card made `kind`: the starter's deck, and the card the first hand deals
 * first turned into the one under test, so no rule of the first hand decides whether it is dealt (rule
 * course.first-hand deals Light the Room as any other card, and a Lampstone nowhere it would light nothing).
 */
function withCard(fight: number, kind: KindKey): { readonly s: DelveState; readonly uid: number; readonly face: number } {
  const deck = STARTER.map((k) => ({ card: kindId(k), upgraded: true }));
  const inner = encounterState(game, { caseId: fightId(fight), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 3);
  if (inner.screen.screen !== "encounter") throw new Error(`fight ${fight}: no fight`);
  const uid = inner.screen.enc.piles.hand[0]!.uid;
  const made = { ...inner, run: { ...inner.run, deck: { ...inner.run.deck, [uid]: { ...inner.run.deck[uid]!, card: kindId(kind) } } } };
  const s: DelveState = { inner: made, row: [] };
  const face = engine.observe(s).turn?.course.blocks.find((b) => b.face)?.at;
  if (face === undefined) throw new Error(`fight ${fight}: no seam's face`);
  return { s, uid: uid as unknown as number, face };
}

/** A log's events, depth first. */
const flat = (log: Log<DelveEvent>): DelveEvent[] => log.flatMap((x: LogEntry<DelveEvent>): DelveEvent[] => ("children" in x ? flat(x.children) : [x]));

/**
 * The face's words before Work, with the card laid on it; whether the Work leaves it standing there (it fired the card,
 * and the course's own view does not list it beside the course next turn); and whether it stands there on the next
 * turn. A wall the foes knock down after the Work stood on the face once the Work was done, so the Work's own
 * events say what the face's words promise.
 */
function faceBeforeAndAfter(fight: number, kind: KindKey, name: string): { readonly saysCovers: boolean; readonly stands: boolean; readonly next: boolean } {
  const { s, uid, face } = withCard(fight, kind);
  // Its last block on the face.
  const laid = engine.step(s, KEY.lay(uid, face + 1 - KINDS[kind].width));
  if (!laid.ok) throw new Error(laid.reason);
  const page = render(laid.state);
  const at = page.indexOf(`data-marks-at="${face}"`);
  const saysCovers = at >= 0 && page.slice(at, at + 3000).includes(html(coverWords(name, false)));
  const w = engine.step(laid.state, KEY.work);
  if (!w.ok) throw new Error(w.reason);
  const built = flat(w.log).some((e) => e.e === "mech" && e.by === COURSE && e.ev === "fired" && e.about?.card === uid);
  const after = engine.observe(w.state).turn!.course;
  const moved = after.beside.some((b) => b.uid === uid);
  return { saysCovers, stands: built && !moved, next: after.blocks[face]?.stands?.name === name };
}

describe("a thing laid on the seam's face", () => {
  // Fight 2 is the meadow's, 9 the caves', 16 the Old Country's: each has a seam.
  for (const [fight, place] of [[2, "the meadow"], [9, "the caves"], [16, "the Old Country"]] as const) {
    // A3 r1: whether the pool's Light the Room keeps its block is P-lamplight's (bold B3, LN167 R2's other way), so the
    // face's words are held to what its card says (standing.ts `goesBeside`), whichever it is.
    it(`Light the Room, in ${place}: the face's words before Work agree with what stands on it after Work, as its card says`, () => {
      const r = faceBeforeAndAfter(fight, "lightroom", "Light the Room");
      const leaves = goesBeside(KINDS.lightroom.course, courseTuning(game));
      expect(r.stands, leaves ? "Light the Room goes beside the course after its Work" : "Light the Room keeps its block").toBe(!leaves);
      expect(r.saysCovers).toBe(r.stands);
    });
    it(`a Lampstone, in ${place}: the face's words before Work agree with what stands on it after Work, and it leaves`, () => {
      const r = faceBeforeAndAfter(fight, "lamp", "Lampstone");
      expect(r.stands, "a Lampstone goes beside the course after its Work").toBe(false);
      expect(r.next).toBe(false);
      expect(r.saysCovers).toBe(r.stands);
    });
    it(`a Drystone Wall, in ${place}: the face says before Work that it will cover the seam, and after Work it does`, () => {
      const r = faceBeforeAndAfter(fight, "wall", "Drystone Wall");
      expect(r.stands).toBe(true);
      expect(r.saysCovers).toBe(true);
    });
  }
});
