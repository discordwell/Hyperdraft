// What the page of a fight says of the turn's end is what then happens: every fight of the game on Hard, with a hand, cards
// played, fittings and carriages out of a seed. The page stands as a browser keeps it; the mouse rests on each notch of the
// lever and leaves it, and holds a card over a foe, a carriage or the ground; and each time all that is drawn is read off
// it. Then the engine takes that very step. The forecast itself is held to the engine in test/ahead.test.ts.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { EnemyView, GameEvent, GameState, LogEntry } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { handNow } from "../../../../packages/shell/src/ui/hand/now.ts";
import { chipNumber } from "../../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { Knot } from "../../../../packages/shell/test/mounted.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { game } from "../../content/index.ts";
import type { FightKey } from "../../content/keys.ts";
import { FIGHT_KEYS } from "../../content/keys.ts";
import { foeDataOf } from "../../mechanics/train/data.ts";
import { halfOf } from "../../mechanics/train/foe-words/beside.ts";
import { changesAt } from "../../mechanics/train/foe-words/bets.ts";
import type { TurnAhead } from "../../mechanics/train/forecast.ts";
import { payloadOf } from "../../mechanics/train/payload.ts";
import { dropCinders } from "../../mechanics/ash/cinders.ts";
import { trainOf } from "../../players/record.ts";
import { done, encOf as fightOf, flat } from "../../test/helpers/ahead.ts";
import { inFight, standing as stopAt } from "../../test/helpers/road-stops.ts";
import { aspectOf } from "../art.tsx";
import { comingExtra } from "../coming.tsx";
import { client } from "../index.tsx";
import { handSpots } from "../layout.tsx";
import type { FightObs, LtState, Model, Shape } from "../shape.tsx";
import { enemyPlate, layoutOfModel, presentedHand } from "../table.tsx";
import { boxAt, redrawOver } from "./page-at.tsx";
import { begun, changed, dice, encOf, keysOf, press, rolled, storeOn } from "./play.ts";

const DESK = boxAt({ w: 1728, h: 934 }, "desk");
const NOTCHES = ["end", "highball", "wide"] as const;
type Notch = (typeof NOTCHES)[number];
const MOUSE = { pointerType: "mouse", clientX: 1, clientY: 1 };

beforeEach(() => {
  wrong.length = 0;
  vi.stubGlobal("requestAnimationFrame", () => 0);
  vi.stubGlobal("cancelAnimationFrame", () => 0);
});

// ---- the page, and what is read off it ---------------------------------------------------------------------------------

/** The page a store is at, stood up as a browser keeps it. */
async function standing(store: Store<Shape>) {
  const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(BoxContext.Provider, { value: DESK }, createElement(Page, { box: DESK }))));
  const model = store.getSnapshot().model as unknown as Model, l = layoutOfModel(model, DESK, aspectOf)!, hand = presentedHand(model)!.hand;
  const mouse = (x: number, y: number, timeStamp: number) => ({ pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0, buttons: 1, clientX: x, clientY: y, timeStamp, detail: 1 });
  return {
    ...page,
    /** The mouse takes the card this key is of, and holds it where a release would press that key. */
    holds: async (key: string): Promise<void> => {
      const [uid, on] = [...key.matchAll(/\d+/g)].map(Number) as [number, number | undefined];
      const ground: Rect = { x: l.stage.w / 2, y: l.hand.y - 12, w: 0, h: 0 };
      const over = on === undefined ? ground : key.startsWith("play") ? l.foes.find((f) => f.uid === on)!.box : l.cars[on - 1]!.box;
      const from = handSpots(hand.length, l.hand.w)[hand.findIndex((h) => Number(h.uid) === uid)]!, to = { x: over.x + over.w / 2, y: over.y + over.h / 2 };
      await page.press("data-hand-card", String(uid), mouse(from.x + from.w / 2, from.y + from.h / 2, 1000));
      for (const i of [1, 0]) await page.tells("pointermove", mouse(to.x - 40 * i, to.y + 90 * i, 1300 - 100 * i));
      expect(handNow.get()?.key ?? null).toBe(key);
    },
    putsBack: () => page.tells("pointercancel", mouse(0, 0, 1400)),
  };
}

type Chip = { readonly glyph: string; readonly n: number | null; readonly of: number | null; readonly times: number; readonly misses: boolean };
/** A number as the page writes it: just so much, at least or at most so much, or nobody knows. */
type Num = { readonly n: number; readonly how: "=" | "≥" | "≤" | "?" };
const num = (x: string): Num => (x === "?" ? { n: 0, how: "?" } : /^[≥≤]/.test(x) ? { n: Number(x.slice(1)), how: x[0] as "≥" } : { n: Number(x), how: "=" });
const allows = ({ n, how }: Num, is: number): boolean => how === "?" || (how === "=" ? is === n : how === "≥" ? is >= n : is <= n);

