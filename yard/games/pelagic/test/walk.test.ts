// The promise of the page (docs/yard/TESTS.md, "a promise of the game"; the owner, 2026-12-18: a preview is "as accurate as
// actual combat"), over random fights that meet every hunt and play every card and every keepsake: what an action is said to
// do is what it does, what is listed is allowed and can be typed, a step never changes its input, and no card is lost.
// One who has changed the round plays more: from yard/, FIGHTS=1000 node_modules/.bin/vitest run games/pelagic/test/walk.test.ts

import { expect, it } from "vitest";
import type { Action, GameState, LegalAction, LogEntry } from "../../../packages/core/src/index.ts";
import { endTurnNames, inCommon, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { actionNames, parseCommand } from "../../../packages/protocol/src/index.ts";
import { game } from "../content/index.ts";
import { SLICE_KEEPSAKES } from "../content/keepsakes.ts";
import { ARM, FIGHTS } from "../content/keys.ts";
import { ahead } from "../mechanics/fall/ahead.ts";
import { kinBlocks, strikesOn } from "../mechanics/fall/block.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import { leftOf } from "../mechanics/fall/floor.ts";
import { fallEndTurn } from "../mechanics/fall/payload.ts";
import { creatureName } from "../mechanics/fall/say.ts";
import { fallOf } from "../mechanics/state.ts";
import type { FallPayload, Told, ToldOf } from "../mechanics/types.ts";
import { FALL, FALL_EV, parsePayload, payloadText } from "../mechanics/types.ts";
import { fightOf, flat, read } from "./helpers/fight.ts";

const PLAYED = Number(process.env["FIGHTS"] ?? 60);
const CARDS = Object.keys(game.content.cards).filter((k) => cardOf(game, k) !== null && cardOf(game, k)!.kind !== "source" && !/^(?:kit|kin)_/.test(k));
const LAID = Object.keys(game.content.cards).filter((k) => cardOf(game, k)?.kind === "source" && cardOf(game, k)?.source?.basic !== true);
const KEEPSAKES = Object.keys(SLICE_KEEPSAKES).map(idOf);
const SOURCES = ["source_glow", "source_drift", "source_heat"];

/** A small keyed generator: the same picks on every machine. */
function dice(seed: number): (n: number) => number {
  let x = seed | 0;
  return (n) => {
    x = (x + 0x6d2b79f5) | 0;
    let t = Math.imul(x ^ (x >>> 15), 1 | x);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % n;
  };
}

const plain = (x: unknown): unknown => JSON.parse(JSON.stringify(x));

/** The fall's events of a step in order, short of the next turn and of a won fight's close; and how many came before the first card nobody had seen. */
function happened(events: readonly LogEntry[]): { readonly told: readonly Told[]; readonly from: number | null } {
  const told: Told[] = [];
  let from: number | null = null;
  let over = false;
  const walk = (xs: readonly LogEntry[]): void => {
    for (const x of xs) {
      if (over) return;
      if ("children" in x) walk(x.children);
      else if (x.e === "turnStarted") over = true;
      else if (x.e === "cardMoved" && x.from === "unseen") from ??= told.length;
      else if (x.e === "mech" && x.by === FALL && x.ev !== FALL_EV.deed) {
        const own = x.about?.own as unknown as ToldOf;
        if (own.gives !== "run") told.push({ ...own, ev: x.ev as Told["ev"], n: x.n });
      }
    }
  };
  walk(events);
  return { told, from };
}

/** What a play may change beside her cards and her mana; `all`: those too. */
function table(s: GameState, all: boolean): unknown {
  const es = read(game, s);
  const f = fallOf(es)!;
  const foes = es.enc.enemies.map((e) => [e.uid, e.hp, e.maxHp]);
  if (all) return plain({ f, foes, hp: es.run.hp, hand: es.enc.piles.hand.map((h) => h.uid), spent: es.enc.piles.discard });
  return plain({ followers: f.followers, marks: f.foes, sources: f.sources.map((x) => x.card), kept: f.kept, aside: f.aside, fall: f.fall, foes, hp: es.run.hp });
}

/** Her followers that came, went or have another body than before, and that no sentence of the log names (2026-12-22: One Body and others said nothing, or too little). What Cough It Up takes of one's growth is not said by its name. */
function unsaid(before: GameState, after: GameState, log: string): readonly string[] {
  const bodies = (s: GameState) => new Map(fallOf(read(game, s))!.followers.map((f) => [`${creatureName(game, f.key, f.tier)} ${f.id}`, { growth: f.growth, body: JSON.stringify([f.power, f.toughness, f.damage, f.pump, f.stung]) }]));
  const [was, is] = [bodies(before), bodies(after)];
  return [...new Set([...was.keys(), ...is.keys()])].filter((k) => (was.get(k)?.body !== is.get(k)?.body || was.get(k)!.growth < is.get(k)!.growth) && !log.includes(k));
}

/** What must hold between any two steps of a fight. */
function wrong(s: GameState): string | null {
  if (s.screen.screen !== "encounter") return null;
  const es = read(game, s);
  const f = fallOf(es)!;
  const { piles } = es.enc;
  const lies = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen, ...piles.discard, ...piles.exhausted, piles.resolving ?? []].flat() as unknown as number[];
  const shown = JSON.stringify(es.enc.pending);
  const named = (uids: readonly number[]): string => uids.map((c) => es.run.deck[c as never]!.card).join(", ");
  // A kin that is hers for the run has a card from the next fight on; cards she looks at lie in what waits for her.
  const lost = Object.keys(es.run.deck).map(Number).filter((c) => lies.filter((x) => x === c).length !== 1 && !named([c]).startsWith("kin_") && !new RegExp(`\\b${c}\\b`).test(shown));
  if (lost.length > 0) return `${named(lost)} not in one place`;
  const bodies = f.followers.flatMap((x) => [x, ...x.guests]);
  const out = [...bodies.flatMap((x) => (x.card === null ? [] : [x.card])), ...f.sources.map((x) => x.card)];
  const both = out.filter((c, i) => out.indexOf(c) !== i || (c !== (piles.resolving as unknown) && !(piles.exhausted as unknown as number[]).includes(c)));
  if (both.length > 0) return `${named(both)} in two places`;
  if (f.fall < 0 || Object.values(f.mana).some((n) => n < 0)) return "less than nothing";
  if (f.followers.some((x) => !(leftOf(es, f, x) > 0))) return "one who has sunk still stands";
  const odd = /[^,{[]*(?:null|NaN)[^,}\]]*/.exec(JSON.stringify([f.mana, f.fall, f.ledger, bodies.map((x) => [x.power, x.toughness, x.growth, x.damage, x.pump, x.stung])]));
  return odd === null ? null : `a number that is none: ${odd[0]}`;
}

