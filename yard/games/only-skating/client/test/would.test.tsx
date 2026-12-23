// What a card would do, shown before it is played (would.ts, num.tsx): over the whole hand of the fights of the game's own
// frames, the numbers a card shows are the numbers after the engine has played it; the page, with a card picked up, writes
// in the place of each number it changes the number it has once the card is played, on the desk and on a phone, and still
// holds the true one; what hangs on a card nobody has seen is told as unknown; a card she cannot play shows nothing. Run
// from yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/would.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions, step } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { UNSURE } from "../num.tsx";
import type { Shape } from "../shape.tsx";
import { VALUE } from "../shape.tsx";
import { ahead, numbersOf, playLooked, played } from "../would.ts";

const engine = client.engine;

/** The fights the game's frames stand in, a hand in each. */
const kept = client.frames
  .scripted()
  .filter((f) => f.save !== null && f.tags.includes("page:fight"))
  .map((f) => ({ id: f.id, state: f.save as GameState }))
  .filter((f) => plays(f.state).length > 0);

function plays(s: GameState): { readonly key: string; readonly card: number; readonly target: number | null }[] {
  return engine.observe(s).legal.flatMap((l) => (l.action.t === "play" ? [{ key: l.key as string, card: l.action.card as number, target: l.action.target as number | null }] : []));
}

/** The fight once the engine has played it, what the card asks answered by the first answer there is. */
function after(s: GameState, key: string): GameState {
  const g = gameForRun(game, s.run);
  const play = legalActions(g, s).find((l) => l.key === key)!;
  let r = step(g, s, play.action);
  while (r.ok && r.state.screen.screen === "encounter" && r.state.screen.enc.pending !== null) r = step(g, r.state, legalActions(g, r.state)[0]!.action);
  if (!r.ok) throw new Error(`${key} is refused`);
  return r.state;
}

/** Every number of `then` that is told, with the one it comes to. */
function told(then: unknown, comes: unknown, at = ""): { readonly at: string; readonly then: unknown; readonly comes: unknown }[] {
  if (then === UNSURE) return [];
  if (typeof then !== "object" || then === null) return [{ at, then, comes }];
  const c = (typeof comes === "object" && comes !== null ? comes : {}) as Record<string, unknown>;
  return [...new Set([...Object.keys(then), ...Object.keys(c)])].flatMap((k) => told((then as Record<string, unknown>)[k], c[k], `${at}/${k}`));
}

describe("a card's numbers before it is played", () => {
  it("are the numbers after it is played, for every play of the hand in every kept fight", () => {
    expect(kept.length).toBeGreaterThanOrEqual(20);
    let [cards, sure, unsure] = [0, 0, 0];
    for (const { id, state } of kept) {
      const was = JSON.stringify(state);
      for (const p of plays(state)) {
        const then = played(state, p.key);
        const comes = numbersOf(engine.observe(after(state, p.key)));
        if (comes === null) {
          expect(then?.foes ?? {}, `${id}: ${p.key} ends the fight`).toEqual({});
          continue;
        }
        const all = told(then, comes);
        expect(all.filter((x) => !Object.is(x.then, x.comes)), `${id}: ${p.key}`).toEqual([]);
        cards++;
        sure += all.length;
        unsure += JSON.stringify(then).split(`"${UNSURE}"`).length - 1;
      }
      expect(JSON.stringify(state), `${id}: the fight itself is left alone`).toBe(was);
    }
    expect(cards).toBeGreaterThan(60);
    // What cannot be known is the exception.
    expect(unsure).toBeLessThan(sure / 20);
  });

  it("are none for a card she cannot play, and for one with a choice of foes until it is over one", () => {
    let asked = 0;
    for (const { state } of kept) {
      const o = engine.observe(state);
      if (o.screen.view !== "encounter") continue;
      for (const c of o.screen.hand.filter((h) => !h.playable)) expect(playLooked(o, c.uid as number, null)).toBeNull();
      for (const c of o.screen.hand) {
        const on = plays(state).filter((p) => p.card === (c.uid as number) && p.target !== null);
        if (on.length < 2) continue;
        asked++;
        expect(playLooked(o, c.uid as number, null)).toBeNull();
        for (const p of on) expect(playLooked(o, c.uid as number, p.target)).toBe(p.key);
      }
    }
    expect(asked).toBeGreaterThan(0);
  });
});

// ---- the page ---------------------------------------------------------------------------------------------------------------