/** All the page says of the turn's end. */
function read(page: { readonly pressable: () => Knot[] }) {
  const all = page.pressable()[0]!.up((k) => k.nodeName === "BODY")!.all();
  const having = (name: string): Knot[] => all.filter((k) => k.attrs.has(name));
  const above = (k: Knot, name: string): string | null => k.up((x) => x.attrs.has(name))?.attrs.get(name) ?? null;
  // A foe's second move of the turn, and the ones it does again, stand apart; a sign nothing comes of is faint.
  const chips = having("data-chip-glyph").filter((k) => above(k, "data-then-act") === null && !k.attrs.has("data-chip-idle"));
  const chipsBy = (name: string): ReadonlyMap<string, readonly Chip[]> => {
    const out = new Map<string, Chip[]>();
    for (const k of chips) {
      const at = above(k, name), [n = null, of = null] = ["data-chip-n", "data-chip-of"].map((x) => (k.attrs.has(x) ? Number(k.attrs.get(x)) : null));
      if (at !== null) out.set(at, [...(out.get(at) ?? []), { glyph: k.attrs.get("data-chip-glyph")!, n, of, times: Number(k.attrs.get("data-chip-times")), misses: k.attrs.has("data-chip-misses") }]);
    }
    return out;
  };
  const face = (n: Notch) => {
    const at = having("data-notch").find((k) => k.attrs.get("data-notch") === n)!, on = at.all();
    const one = (name: string): number => Number(on.find((k) => k.attrs.has(name))?.attrs.get(name) ?? 0);
    return {
      poor: at.attrs.has("data-poor"),
      wins: /wins the fight/.test(above(at, "data-tip-line") ?? ""),
      gives: new Map(on.filter((k) => k.attrs.has("data-gives")).map((k) => [k.attrs.get("data-gives")!, num(k.attrs.get("data-n")!)])),
      lights: one("data-lights"),
      energy: one("data-energy"),
      fells: having("data-fells").filter((k) => k.attrs.get("data-by") === n).reduce((t, k) => t + Number(k.attrs.get("data-n")), 0),
    };
  };
  return {
    /** What the turn leaves each foe and Daisy, the Heat and the Drag, where it changes them. */
    after: new Map(having("data-after-of").map((k) => [k.attrs.get("data-after-of")!, k.attrs.get("data-after-glyph") === "falls" ? num("0") : num(k.textContent.split(", ").at(-1)!)])),
    /** One the held card hits wears it beside that hit's number. */
    skulls: having("data-falls").length + having("data-chip-glyph").filter((k) => k.attrs.get("data-chip-glyph") === "falls").length + having("data-now-hit").filter((k) => k.all().some((x) => x.attrs.get("data-glyph") === "falls")).length,
    over: chipsBy("data-intent-of"),
    at: chipsBy("data-struck"),
    torn: [...new Set(having("data-torn").map((k) => Number(k.attrs.get("data-torn"))))].sort((a, b) => a - b),
    /** What the card held leaves of the energy, where it takes or gives any. */
    energy: having("data-energy-left").map((k) => Number(k.attrs.get("data-energy-left")))[0] ?? null,
    claimed: having("data-claimed").map((k) => Number(k.attrs.get("data-claimed"))),
    notch: { end: face("end"), highball: face("highball"), wide: face("wide") },
  };
}
type Said = ReturnType<typeof read>;

// ---- and what then comes -----------------------------------------------------------------------------------------------

const wrong: string[] = [];
const same = (what: string, says: unknown, is: unknown): void => void (JSON.stringify(says) !== JSON.stringify(is) && wrong.push(`${what}: says ${JSON.stringify(says)}, is ${JSON.stringify(is)}`));
/** How often each thing came: a sweep that never met one proves nothing of it. */
const met = { falls: 0, torn: 0, hits: 0, carriages: 0, drag: 0, strength: 0, wins: 0, alight: 0 };
/** And of what one boss each does. */
const bosses = { bursts: 0, comesBack: 0, betMet: 0, betMissed: 0, newGame: 0 };