/** With nobody in the way each strike lands as the number over it, but for what her turn's end does to it first. */
function numbersHold(s: GameState): void {
  const es = read(game, s);
  const strikes = strikesOn(es, fallOf(es)!, []);
  // The Barracudinas strike as often as the health they have left says, and her turn's end may take some.
  if (es.enc.enemies[0]?.enemy === "hunter_a1_barracudinas") return;
  const idle = ahead(game, s, { t: "endTurn", payload: "" })!;
  const changed = (t: Told): boolean => t.ev === "dazzle" || t.ev === "missed" || t.ev === "second" || t.ev === "meal" || t.ev === "circles" || (t.ev === "stung" && t.who !== undefined && "e" in t.who);
  if (idle.unknown.draws > 0 || strikes.some((x) => x.hidden === true || x.flags.includes("beckon")) || idle.told.some(changed) || read(game, idle.after).enc.outcome === "victory") return;
  if (strikes.reduce((n, x) => n + x.amount, 0) >= s.run.hp) return;
  expect(idle.told.flatMap((t) => (t.ev === "reaches" ? [t.n] : t.ev === "bitten" ? [t.strike!.n] : []))).toEqual(strikes.map((x) => x.amount).filter((n) => n > 0));
}

/** Orders a player could give: some the game proposes, with a few of them changed. */
function someOrders(s: GameState, roll: (n: number) => number): string {
  const es = read(game, s);
  const from = [...fallEndTurn.search!.seeds(es, true), ...fallEndTurn.menu(es)];
  let payload = from[roll(from.length)]!;
  for (let i = roll(4); i > 0; i--) {
    const more = fallEndTurn.search!.grow!(es, payload);
    if (more.length > 0) payload = more[roll(more.length)]!;
  }
  return payload;
}

/** One action, told first and then done. */
function told(s: GameState, action: Action): GameState {
  const before = JSON.stringify(s);
  const said = ahead(game, s, action)!;
  const ends = action.t === "endTurn";
  const es = read(game, s);
  const blocks = ends ? kinBlocks(es, fallOf(es)!, (parsePayload(action.payload) as FallPayload).orders).map((b) => [b.kin, b.striker]) : [];
  if (ends) numbersHold(s);
  const r = step(game, s, action);
  if (!r.ok) throw new Error(`refused: ${r.rejected.reason}`);
  expect(JSON.stringify(s), "its input").toBe(before);
  const did = happened(r.events);
  const { from } = said.unknown;
  // A strike in the dark is not foretold, and nor is the card that comes of whom it sinks.
  if (said.blind.length === 0) {
    expect(from === null, "a card nobody has seen").toBe(did.from === null);
    // The health that the arm of It Grows Back is, she has again as she wins: that is not foretold.
    const given = (xs: readonly Told[], to: number | null): unknown => plain(xs.slice(0, to ?? undefined).filter((t) => t.ev !== "heals" || t.cause?.key !== ARM.key));
    expect(given(said.told, from)).toEqual(given(did.told, did.from));
    if (from !== null) {
      // Past that card, what comes the same with any others on top of the deck comes too. Which card is given up at the hand's limit is not told by its name.
      const says = (xs: readonly Told[]): string[] => xs.map((t) => (t.ev === FALL_EV.spend ? t.ev : JSON.stringify(t)));
      const sure = inCommon([said, ...said.others()].map((x) => says(x.told)));
      expect(inCommon([sure, says(did.told)]), "past a card nobody has seen").toEqual(sure);
    }
  }
  const now = r.state;
  if (from !== null || now.screen.screen !== "encounter") return now;
  if (!ends) {
    expect(table(said.after, true)).toEqual(table(now, true));
    // What says nothing does nothing.
    if (action.t !== "scryPlace" && said.told.every((t) => t.ev === FALL_EV.sounds)) expect(table(now, false), "it says nothing").toEqual(table(s, false));
    const log = flat(r.events).flatMap((e) => (e.e === "mech" && e.told !== undefined ? [e.told] : [])).join(" ");
    expect(unsaid(s, now, log), "changed, and nothing says so").toEqual([]);
  } else if (said.blind.length === 0) {
    // One that leaves and joins again in the round has another number then.
    const met = did.told.flatMap((t) => (t.ev === "block" ? [[(t.foe as { readonly e: number }).e, (t.who as { readonly f: number }).f]] : []));
    if (did.told.every((t) => t.ev !== "leave")) expect(met, "whom the kin block").toEqual(expect.arrayContaining(blocks));
    expect(new Set(met.map(([kin]) => kin)).size, "one block each").toBe(met.length);
    const then = read(game, now);
    const bare = (xs: readonly { readonly ref: unknown; readonly amount: number }[]): unknown => xs.map((x) => [x.ref, x.amount]);
    expect(bare(said.next), "what the hunt does next").toEqual(bare(strikesOn(then, fallOf(then)!, [])));
  }
  return now;
}

