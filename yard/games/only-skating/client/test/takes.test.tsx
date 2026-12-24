// What is picked up shows where it can go (takes.tsx; the owner, 2026-12-24, of every game in which something is carried):
// over every thing of the fight that can be picked up, a card of the hand and her line, on the desk and on a phone, every
// place that takes it is marked and none that refuses it is; the place it is over has the thicker line, and one that
// matters more has the other ink; let go anywhere else it goes home; and what the card in the air says is what the engine
// comes to. What takes it is asked of the engine's own list of actions, never of the page. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/takes.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { dropUnder, drags } from "../../../../packages/shell/src/ui/drag.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { STARTER, fight as fightKey } from "../../content/keys.ts";
import { edit, fightOf, read } from "../../test/helpers/fight.ts";
import { REFUSES } from "../chipper.tsx";
import { Fight, OverStage, cardGoes, cardMeets, playsOf } from "../fight.tsx";
import client from "../index.tsx";
import { sizeOver, takesEdge, takesPlate } from "../takes.tsx";
import { LINE_UID } from "../line.tsx";
import type { Shape } from "../shape.tsx";
import { CONTROL, DROP, END, ZONE, mechOf } from "../shape.tsx";
import { ahead, playLooked } from "../would.ts";
import { handUid, lay, lineData } from "./pack.tsx";

const engine = client.engine;
const SIZES = [[1728, 934], [844, 390]] as const;

/** The page a state draws, settled; `aim`: the card picked up by a click, a tap or a key. */
function page(state: GameState, [w, h]: readonly [number, number], aim: number | null = null): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  if (aim !== null) store.send({ kind: "local", msg: { t: "aim", card: aim } });
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}
/** The page with a thing in the air over a place, or over none. */
function carried(state: GameState, size: readonly [number, number], uid: number, over: string | null): string {
  drags.set({ uid, from: uid === LINE_UID ? ZONE.line : ZONE.hand, x: 600, y: 300, grab: { x: 60, y: 80 }, w: 120, h: 160, over });
  try {
    return page(state, size);
  } finally {
    drags.set(null);
  }
}
/** What the play of a card would come to is worked out, as it is on the page before the pointer has got anywhere. */
async function workedOut(s: GameState, uid: number): Promise<void> {
  const o = engine.observe(s), key = playLooked(o, uid, null)!;
  ahead.begin(o);
  ahead.first(key);
  while (ahead.read(o, key) === undefined) await new Promise((r) => setTimeout(r, 1));
}
const tags = (markup: string, attr: string): { readonly tag: string; readonly value: string }[] => [...markup.matchAll(new RegExp(`<[a-zA-Z][^>]*\\s${attr}="([^"]*)"[^>]*>`, "g"))].map((m) => ({ tag: m[0], value: m[1]! }));
type Mark = { readonly place: string; readonly over: boolean; readonly strong: boolean };
const marks = (markup: string): Mark[] => tags(markup, "data-takes").map(({ tag, value }) => ({ place: value, over: tag.includes(" data-takes-over="), strong: tag.includes(" data-takes-strong=") })).sort((a, b) => a.place.localeCompare(b.place));

/** Where a thing is let go, by the page's names, and the mark that place has. A card for nobody of theirs is let go anywhere on the stage, and lies at the end of her line, among her Styles, or on herself. */
type Place = { readonly drop: string; readonly mark: string };
/** Every place that takes it, by the engine's own list of what can be done now. */
function takenBy(s: GameState, uid: number): Place[] {
  const o = engine.observe(s), card = o.screen.view === "encounter" ? o.screen.hand.find((h) => (h.uid as number) === uid) : undefined;
  const lies = card?.type === "habit" ? ZONE.inPlay : card !== undefined && lineData(card.card as CardKey) !== null ? ZONE.line : DROP.stage;
  const places = engine.legal(o).flatMap((l): Place[] => {
    const key = l.key as string;
    if (uid === LINE_UID) return key === (END.thing as string) ? [{ drop: DROP.thing, mark: DROP.thing }] : key.startsWith("endTurn:land:") ? [{ drop: DROP.foe(Number(key.split(":")[2])), mark: DROP.foe(Number(key.split(":")[2])) }] : [];
    if (key === `mech:line:feed:${uid}`) return [{ drop: DROP.chipper, mark: DROP.chipper }];
    if (l.action.t !== "play" || (l.action.card as number) !== uid) return [];
    return l.action.target === null ? [{ drop: DROP.stage, mark: lies }] : [{ drop: DROP.foe(l.action.target as number), mark: DROP.foe(l.action.target as number) }];
  });
  return places.sort((a, b) => a.mark.localeCompare(b.mark));
}
/** Everything of a fight that can be picked up: each card of the hand, and her line with something in it. */
const things = (s: GameState): number[] => [...read(game, s).enc.piles.hand.map((h) => h.uid as number), LINE_UID].filter((uid) => takenBy(s, uid).length > 0);

