// Every card and keepsake there is, those of later steps too, in fights played at random: whatever is let go, on whatever
// floor, the fight goes on, every way the game lists is a way it takes, and no card is lost or in two places.

import { expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../packages/core/src/index.ts";
import { NAMED_KEEPSAKES } from "../content/keepsakes.ts";
import { FIGHTS } from "../content/keys.ts";
import { cardOf, idOf } from "../mechanics/fall/data.ts";
import { leftOf } from "../mechanics/fall/floor.ts";
import { fallEndTurn } from "../mechanics/fall/payload.ts";
import { fallOf } from "../mechanics/state.ts";
import { fightOf, flat, packWith, read } from "./helpers/fight.ts";

const PLAYED = Number(process.env["FIGHTS"] ?? 150);
const FIRST = Number(process.env["FIRST"] ?? 1);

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

const all = packWith();
const CARDS = Object.keys(all.content.cards).filter((k) => cardOf(all, k) !== null && !k.startsWith("source_") && !k.startsWith("kit_") && !k.startsWith("kin_"));
const KEEPSAKES = Object.keys(NAMED_KEEPSAKES).map(idOf);
const SOURCES = ["source_glow", "source_drift", "source_heat"];

/** What must hold between any two steps of a fight. */
function wrong(g: Game, s: GameState): string | null {
  if (s.screen.screen !== "encounter") return null;
  const es = read(g, s);
  const fall = fallOf(es)!;
  const { piles } = es.enc;
  const lies = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen, ...piles.discard, ...piles.exhausted, ...(piles.resolving === null || piles.resolving === undefined ? [] : [piles.resolving].flat())] as unknown as number[];
  const shown = es.enc.pending === null ? "" : JSON.stringify(es.enc.pending);
  const cards = Object.keys(es.run.deck).map(Number);
  // A kin that is hers for the run has a card from the next fight on; cards she looks at lie in what waits for her.
  const lost = cards.filter((c) => lies.filter((x) => x === c).length !== 1 && !es.run.deck[c as never]!.card.startsWith("kin_") && !new RegExp(`\\b${c}\\b`).test(shown));
  if (lost.length > 0) return `${lost.map((c) => es.run.deck[c as never]!.card).join(", ")} not in one place`;
  const bodies = fall.followers.flatMap((f) => [f, ...f.guests]);
  const out = [...bodies.flatMap((f) => (f.card === null ? [] : [f.card])), ...fall.sources.map((x) => x.card)];
  if (new Set(out).size !== out.length) return "one card has two bodies";
  // The card whose play a look holds up lies between the piles.
  const both = out.filter((c) => c !== (piles.resolving as unknown as number | null) && !(piles.exhausted as unknown as number[]).includes(c));
  if (both.length > 0) return `${both.map((c) => es.run.deck[c as never]!.card).join(", ")} on the floor and in a pile`;
  if (new Set(bodies.map((f) => f.id)).size !== bodies.length) return "two bodies of one id";
  if (fall.followers.length > 6 || es.enc.enemies.length > 7) return "too many on the floor";
  if (fall.fall < 0 || Object.values(fall.mana).some((n) => n < 0)) return "less than nothing";
  if (fall.followers.some((f) => !(leftOf(es, fall, f) > 0))) return "one who has sunk still stands";
  const odd = /[^,{[]*(?:null|NaN|undefined)[^,}\]]*/.exec(JSON.stringify([fall.mana, fall.fall, fall.ledger, bodies.map((f) => [f.power, f.toughness, f.growth, f.damage, f.pump, f.stung])]));
  return odd === null ? null : `a number that is none: ${odd[0]}`;
}

function playOne(seed: number, played: Set<string>): void {
  const roll = dice(seed);
  const pick = <T>(xs: readonly T[]): T => xs[roll(xs.length)]!;
  // Some of every deck are cards nobody has played yet, so that none is missed by luck.
  const left = CARDS.filter((c) => !played.has(c));
  const deck = [...SOURCES, ...SOURCES, ...Array.from({ length: 16 }, (_, i) => pick(i % 4 === 0 && left.length > 0 ? left : CARDS))];
  const fight = pick(FIGHTS);
  const keepsakes = [...new Set(Array.from({ length: roll(6) }, () => pick(KEEPSAKES)))];
  let s = fightOf(all, idOf(fight.key), deck, { seed: seed + 1, act: fight.act, hp: 60 + roll(60), keepsakes, practised: deck.map((_, i) => i).filter(() => roll(2) === 0) });
  for (let i = 0; i < 400 && s.screen.screen === "encounter"; i++) {
    // Mana for all of it, so that much is played.
    if (roll(3) === 0) fallOf(read(all, s))!.mana.any += 3;
    const plays = legalActions(all, s).filter((l) => l.action.t !== "endTurn");
    const es = read(all, s);
    const ends = roll(8) === 0 || plays.length === 0;
    const refused = ends && (es.enc.pending !== null || fallOf(es)!.stones.colours === null);
    const { key, action } = ends && !refused ? { key: "END TURN", action: { t: "endTurn" as const, payload: pick(fallEndTurn.menu(es)) } } : pick(plays);
    const at = `seed ${seed}, step ${i}, ${key} (${action.t === "play" ? es.run.deck[action.card]?.card : ""})`;
    try {
      const r = step(all, s, action, { events: i % 4 === 0 });
      if (!r.ok) throw new Error(`refused: ${r.rejected.reason}`);
      if (action.t === "play") played.add(es.run.deck[action.card]!.card);
      s = r.state;
      const words = /undefined|NaN|\[object/.exec(JSON.stringify(flat(r.events as never)));
      if (words !== null) throw new Error(`it says ${words[0]}`);
      const w = wrong(all, s);
      if (w !== null) throw new Error(w);
    } catch (e) {
      throw new Error(`${at}: ${(e as Error).message}`, { cause: e });
    }
  }
}

it(`every card is let go in ${PLAYED} random fights, and no card is lost`, () => {
  const played = new Set<string>();
  const wrongs: string[] = [];
  for (let seed = FIRST; seed < FIRST + PLAYED; seed++) {
    try {
      playOne(seed, played);
    } catch (e) {
      const at = ((e as { cause?: Error }).cause?.stack ?? "").split("\n").slice(1, 5).map((l) => l.trim().replace(/^at (\S+).*\/(\S+)$/, "$1 $2"));
      wrongs.push(`${(e as Error).message} | ${at.filter((l) => l.includes("pelagic") || !l.includes("node_modules")).join(" < ")}`);
    }
  }
  expect(wrongs).toEqual([]);
  expect(CARDS.filter((c) => !played.has(c))).toEqual([]);
}, 180_000);