/** The page of a fight at rest, with a card picked up; its hand has been worked out. */
async function page(state: GameState, phone: boolean, card: number | null, motion: "full" | "reduced" = "full"): Promise<string> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant", motion });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  if (card !== null) {
    store.send({ kind: "local", msg: { t: "aim", card } });
    const o = store.getSnapshot().model.obs!;
    const key = playLooked(o, card, null)!;
    ahead.begin(o);
    ahead.first(key);
    while (ahead.read(o, key) === undefined) await new Promise((r) => setTimeout(r, 1));
  }
  const b = phone ? boxFor({ w: 844, h: 390 }, "phone") : boxFor({ w: 1024, h: 768 });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** The numbers a page writes, by the name the page gives each; `would`: with what stands in the place of each. */
const written = (html: string) =>
  new Map([...html.matchAll(/data-value-of="([^"]+)"[^>]*>([^<]*)<\/span>(?:<span aria-hidden="true" data-would="([^"]*)")?/g)].map((m) => [m[1]!, { is: m[2]!, would: m[3] }]));

/** The numbers a card's play can change that the page writes one by one. */
const CARD_CHANGES = (name: string): boolean => [VALUE.energy, VALUE.draw, VALUE.line, VALUE.linePlain, VALUE.grip, VALUE.closing, VALUE.held, VALUE.sand, VALUE.landsThing].includes(name as never) || /^(bar|lands):/.test(name);

describe.each([
  { form: "the desk", phone: false },
  { form: "a phone", phone: true },
])("$form with a card picked up", ({ phone }) => {
  it("writes in each number's place what it is once the card is played, and holds the true one", async () => {
    let changed = 0;
    for (const { id, state } of kept.filter((_, i) => i % 4 === 0)) {
      const rest = written(await page(state, phone, null));
      const one = new Map(plays(state).map((p) => [p.card, plays(state).filter((q) => q.card === p.card)]));
      for (const [card, [p, ...more]] of [...one].slice(0, 4)) {
        if (more.length > 0) continue;
        const looked = await page(state, phone, card);
        const comes = written(await page(after(state, p!.key), phone, null));
        for (const [name, { is, would }] of written(looked)) {
          expect(is, `${id}: ${p!.key}: ${name} is true still`).toBe(rest.get(name)?.is);
          const then = comes.get(name)?.is;
          // On a phone the sum is one cell, told in one piece.
          if (!CARD_CHANGES(name) || then === undefined || would === UNSURE || (phone && (name === VALUE.line || name === VALUE.linePlain))) continue;
          expect(would ?? is, `${id}: ${p!.key}: ${name}`).toBe(then);
          if (would !== undefined) changed++;
        }
      }
    }
    expect(changed).toBeGreaterThan(10);
  });

  it("marks who goes down with it that does not now, a line open or none, and marks nobody at rest", async () => {
    const weak = structuredClone(kept.find((f) => f.id === "fight-first-run")!.state);
    if (weak.screen.screen !== "encounter") throw new Error("no fight");
    weak.screen.enc.enemies[0]!.hp = 1;
    const ollie = weak.screen.enc.piles.hand.map((c) => c.uid as number).at(-1)!;
    const marks = (html: string) => [...html.matchAll(/data-would-fall="(\w+)"/g)].map((m) => m[1]);
    expect(marks(await page(weak, phone, null))).toEqual([]);
    expect(marks(await page(weak, phone, ollie))).toEqual(["true"]);
  });

  // Regression (2026-12-23, four fresh players): the first card of a line said nothing over any foe, and the Block it gives
  // moved nothing on her own plate.
  it("shows what the landing of a first card would be at each foe's feet, and the Block it gives on her plate", async () => {
    const { state } = kept.find((f) => f.id === "fight-first-run")!;
    const now = numbersOf(engine.observe(state))!;
    const comes = (key: string) => Object.keys(played(state, key)?.ends ?? {}).filter((k) => k.startsWith("endTurn:land") && now.ends[k] === undefined);
    const first = plays(state).find((p) => comes(p.key).length > 0 && played(state, p.key)!.block !== now.block)!;
    expect(first, "a first card that gives Block").toBeDefined();
    const looked = await page(state, phone, first.card);
    expect(looked.match(/data-would-land=/g)).toHaveLength(comes(first.key).length);
    expect(looked).toContain(`data-would="${String(played(state, first.key)!.block)}"`);
    expect(await page(state, phone, null)).not.toContain("data-would-land");
  });

  it("comes in over 90 ms, and at once with motion off", async () => {
    const { state } = kept.find((f) => f.id === "fight-first-run")!;
    const card = plays(state)[0]!.card;
    expect(await page(state, phone, card)).toContain("--would-ms:90ms");
    expect(await page(state, phone, card, "reduced")).toContain("--would-ms:0ms");
  });

  it("changes nothing else: at rest no number stands twice", async () => {
    for (const { state } of kept.slice(0, 5)) expect(await page(state, phone, null)).not.toContain("data-would");
  });
});
