// From the last blow to the next fight, as a player meets it: what a fight paid is there to press from the fall that wins
// it, on the land it was fought on; no page keeps a press waiting for what still moves; and what the bar counts up to is
// what the engine holds (slice.tsx, going.ts, turn.tsx).

import { describe, expect, it } from "vitest";
import type { ActionKey, Committed, ShellState } from "../../../../packages/shell/src/game.ts";
import { makeBot, seedsOf } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { standing } from "../../test/helpers/road-stops.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { ARM_LANDS, GOES, NAMES, arrives, countAt, dragsTakeNothing, drinks, gaveBy, layerOf, opensAt, opensFor, shownNow } from "../going.ts";
import { lastFoe } from "../land.tsx";
import { NEAR_CSS } from "../near-css.ts";
import { offerLay } from "../offer.ts";
import { picturesOver, route } from "../pages.tsx";
import { HARD } from "../said.ts";
import { stageScene } from "../scene.tsx";
import type { Local, LtEvent, LtObs, LtState, LtView, Model, Shape } from "../shape.tsx";
import { ART, FIG, keptDeck, pageObs } from "../shape.tsx";
import { slice } from "../slice.tsx";
import { LIT } from "../stop.tsx";
import { LEVER, leverPlace } from "../layout.tsx";
import { phoneLeverPlace } from "../phone/fight.tsx";
import LIES from "../rail/lies.json" with { type: "json" };
import { TURNS, TURNS_CSS, turn } from "../turn.tsx";
import { boxAt, drawnAt, scripted } from "./page-at.tsx";

/** The run played by the sim's player to the step that wins its first fight, the states before and after it, and the fight as it began. */
function won(): { readonly step: Committed<Shape>; readonly from: LtState; readonly state: LtState; readonly fight: LtState } {
  const player = enginePlayer(engine, game, makeBot(game, { bot: "greedy" }));
  let s = engine.newRun({ seed: seedsOf("dev", 1)[0]!, difficulty: "regular", variant: null }, engine.profiles.fresh);
  let fight: LtState | null = null;
  for (let n = 0; n < 500; n++)
    for (const key of player.next(s)) {
      const from = s, c = take(s, key);
      s = c.state;
      if (c.step.after.inner.screen.view === "encounter") fight ??= s;
      if (c.step.before.inner.screen.view === "encounter" && c.step.after.inner.screen.view === "reward") return { ...c, from, fight: fight! };
    }
  throw new Error("no fight was won");
}

function take(s: LtState, key: ActionKey): { readonly step: Committed<Shape>; readonly state: LtState } {
  const before = engine.observe(s);
  const r = engine.step(s, key);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  const after = engine.observe(r.state);
  return { step: { key, action: r.action, before, after, shown: engine.shown(r.log, before, after), lines: engine.narrate(r.log, before, after), ended: engine.ended(r.log) }, state: r.state };
}

const events = (log: Committed<Shape>["shown"]): LtEvent[] => log.flatMap((e) => ("block" in e ? events(e.children) : [e as LtEvent]));
const WON = won();
const SHELL = { settings: {} } as ShellState;
/** The fight's view as far as the page's turn reads it: its rows, in what shape they are, and nobody else about. */
const VIEW = { inner: { hp: WON.step.before.inner.run.hp, encounter: null }, riding: { alight: {} } } as unknown as LtView;
/** The page while the winning step plays, once `played` of its events have. */
function pageAfter(played: number): Model {
  const { step } = WON;
  let local: Local = slice.onStep!(step, slice.init());
  for (const event of events(step.shown).slice(0, played)) local = slice.onCue!({ cue: { t: "event", event } } as Parameters<NonNullable<typeof slice.onCue>>[0], local, VIEW);
  return slice.model({ obs: step.after, shown: step.before, view: VIEW, legal: step.after.legal, local, profile: engine.profiles.fresh, shell: SHELL });
}

