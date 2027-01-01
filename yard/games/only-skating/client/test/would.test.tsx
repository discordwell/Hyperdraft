// What a card or an end of the turn would do, shown before it is done (would.ts, num.tsx): over every hand of the fights the
// client scripts, the numbers shown are the numbers after the engine has done it; the page, with a card picked up, writes in
// the place of each number what it comes to, and still holds the true one; what hangs on a card nobody has seen is told as
// unknown; a card she cannot play shows nothing.

import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions, step } from "../../../../packages/core/src/index.ts";
import { useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { game } from "../../content/index.ts";
import { CARD_KEYS, fight } from "../../content/keys.ts";
import { blessingDef } from "../../mechanics/debt/blessings.ts";
import type { BlessingId } from "../../mechanics/types.ts";
import { BLESSINGS } from "../../mechanics/types.ts";
import { edit, fightOf, lineIn, plantHand, read } from "../../test/helpers/fight.ts";
import { tricksFor } from "../../test/helpers/spots.ts";
import { leftsOf } from "../costs.ts";
import { engine } from "../engine.tsx";
import { Foretold, Num, Taking, UNSURE } from "../num.tsx";
import type { Brings } from "../brought.ts";
import type { Model } from "../shape.tsx";
import { FIG, VALUE, mechOf } from "../shape.tsx";
import type { Played, Promised } from "../would.ts";
import { ahead, healthOfAll, numbersOf, playLooked, played, ridden, saysOf, thingNext, thingStands, useBrings, useWould } from "../would.ts";
import type { Form } from "./page.tsx";
import { FORMS, boxAt, live, markup, scripted, storeAt } from "./page.tsx";

afterEach(() => (vi.useRealTimers(), void vi.restoreAllMocks()));

const plays = (s: GameState): readonly { readonly key: string; readonly card: number; readonly target: number | null }[] =>
  engine.observe(s).legal.flatMap((l) => (l.action.t === "play" ? [{ key: l.key as string, card: l.action.card as number, target: l.action.target as number | null }] : []));
/** The fights the client scripts, a hand in each; `kept`: without three in four of those that only begin at a place. */
const fights = scripted().filter((f) => f.tags.includes("page:fight")).map((f) => ({ id: f.id, state: f.save as GameState })).filter((f) => plays(f.state).length > 0);
const kept = fights.filter((f, i) => !f.id.startsWith("encounter-") || f.id.endsWith("-land") || i % 4 === 0);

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

/** Of a play that ends the fight nothing is told. */
const NOTHING: Partial<Played> = { leaps: [] };
const none = (): null => null;

describe("a card's numbers before it is played", () => {
  // Regression (found, 2026-12-28): where a landing counts her hand, a card that draws said what the bar would come to by the
  // cards it was dealt as it was tried; and Switch Up by those she had just put away, which may come back. In these two every
  // deal comes out alike, and it is no more hers to know.
  it.each([["boardslide", ["kickflip", "smith"]], ["switch_up", ["kickflip", "kickflip", "kickflip"]]] as const)("leave open what hangs on what %s draws, with Hand-Me-Downs", (card, rest) => {
    const all = [card, ...rest], dealt = fightOf(game, fight("a1-first-boots"), [...all, ...(card === "switch_up" ? [] : Array.from({ length: 9 }, () => "kickflip"))], { parts: ["hand_me_downs"], fixed: card === "boardslide" ? [0] : [] });
    const s = plantHand(game, dealt, all, 9), [first] = read(game, s).enc.piles.hand, key = plays(s).find((p) => p.card === (first!.uid as number))!.key;
    expect(played(s, key)?.line.times).toBe(UNSURE);
  });
  it("are the numbers after it is played, for every play of the hand in every kept fight", () => {
    expect(kept.length).toBeGreaterThanOrEqual(20);
    let [cards, sure, unsure] = [0, 0, 0];
    for (const { id, state } of kept) {
      const was = JSON.stringify(state);
      for (const p of plays(state)) {
        const { leaps: _, keeps = none, ...then } = played(state, p.key) ?? NOTHING;
        const comes = numbersOf(engine.observe(after(state, p.key)));
        if (comes === null) {
          expect(then?.foes ?? {}, `${id}: ${p.key} ends the fight`).toEqual({});
          continue;
        }
        const all = told({ ...then, keeps: keeps() }, { ...comes, keeps: ridden(engine.observe(after(state, p.key)))?.total ?? null });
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

/** Two up, a line of two tricks and Grip in her hands (Play Dead: a landing then costs her health), these gifts held, Blood Tape on her board, and this card alone in her hand. */
function holding(card: string, gifts: readonly BlessingId[]): GameState {
  const s = fightOf(game, fight("a3-rewrite"), [card, "ollie", "five_o", "nose_grab", "ollie_flip", "ollie"], { difficulty: "hard", act: 3, hp: 60, parts: ["blood_tape"], debt: (r) => ({ ...r, blessings: gifts.map((id, i) => ({ id, god: blessingDef(id).god, act: 1, debt: i + 1 })) }) });
  return edit(game, tricksFor(s, [[9, "grind"], [9, "spin"]]), (es) => {
    lineIn(game, es.state).grip = 2;
    const p = es.enc.piles;
    const all = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard];
    const uid = all.find((u) => es.run.deck[u]?.card === (card as never))!;
    es.enc.piles = { ...p, hand: [{ uid, paired: false }], window: [], unseen: all.filter((u) => u !== uid), discard: [] };
  });
}

describe("what a card takes of her health as it is played", () => {
  // Regression (2026-12-23, a stranger on Hard): Sticky Feet, Body Armour, Ollie 180, Hospital Flip and Stomp took 4 to 8
  // health as they were played, a gift's price or a room's, and her plate said nothing of it before.
  it("is what the rule takes, for every card with every gift, and is known of one that could be for any of them", () => {
    let [plain, takes, aimed] = [0, 0, 0];
    // Every card with none of them and with all, and every gift by itself with a card of each kind and the one that lands.
    const each = ["ollie_180", "five_o", "nose_grab", "ollie_flip", "stomp"];
    for (const card of CARD_KEYS)
      for (const gifts of [[], BLESSINGS, ...(each.includes(card) ? BLESSINGS.map((g) => [g]) : [])]) {
        const state = holding(card, gifts);
        const all = plays(state).map((p) => ({ p, then: played(state, p.key), left: after(state, p.key).run.hp }));
        for (const { p, then, left } of all) {
          if (then !== null && then.hp === UNSURE) continue;
          expect(then?.hp, `${card} with ${gifts.join()}: ${p.key}`).toBe(left);
          plain++;
          if (left < state.run.hp) takes++;
        }
        if (all.length > 1 && all.every((x) => x.then?.hp !== UNSURE)) {
          const same = all.every((x) => x.left === all[0]!.left);
          expect(healthOfAll(all.map((x) => x.then)), `${card} with ${gifts.join()}, over nobody yet`).toBe(same ? all[0]!.left : null);
          if (same) aimed++;
        }
      }
    expect(plain).toBeGreaterThan(CARD_KEYS.length);
    expect([takes > 10, aimed > 2]).toEqual([true, true]);
    // The last of it too.
    const dies = CARD_KEYS.map((c) => holding(c, [])).map((x) => ({ ...x, run: { ...x.run, hp: 1 } })).flatMap((x) => plays(x).map((p) => ({ x, p }))).find(({ x, p }) => after(x, p.key).run.hp <= 0)!;
    expect(played(dies.x, dies.p.key)?.hp).toBe(0);
  });
});

// A person's first fights, 2026-12-23: riding on took a third of the multiplier and nothing on the page had said so, and what
// was left of a hit after a kill ran on to the next man unseen.
describe("an end of the turn that is pointed at", () => {
  it("shows the line as the ride leaves it, and the place's thing against that, and each foe a hit runs on to as the landing leaves him", () => {
    let [lost, things, ranOn] = [0, 0, 0];
    for (const { id, state } of fights) {
      const o = engine.observe(state), turn = o.turn;
      const left = ridden(o), now = numbersOf(o)!.line;
      if (left !== null) {
        const rode = engine.observe(after(state, turn!.sticker as string)), comes = numbersOf(rode)!.line;
        expect(left.cards, id).toEqual(mechOf(rode)!.line.cards);
        expect(left.total, id).toBe(comes.total);
        expect([left.points, left.times, left.plain, left.grip], id).toEqual([comes.points, comes.times, comes.plain, comes.grip]);
        if ((left.times as number) < (now.times as number)) lost++;
        expect(thingNext(o), id).toEqual(thingStands(rode));
        if (thingNext(o) !== null) things++;
      }
      const foes = (o.screen.view === "encounter" ? o.screen.enemies : []).map((e) => ({ uid: e.uid as number, hp: e.hp, max: e.maxHp }));
      for (const end of turn?.ends ?? []) {
        if (end.kind !== "land" || end.wins) continue;
        const then = engine.observe(after(state, end.key as string)).screen;
        for (const [uid, { leaves: n }] of leftsOf(turn, null, end.key as string, foes)) {
          if (uid === end.foe) continue;
          const t = end.took.find((x) => x.uid === uid)!;
          if (then.view !== "encounter" || t.up !== undefined) continue;
          expect(then.enemies.find((e) => (e.uid as number) === uid)?.hp ?? 0, `${id}: ${end.key} on ${uid}`).toBe(n + (n === 0 ? 0 : (t.healed ?? 0)));
          ranOn++;
        }
      }
    }
    expect(lost).toBeGreaterThan(0);
    expect(things).toBeGreaterThan(0);
    expect(ranOn).toBeGreaterThan(0);
  });
});

describe("a card she has let go of", () => {
  // Regression (2026-12-23, filmed): between the letting go and the line having the trick, the promised 5 ×1.25 fell to 0,
  // ran up to 3 and to 5, and the landings at the foes' feet were gone from 675 to 900 ms.
  it("has the page say one thing from the pointing on: what it promised, until that is what stands", () => {
    let seen = 0;
    for (const { id, state } of kept) {
      const clock = new ManualClock(), store = storeAt(state, { clock });
      store.setSettings({ speed: "normal", motion: "full" });
      const mind: Promised = { last: null, came: null };
      /** The line's sum and every landing, as a drawing of the page writes them, and whether it is the promise or the truth. */
      const drawn: string[] = [];
      const draw = (looks: Parameters<typeof saysOf>[2]): void => {
        const { model } = store.getSnapshot();
        const { would, said } = saysOf(mind, model, looks);
        const n = would?.then ?? numbersOf(model.shown ?? model.obs!);
        const line = n === null ? null : { sum: [n.line.points, n.line.times, n.line.plain], lands: Object.entries(n.ends).map(([k, e]) => [k, e === UNSURE ? e : e.deals]) };
        const what = `${would !== null ? "promised" : said ? "as promised" : "new"} ${JSON.stringify(line)}`;
        if (what !== drawn.at(-1)) drawn.push(what);
      };
      const play = plays(state).find((p) => JSON.stringify(played(state, p.key) ?? UNSURE).includes(UNSURE) === false && engine.observe(after(state, p.key)).screen.view === "encounter");
      if (play === undefined) continue;
      draw({ play: play.key, then: played(state, play.key)! });
      store.send({ kind: "act", key: play.key as never });
      // Every state the store tells the page of, to the end of what plays out.
      const off = store.subscribe(() => draw(null));
      draw(null);
      for (let ms = 0; ms < 20_000 && store.getSnapshot().shell.replayKind !== null; ms += 25) clock.advance(25);
      off();
      const [promise, truth, ...more] = drawn;
      expect(more, `${id}: ${play.key}`).toEqual([]);
      expect(truth?.startsWith("as promised"), `${id}: ${play.key}: ${truth}`).toBe(true);
      expect(truth?.slice("as promised".length), `${id}: ${play.key}`).toBe(promise!.slice("promised".length));
      seen++;
    }
    expect(seen).toBeGreaterThan(10);
  });

  // Regression (2026-12-23, traced): the shell counts every marked number up to its new value, so with a line lying the 23
  // promised at every foe's feet was 20, 21, 22 and 23 again as the card lay down.
  it("has its promised numbers stand at once, and any other counted up to", () => {
    const attrs = { "data-value-of": VALUE.lands(1) };
    for (const said of [true, false])
      for (const n of [<Num now="23" by={{ to: "left", size: 1 }} attrs={attrs} />, <Taking now="23" takes={{}} attrs={attrs} />])
        expect(/data-value-of="[^"]+" data-value-said=""/.test(renderToStaticMarkup(<Foretold.Provider value={said}>{n}</Foretold.Provider>)), `${said}`).toBe(said);
  });

  it("promises nothing of another step: with a card looked at and the turn ended, the page says what stands", () => {
    const state = kept.find((f) => f.id === "fight-first-run")!.state, { key } = plays(state)[0]!, looks = { play: key, then: played(state, key)! };
    const [was, is] = [engine.observe(state), engine.observe(after(state, key))], mind: Promised = { last: null, came: null };
    expect(saysOf(mind, { obs: was, shown: was, play: null }, looks).would?.then).toBe(looks.then);
    expect(saysOf(mind, { obs: is, shown: was, play: null }, null)).toEqual({ would: null, said: false });
    expect(saysOf(mind, { obs: is, shown: is, play: null }, null)).toEqual({ would: null, said: false });
  });
});

// ---- the page ---------------------------------------------------------------------------------------------------------------

/** The page of a fight at rest, with a card picked up, whose play has been worked out. */
async function page(state: GameState, form: Form, card: number | null = null): Promise<string> {
  const store = storeAt(state);
  if (card !== null) {
    store.send({ kind: "local", msg: { t: "aim", card } });
    const o = store.getSnapshot().model.obs!, key = playLooked(o, card, null)!;
    ahead.begin(o);
    ahead.first(key);
    while (ahead.read(o, key) === undefined) await new Promise((r) => setTimeout(r, 1));
  }
  return markup(store, boxAt(form));
}

/** The numbers a page writes, by the name the page gives each; `would`: with what stands in the place of each. */
const written = (html: string) =>
  new Map([...html.matchAll(/data-value-of="([^"]+)"([^>]*)>([^<]*)<\/span>(?:<span aria-hidden="true" data-would="([^"]*)")?/g)].map((m) => {
    const over = /data-would="([^"]*)"/.exec(m[2]!)?.[1];
    return [m[1]!, { is: over === undefined ? m[3]! : null, would: over ?? m[4] }];
  }));

/** The numbers a card's play can change that the page writes one by one. */
const CARD_CHANGES = (name: string): boolean => [valueField.hp(FIG.hero), VALUE.energy, VALUE.draw, VALUE.line, VALUE.linePlain, VALUE.grip, VALUE.held, VALUE.sand, VALUE.landsThing].includes(name as never) || /^(bar|lands):/.test(name);

const FIRST = kept.find((f) => f.id === "fight-first-run")!.state;

describe.each(FORMS)("the page with a card picked up (%s)", (form) => {
  // Regression (2026-12-24, a card that heals): her health stood there as it would be with no line under it, so it read as
  // what she has. Its paint is masked to its own box, and the line was drawn past that.
  it("underlines the health a card would leave her with, beside its paint and not in it", async () => {
    const state = holding("salad_grind", []), card = plays(state)[0]!.card, line = 'data-would-line=""';
    const looked = await page(state, form, card), health = looked.slice(looked.indexOf('data-region="health"'));
    expect(health).toMatch(new RegExp(`data-would="${after(state, plays(state)[0]!.key).run.hp}"[^>]*>[^<]*</span></span><span ${line}`));
    expect(await page(state, form)).not.toContain(line);
  });
  it("writes in each number's place what it is once the card is played, and holds the true one", async () => {
    let changed = 0;
    for (const { id, state } of kept.filter((_, i) => i % 4 === 0)) {
      const stands = await page(state, form), rest = written(stands);
      expect(stands, id).not.toContain("data-would");
      const one = new Map(plays(state).map((p) => [p.card, plays(state).filter((q) => q.card === p.card)]));
      for (const [card, [p, ...more]] of [...one].slice(0, 4)) {
        if (more.length > 0) continue;
        const looked = await page(state, form, card);
        const comes = written(await page(after(state, p!.key), form));
        for (const [name, { is, would }] of written(looked)) {
          // A count of nothing isn't on the kerb until a card would add to it.
          if (is !== null) expect(is, `${id}: ${p!.key}: ${name} is true still`).toBe(rest.get(name)?.is ?? "0");
          const then = comes.get(name)?.is;
          // On a phone the sum is one cell, told in one piece.
          if (!CARD_CHANGES(name) || then === undefined || would === UNSURE || (form === "phone" && (name === VALUE.line || name === VALUE.linePlain))) continue;
          expect(would ?? is, `${id}: ${p!.key}: ${name}`).toBe(then);
          if (would !== undefined) changed++;
        }
      }
    }
    expect(changed).toBeGreaterThan(10);
  });

  it("marks who goes down with it that does not now, a line open or none, and marks nobody at rest", async () => {
    const weak = edit(game, FIRST, (es) => void (es.enc.enemies[0]!.hp = 1)), ollie = plays(weak).at(-1)!.card;
    const marks = (html: string) => [...html.matchAll(/data-scrape="(\d+)" data-falls=""/g)].map((m) => m[1]);
    expect(marks(await page(weak, form))).toEqual([]);
    expect(marks(await page(weak, form, ollie))).toEqual(["0"]);
  });

  // Regression (2026-12-23, four fresh players): the first card of a line said nothing over any foe, and the Block it gives
  // moved nothing on her own plate.
  it("shows what the landing of a first card would be at each foe's feet, and the Block it gives on her plate", async () => {
    const state = FIRST, now = numbersOf(engine.observe(state))!;
    const comes = (key: string) => Object.keys(played(state, key)?.ends ?? {}).filter((k) => k.startsWith("endTurn:land") && now.ends[k] === undefined);
    const first = plays(state).find((p) => comes(p.key).length > 0 && played(state, p.key)!.block !== now.block)!;
    expect(first, "a first card that gives Block").toBeDefined();
    const looked = await page(state, form, first.card);
    expect(looked.match(/data-would-land=/g)).toHaveLength(comes(first.key).length);
    expect(looked).toContain(`data-would="${String(played(state, first.key)!.block)}"`);
    expect(await page(state, form)).not.toContain("data-would-land");
  });

  // Regression (2026-12-24, somebody new, with a line up): pointing at a card took the hatched part and what is left off every bar, just when it was wanted.
  it("says on each one's bar what landing there with the card leaves him, with a line up already", async () => {
    let seen = 0;
    for (const card of ["ollie", "ollie_flip", "nose_grab"] as const) {
      const state = holding(card, []), first = plays(state)[0]!;
      expect(Object.keys(numbersOf(engine.observe(state))!.ends).some((k) => k.startsWith("endTurn:land:")), "a line is up").toBe(true);
      const then = played(state, first.key)!, looked = await page(state, form, first.card);
      for (const [key, end] of Object.entries(then.ends)) {
        const uid = /^endTurn:land:(\d+)$/.exec(key)?.[1];
        if (uid === undefined || end === UNSURE) continue;
        expect(looked, `${card} on ${uid}`).toContain(`data-scrape="${end.leaves}"`);
        seen++;
      }
    }
    expect(seen).toBeGreaterThan(1);
  });
});

// Regression (played by mouse on a slow machine, 2026-12-28): Long Game wore +0.5 for seconds after the trick before it was
// played, which it had stood for then, and brought +0.25.
it("a card tells what it brings as the line stands, or nothing: what it told before the last play is gone within half a second", async () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  const { state } = fights.find((f) => plays(f.state).length > 2 && f.id.endsWith("-land"))!, store = storeAt(state);
  let brings: Brings = new Map();
  function Hand() {
    const m = useSnap().model as Model;
    useWould(m, null, null);
    brings = useBrings(m, null, null);
    return null;
  }
  const on = await live(store, "desk", <Hand />);
  await on.after(() => void vi.advanceTimersByTime(5000));
  expect(brings.size).toBeGreaterThan(1);
  // A machine that has got to none of the hand yet.
  vi.spyOn(ahead, "read").mockReturnValue(undefined);
  await on.after(() => (store.press(plays(state)[0]!.key as never), void store.settleNow()));
  expect(brings.size, "for a blink they stay, or the whole hand would flicker").toBeGreaterThan(0);
  await on.after(() => void vi.advanceTimersByTime(500));
  expect([...brings.keys()]).toEqual([]);
});