const withEnergy = (s: GameState, energy: number): GameState => {
  const out = structuredClone(s);
  fightOf(out)!.player.energy = energy;
  return out;
};
/** The words the train tells the loss of a carriage by. */
const LOSES: ReadonlySet<string> = new Set(["loose", "saved", "pull", "tip", "cut", "kick"]);
/** The foes that go on as another once they fall. */
const GOES_ON = new Set(Object.values(game.content.enemies).flatMap((e) => foeDataOf(game, e.id)?.then?.foe ?? []).map(String));
/** What each foe's act told, in the order they acted. */
const actsOf = (xs: readonly LogEntry[]): (readonly GameEvent[])[] => xs.flatMap((x) => (!("block" in x) ? [] : x.block === "enemyAct" ? [flat(x.children)] : actsOf(x.children)));

/**
 * Holds what the page says of an end of the turn to that end. `now`: the fight as the page has it; `then`: as the turn is
 * ended on it, the card `held` let go first; `a`: whose acts are which.
 */
function holdsTo(where: string, says: Said, now: GameState, then: GameState, payload: string, a: TurnAhead, held?: number): void {
  const d = done(game, then, payload);
  const foes = fightOf(now)!.enemies.filter((e) => e.hp > 0).map((e) => ({ uid: Number(e.uid), id: `e${e.uid}`, hp: e.hp }));
  // The house her train runs into is what it was, and gone.
  const plates = [...foes.filter((f) => d.felled.get(f.uid) !== "leaves").map((f) => ({ id: f.id, hp: f.hp, is: d.hp.get(f.uid) ?? 0 })), { id: "hero", hp: now.run.hp, is: d.daisy }].map((p) => ({ ...p, left: says.after.get(p.id) ?? { n: p.hp, how: "=" as const } }));
  for (const { id, is, left } of plates) if (!allows(left, is)) wrong.push(`${where}: ${id} is left ${left.how}${left.n}, has ${is}`);
  // By what comes off the draw pile, or what a foe in smoke does: nobody can know.
  if (plates.some((p) => p.left.how !== "=")) return;
  const stood = foes.filter((f) => fightOf(then)!.enemies.some((e) => Number(e.uid) === f.uid && e.hp > 0));
  // A herd that is spared goes with her: nobody fells it.
  const felled = stood.filter((f) => d.felled.has(f.uid) && d.felled.get(f.uid) !== "spared").length;
  same(`${where}, how many fall`, says.skulls, felled + foes.length - stood.length);
  met.falls += felled;
  const [was, train] = [trainOf(now)!, trainOf(d.state)];
  // Who climbs onto a carriage as he falls: the Devil.
  const climbs = a.arrives.filter((x) => x.on !== null && GOES_ON.has(String(x.key)) && d.came.has(x.foe)).map((x) => x.foe);
  same(`${where}, the carriage he takes`, says.claimed, train === null ? [] : Object.entries(train.boarders).flatMap(([flatcar, uid]) => (climbs.includes(Number(uid)) ? [Number(flatcar)] : [])));
  // Where she falls, or the fight is won, the rest of the turn never comes.
  if (d.falls || d.won || train === null) return;
  for (const count of ["heat", "drag"] as const) {
    const left = says.after.get(count) ?? { n: was[count], how: "=" };
    if (left.how === "=") same(`${where}, the ${count}`, left.n, train[count]);
  }
  const lost = flat(d.events).flatMap((x) => (x.e === "mech" && LOSES.has(x.ev) && x.about?.card !== undefined && Number(x.about.card) !== held ? [Number(x.about.card)] : [])).sort((a, b) => a - b);
  same(`${where}, the carriages torn`, says.torn, lost);
  met.torn += lost.length;
  const acts = actsOf(d.events), order = a.acts.map((x) => x.foe);
  const sum = (chips: readonly Chip[] | undefined, ...glyphs: readonly string[]): number => (chips ?? []).filter((c) => glyphs.includes(c.glyph) && !c.misses).reduce((t, c) => t + (c.n ?? 0) * c.times, 0);
  // One just in stands with its next turn's move over it.
  const acting = stood.filter((f) => fightOf(then)!.enemies.some((e) => Number(e.uid) === f.uid && !e.justIn));
  for (const { uid, id } of acting) {
    const act = acts[order.indexOf(uid)] ?? [], over = says.over.get(id);
    const told = (ev: string): number => act.reduce((t, x) => t + (x.e === "mech" && x.ev === ev ? x.n : 0), 0);
    same(`${where}, ${id}, Drag`, sum(over, "drag"), told("drag"));
    met.drag += told("drag");
    // What it loses as it bursts, and how many of her places its train comes back beside; there its badge has another number.
    for (const [glyph, ev] of [["bursts", "bursts"], ["beside", "comesBack"]] as const) {
      same(`${where}, ${id}, ${ev}`, sum(over, glyph), told(ev));
      bosses[ev] += told(ev) > 0 ? 1 : 0;
    }
    // What a foe bets, and whether there is as much of it. One made as the turn ends stands alone, and is counted in the next.
    const bet = act.find((x) => x.e === "mech" && (x.ev === "betMet" || x.ev === "betMissed")), is = over?.find((c) => /^bet/.test(c.glyph));
    if (bet?.e === "mech") {
      same(`${where}, ${id}, the bet`, is && [is.of, is.n! >= is.of!], [bet.n, bet.ev === "betMet"]);
      bosses[bet.ev as "betMet" | "betMissed"]++;
    } else if (is !== undefined && !d.felled.has(uid)) {
      same(`${where}, ${id}, the next bet`, [is.n, is.of], [flat(d.events).flatMap((x) => (x.e === "mech" && x.ev === "newGame" && Number(x.about?.foe) === uid ? [x.n] : []))[0], null]);
      bosses.newGame++;
    }
    // What a burst takes of its Strength is its badge's to say, and what every Vulture gains for a carriage one of them holds; one an answering carriage fells first gains none.
    if (d.felled.has(uid) || told("bursts") > 0 || over?.some((c) => c.glyph === "hook")) continue;
    // A bottle held over the ground is still counted among those he will drink.
    if (held !== undefined && sum(over, "bottle") > 0) continue;
    const strength = act.flatMap((x) => (x.e === "status" && x.unit.unit === "enemy" && Number(x.unit.uid) === uid && x.status === "grit" ? [x.delta] : [])).at(-1) ?? 0;
    same(`${where}, ${id}, Strength`, sum(over, "grit", "bottle"), strength);
    met.strength += strength;
  }
  const money = then.run.gold - d.state.run.gold;
  same(`${where}, money`, acting.reduce((t, f) => t + sum(says.over.get(f.id), "rob"), 0), money);
  // Every blow, once: over its foe where it comes to Daisy, at the carriage where it comes to one. Not told apart here: a foe
  // that moves twice, one felled as it acts, a blow that goes through to the carriages behind, or one a fitting makes less.
  const all = acts.flat();
  if (new Set(order).size < order.length || a.daisy.none > 0 || all.some((x) => x.e === "defeated") || a.acts.some((x) => x.hits.some((h) => h.cars.some((c) => c.card !== h.struck)))) return;
  // What one that leaps in does as it comes stands by itself. A copy's share of a blow stands under the copy (`gives`).
  const dealt = acts.filter((_, i) => acting.some((f) => f.uid === order[i])).flat().reduce((t, x) => t + (x.e === "hit" && x.target.unit === "player" ? x.amount : x.e === "mech" && x.ev === "gives" ? -x.n : 0), 0);
  same(`${where}, all their blows`, acting.reduce((t, f) => t + sum(says.over.get(f.id), "hit"), 0) + [...says.at.values()].reduce((t, c) => t + sum(c, "car-hit"), 0), dealt);
  met.hits += dealt;
  // And each at the carriage it comes to: which that is, the forecast knows and the turn does not tell.
  if (a.acts.some((x) => x.wears !== null)) return;
  const { cars, laid } = trainOf(then)!, on = new Map([...Object.entries(cars).map(([flatcar, card]) => [Number(card), flatcar] as const), ...laid.map((x) => [Number(x.card), String(x.flatcar)] as const)]), lands: Record<string, number> = {};
  for (const h of a.acts.flatMap((x) => x.hits)) if (h.struck !== null && h.amount > h.none) lands[on.get(h.struck)!] = (lands[on.get(h.struck)!] ?? 0) + h.amount - h.none;
  same(`${where}, the blows by the carriage`, Object.fromEntries([...says.at].flatMap(([k, c]) => (sum(c, "car-hit") > 0 ? [[k, sum(c, "car-hit")]] : [])).sort()), Object.fromEntries(Object.entries(lands).sort()));
  met.carriages += Object.keys(lands).length;
}