describe("the last blow", () => {
  const fall = events(WON.step.shown).findLastIndex((e) => e.e === "defeated");

  it("leaves the land it was struck on, with what the fight paid there to press as the foe falls", () => {
    expect(route(pageAfter(fall)).view).toBe("fight");
    const page = pageAfter(fall + 1);
    expect(route(page).view).toBe("reward");
    expect(page.legal.some((l) => (l.key as string).startsWith("takeCard:"))).toBe(true);
    // The train and the ground are the fight's own.
    expect(page.land?.obs).toBe(WON.step.before);
  });

  // Regression (the look at the wagon, 2026-12-23): they were set down on the lowest part of the picture, a boot or a hat, and
  // hung over their own shadows.
  it.each(Object.entries(LIES).flatMap(([kind, row]) => (row.length > 5 ? [kind] : [])))("lays who fell on the ground, the middle of him on his shadow and all of him clear of the lever: %s", (kind) => {
    const stood = engine.present(WON.fight);
    const view = { ...stood, inner: { ...stood.inner, encounter: { ...stood.inner.encounter!, enemies: [] } } };
    const page = { ...pageAfter(fall + 1), land: { obs: WON.step.before, view, fallen: [{ uid: 99, kind }], fell: 99 } } as Model;
    for (const [form, size, lever] of [["desk", { w: 1728, h: 934 }, leverPlace], ["phone", { w: 844, h: 390 }, phoneLeverPlace]] as const) {
      const box = boxAt(size, form);
      const lain = stageScene(page, box, "reward")!.figures.find((f) => f.lies !== undefined)!;
      const { nearer } = lain.lies!;
      const tall = LIES[kind as keyof typeof LIES][4]!;
      expect(lain.art).toContain(kind);
      // The line he lies on goes through him, his lowest part past it.
      if (kind === "yard_bull") expect([Math.abs(lain.lies!.foot) < 0.35, nearer! > 0.2]).toEqual([true, true]);
      const { hub, k } = lever(size);
      expect(lain.feet.y + nearer! * tall * lain.height).toBeLessThanOrEqual(hub.y - LEVER.press * k);
    }
  });

  // Regression (a stranger's look, 2026-12-24): after a boss's last prize the next act's map and its strip stood bare for a
  // quarter of a second before that act's painting came over them.
  it("leaves its land there until the next act's painting is over it, on a desk as on a phone", () => {
    const stood = engine.present(WON.fight);
    const view = { ...stood, inner: { ...stood.inner, encounter: { ...stood.inner.encounter!, enemies: [] } } };
    for (const [form, size] of [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const) {
      const seam = scripted.flatMap(({ id }) => (/^(run|seam)/.test(id) ? [drawnAt(id, size, form)] : [])).find(({ model }) => picturesOver(model).length > 0)!;
      expect(seam, form).toBeDefined();
      const obs = { ...WON.step.before, inner: { ...WON.step.before.inner, run: { ...WON.step.before.inner.run, act: 3 } } };
      const on = (land: boolean, seen = view as LtView | null) => {
        const m = { ...seam.model, before: WON.step.before, ...(land ? { land: { obs, view: seen, fallen: [], fell: null } } : {}) } as unknown as Model;
        return stageScene(m, seam.box, "run")?.scenery as unknown as { readonly page: string; readonly act: number; readonly stands?: 1 } | undefined;
      };
      // She sets off on it as the page goes; covered, it goes, and the chart's own train is behind the painting.
      expect([on(true)?.page, on(true)?.stands], form).toEqual(["fight", undefined]);
      expect(on(false)?.page, form).not.toBe("fight");
      // Where no fight was seen to end there (the page opened again) it is that act's land all the same, not the next one's.
      expect([on(true, null)?.act, on(true, null)?.stands, on(false)?.act], form).toEqual([3, undefined, 1]);
    }
    const takes = take(WON.state, engine.observe(WON.state).legal.find((l) => (l.key as string).startsWith("takeCard:"))!.key as ActionKey);
    expect(slice.onStep!(takes.step, slice.init()).land).toMatchObject({ obs: { inner: { screen: { view: "reward" } } }, view: null });
  });

  // Regression (a stranger's film, 2026-12-24): the Gun Van and the Mail Engine went to half their size as they turned over.
  it("lets a wide one lie as large as it stood where the page has the room, off the tickets and whole on the page", () => {
    const stood = engine.present(WON.fight);
    const view = { ...stood, inner: { ...stood.inner, encounter: { ...stood.inner.encounter!, enemies: [] } } };
    const { screen } = WON.step.before.inner;
    const hard = { ...WON.step.before, inner: { ...WON.step.before.inner, screen: { ...screen, case: { ...(screen as Extract<typeof screen, { view: "encounter" }>).case, id: [...HARD][0]! } } } } as LtObs;
    for (const [form, size] of [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const)
      for (const kind of ["gun_car", "mail_engine", "cold_front"] as const) {
        const box = boxAt(size, form);
        const pageOf = (obs: LtObs) => ({ ...pageAfter(fall + 1), land: { obs, view, fallen: [{ uid: 99, kind }], fell: 99 } }) as Model;
        const page = pageOf(WON.step.before);
        const at = (m: Model) => {
          const lain = stageScene(m, box, "reward")!.figures.find((f) => f.lies !== undefined)!;
          const { from, to } = lain.lies!, tall = LIES[kind][4]!, way = lain.faces === "left" ? 1 : -1;
          const ends = [from, to].map((x) => lain.feet.x + way * x * tall * lain.height);
          return { height: lain.height, left: Math.min(...ends), right: Math.max(...ends) };
        };
        const { height, left, right } = at(page);
        const { screen: pays } = pageObs(page)!.inner;
        const row = offerLay(box, 0, { tickets: pays.view === "reward" && pays.choice.choice === "card" ? pays.choice.options.length : 0 }).tickets.at(-1)!;
        expect(left, `${kind}, ${form}`).toBeGreaterThan(row.x + row.w);
        expect(right, `${kind}, ${form}`).toBeLessThanOrEqual(size.w);
        if (form === "desk") expect(height / lastFoe(page, box).foe!.height, kind).toBeGreaterThan(0.9);
        // Beside three fittings there is less.
        if (kind === "gun_car") expect(at(pageOf(hard)).height, form).toBeLessThan(0.85 * height);
      }
  });

  // Regression (a film of a won fight, 2026-12-23): only the last foe of a fight came up out of the blow that felled him,
  // stood with nothing left, and fell then: his fall has her train begin to run free too, and so kept a moment of its own.
  it("takes him down as it takes any other, and her train runs free from then on", () => {
    const { step, from } = WON;
    const { cues: laid } = layoutReplay<Shape>(engine.present(from), { shown: step.shown, panels: [] }, { engine, cues, obs: step.after, before: step.before, timing: { level: "light", reach: () => 0, going: (_who, _how, kill) => 400 + (kill ?? 0) } }, "normal");
    const falls = laid.filter((c) => c.beats.some((b) => b.beat === "defeat"));
    expect(falls.length).toBeGreaterThan(0);
    for (const c of falls) expect(c.beats.map((b) => b.beat)).toContain("hit");
    expect(falls.at(-1)!.beats).toContainEqual(expect.objectContaining({ beat: "scenery", cue: "won" }));
  });

  it("holds the page for nothing: no beat after the fall waits for him to be gone", () => {
    const at = { view: VIEW, obs: WON.step.after, before: WON.step.before };
    const after = events(WON.step.shown).slice(fall + 1).flatMap((event) => cues.beats({ t: "event", event } as Parameters<typeof cues.beats>[0], at));
    expect(after.filter((b) => b.beat === "cut" || b.beat === "hold")).toEqual([]);
  });

  it("is followed by the open land for a moment, and then by what it paid, 1.2 s after it and half of that at Fast", () => {
    // The page turns 160 to 300 ms after the blow lands, by how heavy he is.
    const first = 200 + GOES.after + GOES.rises;
    expect(first).toBeGreaterThan(1150);
    expect(first).toBeLessThanOrEqual(1250);
    // All of it is there a moment later.
    expect(2 * GOES.apart).toBeLessThanOrEqual(120);
    // The hand is down and the ground clear long before.
    expect(TURNS.won).toBeLessThanOrEqual(GOES.after - 200);
  });

  it("keeps nobody waiting: any press or key brings the offer at once, and only while it is still to come", () => {
    const page = new EventTarget();
    const moves = [120, 120, 120].map((currentTime) => ({ currentTime }) as { currentTime: number });
    opensAt(moves, 700, page);
    page.dispatchEvent(new Event("pointerdown"));
    expect(moves.map((x) => x.currentTime)).toEqual([700, 700, 700]);
    page.dispatchEvent(new Event("keydown"));
    expect(moves[0]!.currentTime).toBe(700);
    // Pressing on in the same place takes none of what it brought: the second quick press there does nothing.
    const click = (x: number): boolean => page.dispatchEvent(Object.assign(new Event("click", { cancelable: true }), { clientX: x, clientY: 500, detail: 1 }));
    expect([click(600), click(602), click(601)]).toEqual([true, false, true]);
    const come = [{ currentTime: 900 }];
    opensAt(come, 700, page);
    page.dispatchEvent(new Event("keydown"));
    expect(come[0]!.currentTime).toBe(900);
  });
});

describe("the way to a fight", () => {
  // Regression (a film, 2026-12-23): the train that stood loaded over the chart was another train, bare, in the frame the fight
  // opened in. What stands on it is put off as she rolls there (rail/unload.ts), so the fight opens on the train that came.
  it("is run with the train the fight opens on: what stood on its carriages is put off as she sets out", () => {
    const box = boxFor({ w: 1728, h: 934 }, "desk", true);
    if (!box.ok) throw new Error("no box");
    const cars = (obs: LtObs, from: LtObs): readonly string[] => stageScene({ obs, shown: from, before: from, view: null, legal: [], shell: SHELL } as unknown as Model, box.box, "run")!.figures.filter((f) => String(f.id).startsWith("car:")).map((f) => f.art);
    // Her first fight won with a card left on her front carriage: one is laid, coupled as the turn ends, and the foes, a
    // scratch from falling, are struck.
    // (No player of the sim's goes here: what it leaves on her train, and which way it goes, changes with what it learns.)
    let won: { readonly step: Committed<Shape>; readonly state: LtState } = { ...WON, state: structuredClone(WON.fight) };
    if (won.state.inner.screen.screen === "encounter") for (const e of won.state.inner.screen.enc.enemies) e.hp = 1;
    for (const does of ["lay:", "endTurn:", "play:", "play:", "play:"]) {
      const key = engine.observe(won.state).legal.find((l) => (l.key as string).startsWith(does))?.key;
      if (key !== undefined) won = take(won.state, key as ActionKey);
    }
    expect(won.step.after.inner.screen.view).toBe("reward");
    // On to the next, by what the pages between them offer: a way to a fight where there is one, else the first not tried yet.
    const loaded = (c: { readonly step: Committed<Shape> }): boolean => cars(c.step.before, c.step.before).some((art) => art !== ART.flat);
    const setsOut = (c: { readonly step: Committed<Shape> }): boolean => c.step.before.inner.screen.view === "board" && c.step.after.inner.screen.view === "encounter";
    const goesOn = (from: LtState, left: number): { readonly step: Committed<Shape>; readonly state: LtState } | null => {
      const ways = engine.observe(from).legal.map((l) => take(from, l.key as ActionKey));
      const way = ways.find((w) => setsOut(w) && loaded(w));
      if (way !== undefined || left === 0) return way ?? null;
      for (const w of ways) {
        const found = w.step.after.inner.screen.view === "encounter" || w.step.after.inner.screen.view === w.step.before.inner.screen.view ? null : goesOn(w.state, left - 1);
        if (found !== null) return found;
      }
      return null;
    };
    const c = goesOn(won.state, 5)!;
    expect(c, "a way to the next fight with a loaded train").not.toBeNull();
    const { before, after } = c.step;
    expect(cars(after, before)).toEqual(cars(before, before).map(() => ART.flat));
  });
});

describe("a run lost", () => {
  it("ends on the land it was lost on, her train still on its line and nobody beside it", () => {
    // The first fight, with one health left and every turn ended as it comes.
    let s = structuredClone(WON.fight);
    s.inner.run.hp = 1;
    let c = take(s, "endTurn:" as ActionKey);
    for (let n = 0; n < 9 && c.step.after.inner.screen.view === "encounter"; n++) {
      s = c.state;
      c = take(s, "endTurn:" as ActionKey);
    }
    const { step } = c;
    expect(step.after.inner.screen).toMatchObject({ view: "over", result: "lost" });
    const fought = engine.present(s);
    const local = events(step.shown).reduce((l: Local, event) => slice.onCue!({ cue: { t: "event", event } } as Parameters<NonNullable<typeof slice.onCue>>[0], l, fought), slice.onStep!(step, slice.init()));
    const page = slice.model({ obs: step.after, shown: null, view: null, legal: step.after.legal, local, profile: engine.profiles.fresh, shell: SHELL });
    const box = boxFor({ w: 1728, h: 934 }, "desk", true);
    if (!box.ok) throw new Error("no box");
    const ids = stageScene(page, box.box, "ending")!.figures.map((f) => String(f.id));
    expect(ids).toContain(FIG.engine);
    expect(ids.filter((id) => fought.inner.encounter!.enemies.some((e) => FIG.foe(e.uid as unknown as number) === id))).toEqual([]);
  });
});

describe("what is taken", () => {
  const offered = WON.step.after.legal.find((l) => (l.key as string).startsWith("takeCard:"))!;
  const { step } = take(WON.state, offered.key as ActionKey);

  // Regression (a film, 2026-12-23): a stop pressed about a second after the card was taken went nowhere: the taking was
  // played like a foe's turn, after which the shell takes no press for a moment.
  it("is the player's own step, so that the next press is taken at once", () => {
    const own = (l: { readonly action: Parameters<typeof engine.own>[0] }): boolean => engine.own(l.action);
    expect(WON.step.after.legal.length).toBeGreaterThan(3);
    expect(WON.step.after.legal.filter((l) => !own(l)).map((l) => l.key)).toEqual([]);
    // The way on is not: it brings foes, and what the page shows then is theirs.
    const stops = step.after.legal.filter((l) => (l.key as string).startsWith("travel:"));
    expect(stops.length).toBeGreaterThan(0);
    expect(stops.filter(own)).toEqual([]);
  });

  it("is counted by the bar once it is there, as the engine counts it, and not before", () => {
    const [was, now] = [keptDeck(step.before.inner.run.deck).length, keptDeck(step.after.inner.run.deck).length];
    expect(gaveBy(step.before.inner, step.after.inner).cards).toHaveLength(1);
    expect(now).toBe(was + 1);
    const count = { from: was, to: now, at: GOES.flies, ms: 0 };
    expect(countAt(count, 0)).toBe(was);
    expect(countAt(count, GOES.flies)).toBe(now);
    // Money runs up to what she has, and never past it.
    const paid = { from: 40, to: 63, at: 100, ms: 200 };
    expect([0, 100, 200, 300, 9000].map((t) => countAt(paid, t))).toEqual([40, 40, 52, 63, 63]);
  });

  // Regression (a film, 2026-12-23): the bar rose to 75 as she drank at a station, fell back to 49 with the page and rose again.
  it("never sends her health back once the bar has shown it", () => {
    const at = (o: LtObs, hp: number): LtObs => ({ ...o, inner: { ...o.inner, run: { ...o.inner.run, hp } } });
    const [thirsty, drunk] = [at(step.after, 49), at(step.after, 75)];
    const bar = (obs: LtObs, before: LtObs, hp: number, clock: number): number => shownNow({ obs, before, shell: SHELL } as unknown as Model, { gold: 0, hp, deck: 0 }, 1, clock).n.hp;
    // She drinks on the page the stop was pressed on: the play moves the number there. Then the page goes.
    const seen = [bar(thirsty, thirsty, 49, 0), bar(thirsty, thirsty, 75, 300), ...[600, 700, 900, 1400].map((t) => bar(drunk, thirsty, 75, t))];
    expect(seen).toEqual([49, 75, 75, 75, 75, 75]);
  });

  // Regression (a film, 2026-12-23): a drink's 26 stood in the bar with the press, before any of it had got there.
  it("is counted into her health once, as it gets to the bar, from the press of a drink on", () => {
    const water: LtState = { inner: standing("water", { hp: 49 }), seam: [] };
    const drink = engine.observe(water).legal.find((l) => (l.key as string).startsWith("offDuty:rest"))!;
    const { before: thirsty, after: drunk } = take(water, drink.key).step;
    expect([thirsty.inner.run.hp, drunk.inner.run.hp]).toEqual([49, 75]);
    // Regression (a film, 2026-12-23): it was looked for within one day, which a drink ends, and no water fell.
    expect(drinks(thirsty.inner, drunk.inner)).toBe(true);
    const bar = (m: Partial<Model>, hp: number, clock: number): number => shownNow({ shell: SHELL, ...m } as Model, { gold: 0, hp, deck: 0 }, 1, clock).n.hp;
    const lands = GOES.comes + GOES.behind;
    const seen = [bar({ obs: thirsty }, 49, 0), bar({ obs: drunk, shown: thirsty, before: thirsty }, 49, 10), ...[60, lands, 400 + lands].map((t) => bar({ obs: drunk, shown: thirsty, before: thirsty }, 75, 10 + t)), bar({ obs: drunk, before: thirsty }, 75, 900 + lands)];
    expect(seen).toEqual([49, 49, 49, 49, 75, 75]);
  });

  // Regression (a film, 2026-12-23): a press where the last foe had stood took a card that was not on the page yet.
  it("takes no press before it is seen, and none waits longer than that", () => {
    for (const waits of [0, GOES.clears, GOES.after])
      for (const along of [false, true])
        for (const i of [0, 1, 2]) {
          const { delay, duration, seen } = arrives(i, { along, waits }, 1);
          // Whole at three tenths of its way (going.ts `useComes`).
          expect(seen).toBeGreaterThanOrEqual(delay + 0.3 * duration);
          expect(seen - waits).toBeLessThanOrEqual(300);
        }
  });

  it("is gone from the page with the press, whatever the step has still to play", () => {
    const local = slice.onStep!(step, slice.init());
    const page = slice.model({ obs: step.after, shown: step.before, view: null, legal: step.after.legal, local, profile: engine.profiles.fresh, shell: SHELL });
    expect(pageObs(page)).toBe(step.after);
  });
});

describe("a card still being dragged as the last foe falls", () => {
  // Regression: it was let go over the first of the cards the fight paid, and took it.
  const at = (type: string, x: number, y: number): Event => Object.assign(new Event(type, { cancelable: true }), { clientX: x, clientY: y });
  it("takes none of the cards the fight paid, and the press after it takes one", () => {
    const page = new EventTarget();
    dragsTakeNothing(page, page);
    const press = (from: [number, number], to: [number, number]): boolean => {
      page.dispatchEvent(at("pointerdown", ...from));
      page.dispatchEvent(at("pointerup", ...to));
      return page.dispatchEvent(at("click", ...to));
    };
    expect(press([450, 822], [620, 540])).toBe(false);
    expect(press([620, 540], [622, 543])).toBe(true);
  });
});

describe("the page that goes", () => {
  // Regression (the shell's turn.ts, 2026-12-23): the shell names both ends as `data-turn-…` once the page that goes has been
  // kept, and the fight's ground, hand and lever, named by those, went as one picture with the land.
  it("has its pieces named while the shell keeps it, not after, but for the lever, which stands on the page that comes too", () => {
    const named = TURNS_CSS.split("\n").filter((rule) => rule.includes("view-transition-name"));
    const stays = 'html[data-turn-from="fight"][data-turn-to="reward"] [data-region="lever"]';
    expect(named.filter((rule) => rule.startsWith(stays))).toHaveLength(1);
    const goes = named.filter((rule) => !rule.startsWith(stays));
    expect(goes).toHaveLength(6);
    for (const rule of goes) for (const on of rule.slice(0, rule.indexOf("{")).split(",")) expect(on).toMatch(/^ ?html\[data-goes-from\b/);
  });
});

// Regression (a film of a first run, 2026-12-24): the car a fight's pay lies on, its cards and KEEP ROLLING were gone in one
// picture, for the shell had put the land and the page in one box, and the page left was laid under both.
describe("the page that rolls away", () => {
  type Box = { readonly name: string; parentElement: Box | null; contains(x: Box | null): boolean };
  const box = (name: string, ...children: Box[]): Box => {
    const b: Box = { name, parentElement: null, contains: (x) => x === b || children.some((c) => c.contains(x)) };
    for (const c of children) c.parentElement = b;
    return b;
  };
  it("lies over the land and under the page that comes, in whatever boxes the shell has them", () => {
    for (const framed of [true, false]) {
      const [land, bar] = [box("land"), box("bar")];
      const parts = [box("stage", land), box("page", box("inner", bar))];
      const app = box("app", ...(framed ? [box("under", ...parts)] : parts), box("corner"));
      expect(layerOf(bar, app, land)?.name, `framed: ${framed}`).toBe("page");
    }
    const [bar, page] = [box("bar"), "page"];
    const app = box("app", box(page, bar));
    expect(layerOf(bar, app, null)?.name).toBe(page);
  });
});

describe("the page she leaves by the lever", () => {
  // Regression (the look at the wagon, 2026-12-23): the chart was over the lever before the arm had come to its stop.
  it("shows the arm at its stop before the chart comes over it, and has the chart whole no later than ever", () => {
    const [pulled, pressed] = [opensFor(true), opensFor(false)];
    expect(pulled.waits).toBeGreaterThanOrEqual(GOES.pulls * ARM_LANDS);
    expect(pressed.waits).toBe(0);
    for (const x of [pulled, pressed]) expect(x.waits + x.ms).toBe(GOES.opens);
  });

  // Regression (the same look): what she left lit up again as she left it. The copy that goes keeps none of a control's names.
  it("keeps dim what she leaves: no rule that dims it reads a name the copy of the page is without", () => {
    const dims = `${LIT}${NEAR_CSS}`.split("\n").filter((rule) => /^\[[^{]*data-(leaves|dropped)\b/.test(rule));
    expect(dims.length).toBeGreaterThan(2);
    for (const rule of dims) for (const name of NAMES) expect(rule.slice(0, rule.indexOf("{")), name).not.toMatch(new RegExp(`\\[${name}[\\]=]`));
  });
});

describe("a second press", () => {
  it("lands on the chart from its first frame: no page that gives way to it is kept over it", () => {
    for (const from of ["reward", "run:stop", "service:fence", "service:study", "rest"]) expect(turn(from, "run"), from).toBeNull();
  });
});

describe("on a phone, where what has just come up takes no press for 0.6 s", () => {
  // Regression (played, 2026-12-23): the offer waited as well as SKIP, and a card tapped as it came was tapped in vain.
  it.each([["reward", "takeCard:"], ["reward-relic", "takeRelic:"]])("takes what is offered from its first frame, and SKIP or LEAVE not before: %s", (frame, take) => {
    const { markup } = drawnAt(frame, { w: 844, h: 390 }, "phone", "touch");
    const controls = controlsIn(markup);
    const [offered, ways] = [controls.filter((c) => c.key.startsWith(take)), controls.filter((c) => /^(skipCard|leaveRelic)/.test(c.key))];
    expect(offered.length).toBeGreaterThan(1);
    expect(offered.map((c) => c.atOnce)).toEqual(offered.map(() => true));
    expect(ways.map((c) => c.atOnce)).toEqual([false]);
  });
});

/** The page's controls by the action each sends, and whether the shell lets it take a press at once (`data-at-once` on it or on what it stands in). */
function controlsIn(markup: string): readonly { readonly key: string; readonly atOnce: boolean }[] {
  const open: boolean[] = [];
  const found: { key: string; atOnce: boolean }[] = [];
  for (const [tag, end, name] of markup.matchAll(/<(\/?)([a-zA-Z][\w-]*)[^>]*>/g)) {
    if (end === "/") {
      open.pop();
      continue;
    }
    const atOnce = open.at(-1) === true || tag.includes(" data-at-once=");
    const key = / data-action-key="([^"]*)"/.exec(tag)?.[1];
    if (key !== undefined) found.push({ key, atOnce });
    if (!tag.endsWith("/>") && !/^(img|br|hr|input|link|meta)$/.test(name!)) open.push(atOnce);
  }
  return found;
}