const kept = (id: string): GameState => client.frames.scripted().find((f) => f.id === id)!.save as GameState;
const withChipper = (): GameState => lay(fightOf(game, fightKey("a1-first-boots"), [...STARTER, "kickflip"], { parts: ["wood_chipper"] }), ["kickflip", "brace", "ollie", "ollie"], ["ollie"]);
const FIGHTS: Readonly<Record<string, () => GameState>> = { fight: () => kept("fight"), "fight-line": () => kept("fight-line"), "fight-hand-10": () => kept("fight-hand-10"), "the Wood Chipper": withChipper, "one nobody can touch": () => guarded(), "one nobody can touch and one more": () => guarded(true) };

/** Suet's pots, where the big one takes neither a card nor a landing; `alone`: with one other left beside him. */
const guarded = (alone = false): GameState => {
  const s = lay(fightOf(game, fightKey("a2-pots"), [...STARTER, "stomp"]), ["stomp", "brace", "ollie"], ["ollie"]);
  return alone ? edit(game, s, (es) => void (es.enc.enemies = es.enc.enemies.slice(0, 2))) : s;
};

/** A fight of several with a card of the hand that is for one of them. */
const aimed = (): GameState => lay(fightOf(game, fightKey("a1-first-boots"), [...STARTER, "stomp"]), ["stomp", "ollie", "brace"], ["ollie"]);

afterEach(() => drags.set(null));

