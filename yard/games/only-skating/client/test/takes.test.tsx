// What is picked up shows where it can go (takes.tsx; the owner, 2026-12-24, BRIEF 5.148, of every game in which something is
// carried): every place that takes a card of the hand or her line is marked and none that refuses it is; the place it is
// over has the thicker line, and one that matters more the other ink; let go anywhere else it goes home; and what the card
// in the air says is what the engine comes to. What takes it is asked of the engine's own list of actions, never of the page.

import { afterEach, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { drags, dropUnder } from "../../../../packages/shell/src/ui/drag.ts";
import { refusals } from "../../../../packages/shell/src/ui/refused.ts";
import { game } from "../../content/index.ts";
import { cardLineOf } from "../../mechanics/line/data.ts";
import type { CardKey } from "../../content/keys.ts";
import { STARTER, fight } from "../../content/keys.ts";
import { edit, fightOf, plantHand, read } from "../../test/helpers/fight.ts";
import { spotFight, tricksFor, unhurt } from "../../test/helpers/spots.ts";
import { REFUSES } from "../chipper.tsx";
import { asksWhom, cardGoes, cardMeets, playsOf } from "../fight.tsx";
import { engine } from "../engine.tsx";
import { heldSays } from "../held-note.tsx";
import { LINE_UID } from "../line.tsx";
import type { SkateObs } from "../shape.tsx";
import { CONTROL, DROP, END, ZONE, mechOf } from "../shape.tsx";
import { encounterOf } from "../table.tsx";
import { sizeOver, takesPlate } from "../takes.tsx";
import { ahead, playLooked } from "../would.ts";
import { handUid, lay } from "./pack.tsx";
import type { Form } from "./page.tsx";
import { FORMS, boxAt, elements, frame, live, markup, storeAt } from "./page.tsx";

afterEach(() => drags.set(null));

/** The page of a state, with a card picked up by a click. */
const page = (s: GameState, form: Form, up: number | null = null) => {
  const store = storeAt(s);
  if (up !== null) store.send({ kind: "local", msg: { t: "aim", card: up } });
  return elements(markup(store, boxAt(form)));
};
/** The page with a thing in the air over a place, or over none. */
const carried = (s: GameState, form: Form, uid: number, over: string | null = null) => {
  drags.set({ uid, from: uid === LINE_UID ? ZONE.line : ZONE.hand, x: 600, y: 300, grab: { x: 60, y: 80 }, w: 120, h: 160, over });
  const drawn = page(s, form);
  drags.set(null);
  return drawn;
};
type Drawn = ReturnType<typeof page>;
const all = (drawn: Drawn, attr: string): readonly string[] => drawn.flatMap((e) => e.attrs[attr] ?? []);
const marks = (drawn: Drawn, only?: "data-takes-over" | "data-takes-strong") => all(drawn.filter((e) => only === undefined || only in e.attrs), "data-takes").toSorted();
/** What the plays of a card would come to is worked out, as it is on the page before the pointer has got anywhere. */
async function workedOut(s: GameState, uid: number, on: readonly (number | null)[] = [null]): Promise<void> {
  const o = engine.observe(s), keys = on.map((foe) => playLooked(o, uid, foe)!);
  ahead.begin(o);
  ahead.first(keys[0]!);
  while (keys.some((k) => ahead.read(o, k) === undefined)) await new Promise((r) => setTimeout(r, 1));
}
const foesOf = (s: GameState) => read(game, s).enc.enemies.map((e) => ({ uid: e.uid as number, hp: e.hp, at: DROP.foe(e.uid as number) }));

/** Where a thing is let go and the mark that place has, for every place that takes it by the engine's own list: a card for nobody of theirs is let go anywhere on the stage, and lies at the end of her line, among her Styles, or on herself. */
function takenBy(s: GameState, uid: number): readonly { readonly drop: string; readonly mark: string }[] {
  const o = engine.observe(s), card = o.screen.view === "encounter" ? o.screen.hand.find((h) => (h.uid as number) === uid) : undefined;
  const lies = card?.type === "habit" ? ZONE.inPlay : card !== undefined && cardLineOf(game, game.content.cards[card.card]!) !== null ? ZONE.line : DROP.stage, same = (at: string) => ({ drop: at, mark: at });
  return engine.legal(o).flatMap(({ key, action }) => {
    if (uid === LINE_UID) return key === END.thing ? [same(DROP.thing)] : key.startsWith("endTurn:land:") ? [same(DROP.foe(Number(key.split(":")[2])))] : [];
    if (key === `mech:line:feed:${uid}`) return [same(DROP.chipper)];
    return action.t !== "play" || (action.card as number) !== uid ? [] : [action.target === null ? { drop: DROP.stage, mark: lies } : same(DROP.foe(action.target as number))];
  });
}

const firstBoots = (hand: readonly CardKey[], parts: readonly string[] = []) => lay(fightOf(game, fight("a1-first-boots"), [...STARTER, "stomp", "kickflip"], { parts }), hand, ["ollie"]);
const withChipper = () => firstBoots(["kickflip", "brace", "ollie", "ollie"], ["wood_chipper"]), aimed = () => firstBoots(["stomp", "ollie", "brace"]);
/** Suet's pots, where the big one takes neither a card nor a landing; `alone`: with one other left beside him. */
const guarded = (alone: boolean) => edit(game, lay(fightOf(game, fight("a2-pots"), [...STARTER, "stomp"]), ["stomp", "brace", "ollie"], ["ollie"]), (es) => void (alone && (es.enc.enemies = es.enc.enemies.slice(0, 2))));
const FIGHTS = { fight: () => frame("fight"), "with a line": () => frame("fight-line"), "a hand of ten": () => frame("fight-hand-10"), "the Wood Chipper": withChipper, "a card for one of them": aimed, "one nobody can touch": () => guarded(false), "one nobody can touch and one more": () => guarded(true) } as const;

it.each(Object.keys(FIGHTS).flatMap((id) => FORMS.map((form) => [id as keyof typeof FIGHTS, form] as const)))("whatever is picked up has every place that takes it marked, however it was picked up, and no other: %s, %s", (id, form) => {
  const s = FIGHTS[id](), things = [...read(game, s).enc.piles.hand.map((h) => h.uid as number), LINE_UID].filter((uid) => takenBy(s, uid).length > 0);
  expect([marks(page(s, form)), things.length > 0]).toEqual([[], true]);
  for (const uid of things) {
    const places = takenBy(s, uid), every = places.map((p) => p.mark).toSorted(), held = carried(s, form, uid);
    expect([marks(held), marks(held, "data-takes-over")], `${uid} in the air`).toEqual([every, []]);
    if (uid !== LINE_UID) expect(marks(page(s, form, uid)), `${uid} picked up by a click`).toEqual(every);
    for (const { drop, mark } of places) expect(marks(carried(s, form, uid, drop), "data-takes-over"), `${uid} over ${drop}`).toEqual([mark]);
  }
});

// Regression (tried on the page, 2026-12-24): with one foe left that Stomp is for, let go on the one beside him whom nobody can touch it went past him to the other.
it("a card let go on one who does not take it goes home, though the stage behind him would take it for another", () => {
  const s = guarded(true), plays = playsOf(engine.legal(engine.observe(s)), handUid(s, "stomp")), [big, small] = foesOf(s).map((f) => f.at) as [string, string];
  const rect = (x: number) => ({ x, y: 0, w: 200, h: 400 }), places = [{ name: DROP.stage, rect: { x: 0, y: 0, w: 1000, h: 500 } }, { name: big, rect: rect(300) }, { name: small, rect: rect(700) }];
  expect([400, 800, 100].map((x) => cardGoes(plays, false, dropUnder(places.filter((p) => cardMeets(plays, p.name)), x, 200)))).toEqual([null, small, small]);
});

// Regression (played by mouse, 2026-12-28): Stomp let go on the empty stage, where every other card had been played, lay in the hand again without a word.
it("a card for one of several is asked which where it is let go over none of them, and not over the hand it came from", () => {
  const s = aimed(), plays = (k: CardKey) => playsOf(engine.legal(engine.observe(s)), handUid(s, k)), hand = 600;
  const said = (k: CardKey, y: number): boolean => { refusals.clear(); return asksWhom(plays(k), { x: 500, y }, hand) && refusals.get() !== null; };
  expect([said("stomp", 200), said("stomp", 700), said("ollie", 200)]).toEqual([true, false, false]);
  refusals.clear();
});

// Regression (tried on the page, 2026-12-24): Stomp held over one of them said nothing on anybody's bar of what it lands, and lay over all of him.
it.each(FORMS)("a card that lands her line itself says on each one's bar what it leaves him with, and leaves whom it is over in sight (%s)", async (form) => {
  const s = edit(game, aimed(), (es) => void (es.enc.enemies[0]!.hp = 1)), uid = handUid(s, "stomp"), foes = foesOf(s), legal = engine.legal(engine.observe(s));
  const left = foes.map((f) => {
    const r = engine.step(s, legal.find(({ action: a }) => a.t === "play" && (a.card as number) === uid && (a.target as number | null) === f.uid)!.key);
    return r.ok ? (foesOf(r.state).find((x) => x.uid === f.uid)?.hp ?? 0) : Number.NaN;
  });
  expect([left[0], left[1]! < foes[1]!.hp]).toEqual([0, true]);
  await workedOut(s, uid, foes.map((f) => f.uid));
  const air = carried(s, form, uid), over = carried(s, form, uid, foes[1]!.at), plate = (e: Drawn[number]) => "data-plate-of" in e.attrs;
  /** What is left on his bar, by where his plate stands on the page. */
  const bar = (drawn: Drawn, of: number) => { const from = drawn.slice(drawn.findIndex((e) => e.attrs["data-plate-of"] === `e${of}`) + 1), next = from.findIndex(plate); return all(from.slice(0, next < 0 ? undefined : next), "data-scrape")[0]; };
  expect([foes.map((f) => bar(air, f.uid)), marks(air, "data-takes-strong")]).toEqual([left.map(String), [foes[0]!.at]]);
  expect([bar(over, foes[1]!.uid), all(over, "data-comes-to").includes(`line:${foes[1]!.hp - left[1]!}`)]).toEqual([String(left[1]), true]);
  const held = (at: string | null) => ({ uid, from: ZONE.hand, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 100, h: 200, over: at }), size = sizeOver(new Map([[foes[1]!.at, null as never]]), true);
  expect([null, DROP.stage, foes[1]!.at, DROP.chipper].map((at) => (size(held(at))?.w ?? 100) < 60)).toEqual([false, false, true, true]);
});

it("the line round a place is thicker where a thing goes than where it can go, and in the other ink where it matters more: the last of her energy, a landing that puts one down, never the Wood Chipper", async () => {
  const width = (over: boolean): number => Number.parseFloat(String(takesPlate({ over, strong: false })["outline"]));
  expect(width(true)).toBeGreaterThanOrEqual(2 * width(false));
  const s = withChipper(), o = engine.observe(s), uid = handUid(s, "brace"), cost = (o.screen as { readonly hand: readonly { readonly uid: unknown; readonly cost: unknown }[] }).hand.find((h) => h.uid === uid)!.cost as number, strong = async (energy: number) => {
    const has = edit(game, s, (es) => void (es.enc.player.energy = energy));
    await workedOut(has, uid);
    return marks(carried(has, "desk", uid, DROP.stage), "data-takes-strong").length;
  };
  expect([cost > 0, await strong(cost), await strong(cost + 1)]).toEqual([true, 1, 0]);
  const felled = edit(game, frame("fight-line"), (es) => void (es.enc.enemies[0]!.hp = 1));
  expect(marks(carried(felled, "desk", LINE_UID), "data-takes-strong")).toContain(foesOf(felled)[0]!.at);
  const flip = handUid(s, "kickflip");
  await workedOut(s, flip);
  for (const over of [null, DROP.stage, DROP.chipper]) expect([marks(carried(s, "desk", flip, over)), marks(carried(s, "desk", flip, over), "data-takes-strong")]).toEqual([[DROP.chipper, ZONE.line].toSorted(), [ZONE.line]]);
});

it.each(FORMS)("the card in the air says what the engine comes to, and nothing of a play over the Wood Chipper (%s)", async (form) => {
  const s = withChipper(), uid = handUid(s, "ollie"), r = engine.step(s, `play:${uid}` as never);
  if (!r.ok) throw new Error(r.reason);
  await workedOut(s, uid);
  expect(all(carried(s, form, uid, DROP.stage), "data-comes-to")).toContain(`line:${all(page(r.state, form), "data-line-total")[0]}`);
  expect(all(carried(s, form, uid, DROP.chipper), "data-comes-to")).toEqual([]);
});

// Regressions (tried on the page, 2026-12-24): with a card up by a click, the Wood Chipper under the pointer said what the card
// would do in her line, and its own mark never shone; and a click on it with a card it won't have played that card.
it.each([["kickflip", "data-control", CONTROL.feed, [DROP.chipper]], ["ollie", REFUSES, "", []]] as const)("the pointer on the Wood Chipper with %s up is on that place: its mark alone shines, where it takes it, no number of a play is said, and a click plays nothing", async (k, attr, value, shines) => {
  const s = withChipper(), uid = handUid(s, k), store = storeAt(s);
  await workedOut(s, uid);
  store.send({ kind: "local", msg: { t: "aim", card: uid } });
  const on = await live(store, "desk"), has = (attribute: string) => ["span", "div"].flatMap((tag) => on.of(tag)).filter((x) => x[attribute] !== undefined), line = () => mechOf(store.getSnapshot().model.obs)!.line.cards.length;
  expect([has("data-takes-over").length, has("data-would").length > 0]).toEqual([0, true]);
  const was = line();
  await on.point(attr, value);
  expect([has("data-takes-over").map((x) => x["data-takes"]), has("data-would").length]).toEqual([shines, 0]);
  await on.click();
  expect(line()).toBe(was);
});

// Regressions (a stranger's run, 2027-01-01): her second card went with the man who was to leave it, and 1700 of 2502 went nowhere at the Two
// Brothers, and nothing on the page had said so; and Stomp+ sprang back from the stage without a word of whom it is for, or of who would still hit her.
it("says what a landing throws away, and whom Stomp is for and who hits her after it", () => {
  const at = (key: string, big: number, hp?: number) => engine.observe(edit(game, tricksFor(unhurt(spotFight(key)), [[big, "flip"], [4, "spin"]]), (es) => es.enc.enemies.forEach((e) => { e.justIn = false; if (hp !== undefined) e.hp = e.maxHp = hp; })) as never) as SkateObs;
  const lost = (o: SkateObs) => o.turn!.ends.filter((e) => e.kind === "land").map((e) => e.lost?.short ?? null), line = (o: SkateObs): number => mechOf(o)!.line.lands[0]!.landing.deals;
  const both = at("a3-bids", 400), one = at("a3-bids", 20), brothers = at("a2-plank", 800, 780);
  expect([lost(both), lost(one)]).toEqual([["Card lost", "35 coin lost"], [null, null]]);
  expect(lost(brothers)).toEqual([`${line(brothers) - 780} lost`, `${line(brothers) - 780} lost`]);
  const stomp = engine.observe(edit(game, plantHand(game, tricksFor(unhurt(spotFight("a3-bids", {}, ["stomp", "ollie"])), [[400, "flip"]]), ["stomp", "ollie"], 3), (es) => es.enc.enemies.forEach((e) => { e.justIn = false; })) as never) as SkateObs;
  const [uid, plain] = ["stomp", "ollie"].map((k) => stomp.run.deck.find((c) => String(c.card) === k)!.uid as number), foes = encounterOf(stomp)!.enemies.map((e) => e.uid as number);
  // What whoever is next hits for, as NEXT has it (a setting's number, `STEPS_IN`).
  const swing = mechOf(stomp)!.line.nextSwing;
  expect([heldSays(stomp, uid!, foes, null), heldSays(stomp, uid!, foes, foes[0]!), heldSays(stomp, plain!, [null], null)]).toEqual([`Put it on one of them. Whoever steps in still hits you for ${swing}.`, `Whoever steps in still hits you for ${swing}.`, null]);
});