/** Holds what stands on each notch to the pull, and one that can't be paid to the same pull with the energy for it. */
function facesHold(where: string, says: Said, s: GameState, f: FightObs): void {
  // Against a bet on it, and in the dark of the moon, damage is counted no further than the foe's move.
  const far = !(f.train.bets.some((b) => b.on === "damage") || Object.values(f.foes).some((x) => x?.moon?.now === 0));
  for (const n of NOTCHES) {
    const face = says.notch[n], at = `${where}, on ${n}`, would = n === "end" ? f.end : f.pulls[n].would;
    if (n !== "end") same(`${at}: can't be made`, face.poor, f.pulls[n].why !== null);
    // Players, 25 December: 0 damage on a pull no energy would make, for a fitting that forbids it or a train alight already.
    const { cars, laid, alight } = trainOf(s)!, on = [...Object.values(cars), ...laid.map((x) => x.card)], lit = n === "wide" && on.length > 0 && on.every((c) => c in alight);
    if (n !== "end" && (lit || !allowedFor(s, n, 99))) {
      if (on.length > 0) same(`${at}: gives, though it can't be made at any price`, [...face.gives], []);
      // A stranger, 25 December: "Wide open costs 3 energy: you have 2", for a pull that no energy makes.
      same(`${at}: asks for energy`, /energy/.test(f.pulls[n].why!), false);
      if (lit) met.alight++;
      continue;
    }
    if (would === null) continue;
    if (n !== "end" && !allowedFor(s, n, face.energy)) wrong.push(`${at}: costs more than ${face.energy}`);
    if (n !== "end" && face.energy > 0 && allowedFor(s, n, face.energy - 1)) wrong.push(`${at}: costs less than ${face.energy}`);
    const d = done(game, face.poor ? withEnergy(s, face.energy) : s, n === "end" ? "" : payloadOf({ lays: [], lever: n }));
    same(`${at}: how many fall`, face.fells, fightOf(s)!.enemies.filter((e) => e.hp > 0 && would.foes[String(e.uid)]!.sure && d.felled.has(Number(e.uid))).length);
    if (Object.values(would.foes).every((x) => x.sure)) same(`${at}: wins the fight`, face.wins, d.won);
    if (d.won) met.wins++;
    if (n === "end") continue;
    for (const [sign, gave] of [["hit", far ? d.damage : d.by.damage], ["guard", Math.max(0, d.by.block + d.met - fightOf(s)!.player.block)]] as const)
      if (!allows(face.gives.get(sign) ?? num("0"), gave)) wrong.push(`${at}: gives ${JSON.stringify([...face.gives])}, is ${sign} ${gave}`);
    if (n === "wide") same(`${at}: set alight`, face.lights, d.lit);
  }
}
/** Whether the rules take this pull with so much energy. */
const allowedFor = (s: GameState, lever: "highball" | "wide", energy: number): boolean => client.engine.step({ inner: withEnergy(s, energy), seam: [] }, `endTurn:${payloadOf({ lays: [], lever })}` as never).ok;