describe("a thing picked up in a fight", () => {
  /** Every place that takes it is marked, whichever way it was picked up, and no other is; over one of them that one shines and no other does. */
  const holds = (s: GameState, uid: number, size: readonly [number, number], what: string): void => {
    const places = takenBy(s, uid), all = places.map((p) => p.mark);
    const held = carried(s, size, uid, null);
    expect(marks(held).map((m) => m.place), `${what}: in the air`).toEqual(all);
    expect(marks(held).filter((m) => m.over), `${what}: over none`).toEqual([]);
    if (uid !== LINE_UID) expect(marks(page(s, size, uid)).map((m) => m.place), `${what}: picked up by a click`).toEqual(all);
    for (const p of places) expect(marks(carried(s, size, uid, p.drop)).filter((m) => m.over).map((m) => m.place), `${what}: over ${p.drop}`).toEqual([p.mark]);
  };

  for (const [id, make] of Object.entries(FIGHTS)) {
    it.each(SIZES)(`marks every place that takes it and no other: ${id}, at %i by %i`, (...size) => {
      const s = make();
      expect(marks(page(s, size)), "with nothing held").toEqual([]);
      expect(things(s).length).toBeGreaterThan(0);
      for (const uid of things(s)) holds(s, uid, size, `${id} ${uid}`);
    }, 60_000);
  }

  it.each(SIZES)("marks each foe a card is for, and nothing of hers, at %i by %i", (...size) => {
    const s = aimed(), uid = handUid(s, "stomp"), foes = read(game, s).enc.enemies.map((e) => DROP.foe(e.uid as number)).sort();
    expect(foes.length).toBeGreaterThan(1);
    expect(takenBy(s, uid).map((p) => p.mark)).toEqual(foes);
    holds(s, uid, size, "Stomp");
    // Let go over the open stage it is for nobody: nothing shines, and it goes home.
    expect(marks(carried(s, size, uid, DROP.stage)).filter((m) => m.over)).toEqual([]);
  });

  // Regression (tried on the page, 2026-12-24): with one foe left that Stomp is for, let go on the one beside him whom nobody can touch it went past him to the other.
  it("a card let go on one who does not take it goes home, though the stage behind him would take it for another", () => {
    const s = guarded(true), o = engine.observe(s), uid = handUid(s, "stomp"), plays = playsOf(engine.legal(o), uid), [big, small] = read(game, s).enc.enemies.map((e) => DROP.foe(e.uid as number)) as [string, string];
    expect(takenBy(s, uid).map((p) => p.drop)).toEqual([small]);
    const rect = (x: number) => ({ x, y: 0, w: 200, h: 400 }), places = [{ name: DROP.stage, rect: { x: 0, y: 0, w: 1000, h: 500 } }, { name: big, rect: rect(300) }, { name: small, rect: rect(700) }];
    const goes = (x: number): string | null => cardGoes(plays, false, dropUnder(places.filter((p) => cardMeets(plays, p.name)), x, 200));
    expect([goes(400), goes(800), goes(100)]).toEqual([null, small, small]);
  });

  // Regression (tried on the page, 2026-12-24): Stomp held over one of them said nothing on anybody's bar of what it lands, and lay over all of him.
  it.each(SIZES)("a card that lands her line itself says on each one's bar what it leaves him with, before it is over any and over one, at %i by %i", async (...size) => {
    const s = edit(game, aimed(), (es) => void (es.enc.enemies[0]!.hp = 1)), uid = handUid(s, "stomp"), foes = read(game, s).enc.enemies.map((e) => ({ uid: e.uid as number, hp: e.hp }));
    const o = engine.observe(s), after = new Map(foes.map((f) => {
      const r = engine.step(s, engine.legal(o).find((l) => l.action.t === "play" && (l.action.card as number) === uid && (l.action.target as number | null) === f.uid)!.key);
      if (!r.ok) throw new Error(r.reason);
      return [f.uid, new Map(read(game, r.state).enc.enemies.map((e) => [e.uid as number, e.hp]))] as const;
    }));
    ahead.begin(o);
    while (foes.some((f) => ahead.read(o, playLooked(o, uid, f.uid)!) === undefined)) await new Promise((r) => setTimeout(r, 1));
    /** Each one's bar, by where his plate stands on the page: what is left on it, where the page says that. */
    const bars = (m: string): (string | null)[] => m.split(/(?= data-plate-of="e)/).slice(1).map((part) => /data-scrape="([^"]*)"/.exec(part)?.[1] ?? null);
    const [first, second] = foes as [(typeof foes)[0], (typeof foes)[0]];
    expect(after.get(first.uid)!.has(first.uid)).toBe(false);
    expect(after.get(second.uid)!.get(second.uid)).toBeLessThan(second.hp);
    const air = carried(s, size, uid, null);
    expect(bars(air)).toEqual(foes.map((f) => String(after.get(f.uid)!.get(f.uid) ?? 0)));
    expect(marks(air).map((m) => m.strong)).toEqual(foes.map((f) => !after.get(f.uid)!.has(f.uid)));
    const over = carried(s, size, uid, DROP.foe(second.uid));
    expect(bars(over)[1]).toBe(String(after.get(second.uid)!.get(second.uid)));
    expect(tags(over, "data-comes-to").map((t) => t.value)).toContain(`line:${second.hp - after.get(second.uid)!.get(second.uid)!}`);
  });

  it("marks a place that matters more in the other ink: the last of her energy, or a landing that puts one down", async () => {
    const s = withChipper(), o = engine.observe(s), uid = handUid(s, "brace");
    if (o.screen.view !== "encounter") throw new Error("no fight");
    const cost = o.screen.hand.find((h) => (h.uid as number) === uid)!.cost as number;
    expect(cost).toBeGreaterThan(0);
    const strong = async (left: number): Promise<boolean> => {
      const has = edit(game, s, (es) => void (es.enc.player.energy = left));
      await workedOut(has, uid);
      return marks(carried(has, SIZES[0], uid, DROP.stage)).find((m) => m.over)!.strong;
    };
    expect(await strong(cost)).toBe(true);
    expect(await strong(cost + 1)).toBe(false);
    const line = kept("fight-line"), felled = edit(game, line, (es) => void (es.enc.enemies[0]!.hp = 1));
    const one = DROP.foe(read(game, felled).enc.enemies[0]!.uid as number);
    expect(marks(carried(felled, SIZES[0], LINE_UID, null)).find((m) => m.place === one)!.strong).toBe(true);
  });

  it.each(SIZES)("says on the card in the air what the engine comes to, and nothing of a play over the Wood Chipper, at %i by %i", async (...size) => {
    const s = withChipper(), uid = handUid(s, "ollie");
    await workedOut(s, uid);
    const key = engine.legal(engine.observe(s)).find((l) => l.action.t === "play" && (l.action.card as number) === uid)!.key;
    const says = (m: string): string[] => tags(m, "data-comes-to").map((t) => t.value);
    const r = engine.step(s, key);
    if (!r.ok) throw new Error(r.reason);
    const then = mechOf(engine.observe(r.state))!.line;
    const total = tags(page(r.state, size), "data-line-total")[0]!.value;
    expect(then.cards.length).toBe(2);
    expect(says(carried(s, size, uid, DROP.stage))).toContain(`line:${total}`);
    expect(says(carried(s, size, uid, DROP.chipper))).toEqual([]);
    // It lies at the line's end already, and the mark is round it there.
    const held = carried(s, size, uid, DROP.stage), at = (tag: string): string => /transform:([^;"]*)/.exec(tag)![1]!;
    expect(at(tags(held, "data-takes")[0]!.tag)).toBe(at(tags(held, "data-comes")[0]!.tag));
  });

  // Regressions (tried on the page, 2026-12-24): with a card up by a click, the Wood Chipper under the pointer said what the card
  // would do in her line, and its own mark never shone; and a click on it with a card it won't have played that card.
  it.each([["kickflip", "data-control", CONTROL.feed, [DROP.chipper]], ["ollie", REFUSES, "", []]] as const)("the pointer on the Wood Chipper with %s up is on that place: its mark alone shines, where it takes it, and no number of a play is said", async (k, attr, value, shines) => {
    const s = withChipper(), uid = handUid(s, k);
    await workedOut(s, uid);
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer }), b = boxFor({ w: 1728, h: 934 }, "desk");
    if (!b.ok) throw new Error("no box");
    for (const listens of ["addEventListener", "removeEventListener"]) vi.stubGlobal(listens, () => undefined);
    store.setSettings({ speed: "instant" });
    store.loadFixture(s as Shape["state"]);
    store.settleNow();
    store.send({ kind: "local", msg: { t: "aim", card: uid } });
    const at = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Fight, { box: b.box, model: store.getSnapshot().model, send: (msg) => store.send(msg) } as Parameters<typeof Fight>[0]))));
    const all = () => ["span", "div"].flatMap((x) => at.of(x)), shine = () => all().filter((x) => x["data-takes-over"] !== undefined).map((x) => x["data-takes"]), would = () => all().some((x) => x["data-would"] !== undefined);
    expect([shine(), would()]).toEqual([[], true]);
    // The stage waits for the card that is up, and the machine stands over it.
    expect([at.styleOf("data-control", CONTROL.playHere)["zIndex"], at.styleOf(attr, value)["zIndex"]]).toEqual(["var(--z-live)", "calc(var(--z-live) + 1)"]);
    await at.point(attr, value);
    expect([shine(), would()]).toEqual([shines, false]);
  });

  it.each(SIZES)("the Wood Chipper is never the place that matters more, and the line stays it while a card is over the Chipper, at %i by %i", async (...size) => {
    const s = withChipper(), uid = handUid(s, "kickflip");
    await workedOut(s, uid);
    for (const over of [null, DROP.stage, DROP.chipper]) expect(marks(carried(s, size, uid, over)).map((m) => [m.place, m.strong])).toEqual([[DROP.chipper, false], [ZONE.line, true]]);
  });

  // Regression (tried on the page, 2026-12-24): held over one of them a card lay on the ring at his feet, and the edge round every plate was the same whole one.
  it.each(SIZES)("the line round a foe's plate is thicker where a thing goes than where it can go, and nothing of it shines, at %i by %i", (...size) => {
    const s = aimed(), foes = read(game, s).enc.enemies.map((e) => DROP.foe(e.uid as number));
    const [can, goes] = [false, true].map((over) => takesPlate({ over, strong: false })["outline"] as string);
    expect(parseFloat(goes!)).toBeGreaterThanOrEqual(2 * parseFloat(can!));
    for (const over of [false, true]) for (const strong of [false, true]) expect(JSON.stringify([takesEdge({ over, strong }), takesPlate({ over, strong })])).not.toMatch(/--hot|(?<!0 )0 0 [1-9]/);
    const plates = (m: string): (string | undefined)[] => tags(m, "data-plate-of").filter((x) => foes.includes(x.value)).sort((x, y) => x.value.localeCompare(y.value)).map((x) => /outline:([\d.]+px solid [^;"]+)/.exec(x.tag)?.[1]);
    for (const uid of [handUid(s, "stomp"), LINE_UID]) {
      expect(plates(carried(s, size, uid, null))).toEqual(foes.map(() => can));
      expect(plates(carried(s, size, uid, foes[1]!))).toEqual(foes.map((_, i) => (i === 1 ? goes : can)));
    }
    expect(plates(page(s, size))).toEqual(foes.map(() => undefined));
  });

  it("over what takes it for itself, one of them or the Wood Chipper, a card is small enough to leave that and its mark in sight", () => {
    const held = (over: string | null) => ({ uid: 1, from: ZONE.hand, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 100, h: 200, over }), one = new Map([["e1", null as never]]);
    const small = (feeds: boolean) => [null, DROP.stage, "e1", DROP.chipper].map((over) => (sizeOver(one, feeds)(held(over))?.w ?? 100) < 60);
    expect([small(true), small(false)]).toEqual([[false, false, true, true], [false, false, true, false]]);
  });

  it("a press on the Wood Chipper with a card it won't have is no press on the stage behind it", async () => {
    const done: string[] = [];
    for (const attr of [REFUSES, "data-sign"]) {
      const at = await mounted(createElement(OverStage, { takes: "play:9" as never, act: (key) => void done.push(key), children: createElement("span", { [attr]: "" }) }));
      await at.point(attr);
      await at.click();
      expect(done).toEqual(attr === REFUSES ? [] : ["play:9"]);
    }
  });
});