/** Her orders are said in words, and typed back they are the same, the strikers in their order (2026-12-23: two said together struck before one between them). */
function orders(s: GameState, payload: string): void {
  const bare = (text: string): unknown => {
    const { orders: all, ...more } = parsePayload(text) as FallPayload;
    return { ...more, strikers: all.filter((o) => o.kind === "s").map((o) => o.follower), all: all.map((o) => JSON.stringify(o)).sort() };
  };
  const text = payloadText(parsePayload(payload) as FallPayload);
  const name = endTurnNames(game, s, [{ key: text, action: { t: "endTurn", payload: text } } as LegalAction])![text]!;
  const read = parseCommand(name, [], observe(game, s), game);
  expect(read.ok && read.legal.action.t === "endTurn" ? bare(read.legal.action.payload) : read, name).toEqual(bare(text));
}

/** Every action that is listed, typed back as it is listed, with the list at hand and without. */
function typed(s: GameState): void {
  const obs = observe(game, s);
  const named = actionNames(obs);
  for (const { name, legal } of named) for (const list of [named, []]) if (list.length > 0 || ["play", "mech", "endTurn"].includes(legal.action.t)) expect(parseCommand(name, list, obs, game), name).toMatchObject({ ok: true, legal: { key: legal.key } });
}

function playOne(seed: number, played: Set<string>): void {
  const roll = dice(seed);
  const pick = <T>(xs: readonly T[]): T => xs[roll(xs.length)]!;
  const left = CARDS.filter((c) => !played.has(c));
  const deck = [...SOURCES, ...SOURCES, pick(LAID), ...Array.from({ length: 14 }, (_, i) => pick(i % 2 === 0 && left.length > 0 ? left : CARDS))];
  const fight = FIGHTS[seed % FIGHTS.length]!;
  const keepsakes = [...new Set([0, 1, 2].map((i) => KEEPSAKES[(3 * seed + i) % KEEPSAKES.length]!))];
  let s = fightOf(game, idOf(fight.key), deck, { seed: seed + 1, act: fight.act, hp: 120 + roll(120), keepsakes, practised: deck.map((_, i) => i).filter(() => roll(3) === 0) });
  for (let i = 0; i < 45 && s.screen.screen === "encounter"; i++) {
    // Mana for all of it, so that much is played.
    if (roll(2) === 0) fallOf(read(game, s))!.mana.any += 3;
    const legal = legalActions(game, s);
    const plays = legal.filter((l) => l.action.t !== "endTurn");
    const ends = legal.length > plays.length && (plays.length === 0 || roll(7) === 0);
    const action = ends ? { t: "endTurn" as const, payload: someOrders(s, roll) } : pick(plays).action;
    try {
      if (i === 7) typed(s);
      if (action.t === "endTurn") orders(s, action.payload);
      if (action.t === "play") played.add(read(game, s).run.deck[action.card]!.card);
      s = told(s, action);
      expect(wrong(s)).toBeNull();
    } catch (e) {
      (e as Error).message = `fight ${seed} (${fight.key}), step ${i}, ${JSON.stringify(action)}: ${(e as Error).message}`;
      throw e;
    }
  }
}

it(`what is shown is what happens, over ${PLAYED} random fights with every hunt, card and keepsake`, () => {
  const played = new Set<string>();
  // A pool that has grown gets a few fights more, till each card has been played.
  for (let seed = 1; seed <= PLAYED || (seed <= 3 * PLAYED && CARDS.some((c) => !played.has(c))); seed++) playOne(seed, played);
  expect(CARDS.filter((c) => !played.has(c))).toEqual([]);
}, 30_000 + 1_000 * PLAYED);