describe("what the page says of the turn's end", () => {
  // The owner, 5.87 and 21 December: "they give precise combat calculations". And 22 to 25 December, players, one by one: the
  // numbers stayed those of a notch the mouse had left; a card held over a foe was not counted; "Drag 1" over a foe whose
  // Drag came to nothing; a carriage torn that stood; the signs only one boss has.
  it("is what then comes, at each notch rested on and left, and with a card held", async () => {
    for (const [i, key] of FIGHT_KEYS.entries()) {
      const roll = dice(1954 + 104729 * (i + 1));
      // In every other fight a fitting stops the Drag they lay.
      let s = rolled(key, roll, i % 2 === 0 ? [] : ["sand_dome"]);
      for (let turn = 1; turn <= 3; turn++) {
        // In every third fight the second turn ends Wide open; nothing is laid on that train after, which is all alight.
        const lit = i % 3 === 0 && turn === 3, cards = (): string[] => keysOf(s).filter((k) => (lit ? /^play/ : /^play|(^|:)lay/).test(k));
        for (let n = 1 + roll(3); n > 0 && encOf(s) !== null; n--) {
          const can = cards();
          if (can.length > 0) s = press(s, can[roll(can.length)]!);
        }
        while (encOf(s)?.pending != null) s = press(s, keysOf(s)[0]!);
        if (encOf(s) === null || !keysOf(s).includes("endTurn:")) break;
        if (turn === 2) {
          const rich = { ...s, inner: withEnergy(s.inner, 9) }, wide = keysOf(rich).find((k) => k.endsWith(":wo"));
          s = i % 3 === 0 && wide !== undefined ? press(rich, wide) : press(s, "endTurn:");
          continue;
        }
        // On its third turn each foe has just what one of the notches takes, or 1 more: who falls, who fights on as another, which pull wins.
        if (turn === 3) {
          const f = client.engine.observe(s).fight!, by = f[NOTCHES[roll(3)]!] ?? f.end!;
          s = changed(s, (es) => es.enc.enemies.forEach((e) => void (e.hp = Math.max(1, e.hp - (by.foes[String(e.uid)]?.n ?? 0) + roll(2)))));
        }
        const f = client.engine.observe(s).fight!, where = `${key} turn ${turn}`;
        const page = await standing(storeOn(s));
        const still = read(page);
        facesHold(where, still, s.inner, f);
        // Two of the three each time, another one left out from fight to fight and from turn to turn.
        for (const [k, notch] of NOTCHES.entries()) {
          if (f[notch] === null || (i + turn) % 3 === k) continue;
          await page.point("data-notch", notch, MOUSE);
          holdsTo(`${where}, resting on ${notch}`, read(page), s.inner, s.inner, notch === "end" ? "" : payloadOf({ lays: [], lever: notch }), f[notch]!);
        }
        await page.point("data-notch", "none", MOUSE);
        same(`${where}, off the lever again`, read(page), still);
        const can = cards().filter((k) => (turn === 1 ? /(^|:)lay/ : /^play/).test(k)), held = (turn === 1) === (i % 4 < 2) ? can[roll(Math.max(1, can.length))] : undefined;
        const then = held === undefined ? null : press(s, held);
        if (held !== undefined && encOf(then!) !== null && encOf(then!)!.pending === null) {
          await page.holds(held);
          // Played on a phone, 27 December: with a card that costs 1 and gave 2 held over the field, the gauge said 3 to 2.
          same(`${where}, holding ${held}, the energy`, read(page).energy ?? encOf(s)!.player.energy, encOf(then!)!.player.energy);
          holdsTo(`${where}, holding ${held}`, read(page), s.inner, then!.inner, "", client.engine.observe(then!).fight!.end!, Number(/\d+/.exec(held)![0]));
          await page.putsBack();
          same(`${where}, nothing held again`, read(page), still);
        }
        await page.away();
        s = press(s, "endTurn:");
      }
    }
    expect(wrong).toEqual([]);
    expect(Object.entries(met).filter(([, n]) => n === 0)).toEqual([]);
  });

  // 23 to 24 December, players: the Devil climbed onto another carriage than the one with his hat, or onto one with none.
  it("is where the Devil climbs on as he falls, on a train of one carriage and of three", async () => {
    let s = begun("a3_devil", Array.from({ length: 5 }, () => "headbutt"));
    for (const on of [1, 2, 3]) {
      s = press(s, keysOf(s).find((k) => k.endsWith(`@${on}`))!);
      if (on === 2) continue;
      const near = changed(s, (es) => {
        es.enc.enemies.forEach((e) => void (e.hp = 2));
        es.enc.player.energy = 5;
      }), f = client.engine.observe(near).fight!;
      const page = await standing(storeOn(near));
      for (const notch of ["end", "highball"] as const) {
        await page.point("data-notch", notch, MOUSE);
        holdsTo(`${on} carriages, resting on ${notch}`, read(page), near.inner, near.inner, notch === "end" ? "" : ":hb", f[notch]!);
      }
      expect(read(page).claimed).toEqual([on]);
      await page.away();
    }
    expect(wrong).toEqual([]);
  });

  // 22 to 24 December, players and strangers, one boss after another: the sign only that one has came out otherwise than told.
  it("is the burst, the bet and the way back along her train that one boss each has", async () => {
    type Near = readonly [FightKey, Parameters<typeof changed>[1]];
    for (const [key, near] of [
      ...[4, 7].map((n): Near => ["a2_furnace", (es) => dropCinders(es, n)]),
      ...[90, 1].map((more): Near => ["a1_queen", (es, t) => { const e = es.enc.enemies[0]!; t.fight.notes["betMark:1"] = e.hp = changesAt(e.maxHp) + more; }]),
      ["a1_queen", (es, t) => { t.fight.notes["betBlock:1"] = 1; es.enc.enemies[0]!.hp = 90; es.enc.player.block = 50; }],
      ["a3_devil_table", (es) => { const e = es.enc.enemies[0]!; e.hp = halfOf(e.maxHp) + 1; }],
    ] as readonly Near[]) {
      let s = begun(key, Array.from({ length: 12 }, () => "headbutt"), { hp: 900 });
      for (const on of [1, 2, 3, 4]) s = press(press(s, keysOf(s).find((k) => k.endsWith(`@${on}`))!), "endTurn:");
      s = changed(changed(s, near), (es) => void (es.enc.player.energy = 9));
      const f = client.engine.observe(s).fight!, page = await standing(storeOn(s));
      for (const notch of NOTCHES) {
        await page.point("data-notch", notch, MOUSE);
        holdsTo(`${key}, resting on ${notch}`, read(page), s.inner, s.inner, notch === "end" ? "" : payloadOf({ lays: [], lever: notch }), f[notch]!);
      }
      await page.away();
    }
    expect(wrong).toEqual([]);
    expect(Object.entries(bosses).filter(([, n]) => n === 0)).toEqual([]);
  });

  // 23 December, a player on Hard: a Fence Rider was said to come with 15 health and came with 18; and the tenth that Death's hand takes was not in it.
  it("is the health of the foe another calls, on either difficulty and with Death's hand shaken", async () => {
    for (const [room, act, helper, difficulty, owed] of [["a1_drive", 1, "fence_rider", "hard", true], ["a1_drive", 1, "fence_rider", "regular", false], ["a2_wire", 2, "fence", "hard", false], ["a2_wire", 2, "fence", "regular", true]] as const) {
      let s: LtState = { inner: inFight(stopAt("find", { act, difficulty, train: owed ? { owed: { deaths_hand: { run: true } } } : {} }), room), seam: [] };
      const page = await standing(storeOn(s)), all = page.pressable()[0]!.up((k) => k.nodeName === "BODY")!.all();
      const [says] = all.flatMap((k) => (k.attrs.has("data-foe-badge") ? [/ with (\d+) health/.exec(k.attrs.get("data-tip-line")!)?.[1] ?? []].flat() : [])).map(Number);
      await page.away();
      const came = (): number | undefined => encOf(s)?.enemies.find((e) => String(e.enemy) === helper)?.maxHp;
      for (let n = 0; n < 6 && came() === undefined; n++) s = press({ ...s, inner: { ...s.inner, run: { ...s.inner.run, hp: s.inner.run.maxHp } } }, "endTurn:");
      expect([says, came() !== undefined], `${helper}, ${difficulty}`).toEqual([came(), true]);
    }
  });

  // 28 December, a player by hand on Regular: the cows in nightcaps wore a skull as the last of the others was to fall, lay on
  // their backs once it had, and nothing said that two of them ride along.
  it("is that the cows in nightcaps are spared, and what the fight paid says that they came along", async () => {
    let s: LtState = { inner: inFight(stopAt("find", { act: 3, difficulty: "regular" }), "a3_herd"), seam: [] };
    s = press(s, keysOf(s).find((k) => k.startsWith("lay:") && k.endsWith("@1"))!);
    s = changed(s, (es) => es.enc.enemies.forEach((e, i) => void (i === 0 ? (e.hp = 1) : i === 1 && (e.hp = 0))));
    const clock = new ManualClock(), store = storeOn(s, { clock }), page = await standing(store);
    await page.point("data-notch", "end", MOUSE);
    const herd = encOf(s)!.enemies[2]!, all = () => page.pressable()[0]!.up((k) => k.nodeName === "BODY")!.all();
    holdsTo("the herd", read(page), s.inner, s.inner, "", client.engine.observe(s).fight!.end!);
    expect(all().flatMap((k) => (k.attrs.has("data-spared") ? [`${k.attrs.get("data-spared")} ${k.textContent}`] : []))).toEqual([`${herd.uid} +2`]);
    await page.click({ detail: 1 });
    for (let ms = 0; store.getSnapshot().shell.busy && ms < 20000; ms += 100) await page.after(() => clock.advance(100));
    expect(all().flatMap((k) => (k.attrs.get("data-paid") === "cows" ? [k.textContent] : []))).toEqual(["+2"]);
    await page.away();
    expect(wrong).toEqual([]);
  });

  // 24 December, a stranger: a carriage her own card destroys as the turn ends stood whole and unmarked.
  it("is the carriage a card she lays destroys", async () => {
    // Milk It has the next card laid do its Play line too: Go Down Swinging's destroys the rear carriage.
    let s = begun("a1_gate", ["go_down_swinging", "brace", "brace", "brace", "milk_it"], { hp: 200 });
    s = press(press(s, keysOf(s).find((k) => /^lay:[^15]@2$/.test(k))!), "endTurn:");
    s = press(press(s, keysOf(s).find((k) => k.startsWith("play:5"))!), "lay:1@3");
    const [torn] = client.engine.observe(s).fight!.end!.loses;
    expect(torn).toBeDefined();
    const page = await standing(storeOn(s));
    await page.point("data-notch", "end", MOUSE);
    holdsTo("laid behind it", read(page), s.inner, s.inner, "", client.engine.observe(s).fight!.end!);
    expect(read(page).torn).toEqual([torn]);
    expect(wrong).toEqual([]);
  });

  // 26 December, ten first players: five coupled in the wrong order for the cows in the cab, and nothing on the train said so.
  it.each([["the front card laid last", ["lay:1@2", "lay:2@1"]], ["the front card laid first", ["lay:1@1", "lay:2@2"]]] as const)("is the card the cows in the cab climb aboard, %s", (_, lays) => {
    const s = lays.reduce(press, begun("a1_heelers", ["headbutt", "headbutt", "headbutt", "brace", "brace"], { fittings: ["salt_lick"] }));
    const page = redrawOver(storeOn(s), { w: 1728, h: 934 }, "desk");
    const marked = page.slice(0, page.indexOf(" data-boards=")).match(/ data-card-zone="lay:\d+"/g)?.at(-1);
    const left = trainOf(press(s, "endTurn:").inner)!;
    expect([marked, page.split(" data-boards=").length - 1]).toEqual([` data-card-zone="lay:${Object.keys(left.cars).find((f) => left.cows[String(left.cars[f])] !== undefined)}"`, 1]);
  });

  // 22 December, a player: after a Highball the page went on with the numbers of the notch the mouse still stood on.
  it("is the new turn's own once the lever is pulled, the mouse still on the notch", async () => {
    const s = press(begun("a1_heelers", ["headbutt", "headbutt", "headbutt", "brace", "brace"]), "lay:1@1");
    const clock = new ManualClock(), store = storeOn(s, { clock });
    const page = await standing(store);
    await page.point("data-notch", "highball", MOUSE);
    await page.click({ detail: 1 });
    for (let ms = 0; store.getSnapshot().shell.busy && ms < 20000; ms += 100) await page.after(() => clock.advance(100));
    const now = store.getSnapshot().model.obs!.inner.screen;
    expect(now.view === "encounter" && now.turn).toBe(2);
    const says = read(page);
    await page.away();
    expect(says).toEqual(read(await standing(storeOn(press(s, "endTurn::hb")))));
  });
});

describe("a foe's moves to come, on its card", () => {
  type Move = readonly (readonly [string, string])[];
  const store = storeOn(begun("a1_heelers", ["brace"]));
  /** The moves its card shows, by their signs and numbers: those that come once, then the round. */
  const told = (e: EnemyView, f: FightObs): readonly Move[] => {
    const extra = comingExtra(e, f.coming[String(e.uid)], true);
    if (extra === undefined) return [];
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(BoxContext.Provider, { value: DESK }, extra.node)));
    return html.split("data-coming-move").slice(1).map((m) => [...m.matchAll(/data-coming-sign="([^"]*)" data-coming-n="([^"]*)"/g)].map((x) => [x[1]!, x[2]!] as const));
  };
  const over = (e: EnemyView): Move => enemyPlate(e, null, false).intent!.chips.map((c) => [c.glyph, chipNumber(c)] as const);
  const seen = (s: LtState) => {
    const o = client.engine.observe(s);
    return o.inner.screen.view !== "encounter" || o.fight == null ? null : { foes: o.inner.screen.enemies, fight: o.fight };
  };

  // 24 December, a player: a Fence Rider was said to hit for 14 next and hit for 16, the Strength it would have by then left out.
  it("are the signs that stand over it when their turns come, number for number, in every fight", () => {
    let held = 0;
    for (const key of FIGHT_KEYS) {
      let s = begun(key, Array.from({ length: 8 }, () => "brace"));
      const turns: NonNullable<ReturnType<typeof seen>>[] = [];
      for (let now = seen(s); turns.length < 5 && now !== null; now = seen(s)) {
        turns.push(now);
        s = press(s, "endTurn:");
        while (encOf(s)?.pending != null) s = press(s, keysOf(s)[0]!);
      }
      for (const [t, now] of turns.entries())
        for (const e of now.foes) {
          const own = now.fight.foes[String(e.enemy)];
          for (const [i, move] of told(e, now.fight).filter((_, n) => own?.twice !== true || n % 2 === 0).entries()) {
            const then = turns[t + 1 + i + (e.justIn ? 1 : 0)]?.foes.find((x) => x.uid === e.uid);
            // What it calls in stands there by then, and hits in the place of the call.
            if (then?.intent == null || move.some(([glyph]) => glyph === "arrive")) continue;
            const came = over(then), at = `${key}, turn ${t + 1}: ${e.name}, ${i + 1} on`;
            expect(move.map(([glyph]) => glyph), at).toEqual(came.map(([glyph]) => glyph));
            // How much for each of what it counts is no number of the whole; what lies in the discard pile by then, or is left in the bottles, nobody knows.
            if (own?.bursts === undefined && !move.some(([glyph]) => glyph === "bottle")) for (const [k, sign] of move.entries()) if (/^[\d×]*$/.test(sign[1])) expect(sign, at).toEqual(came[k]);
            held++;
          }
        }
    }
    expect(held).toBeGreaterThan(200);
  });
});
