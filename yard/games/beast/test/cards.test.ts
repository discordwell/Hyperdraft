// What a card's words say is what its play gives (KEPT.md, bugs 4, 33 and 64; 2026-12-13 to 12-25), for every card of the game
// at both faces.

import { describe, expect, it } from "vitest";
import type { CardUid, EnemyUid, GameState } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions, observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KINDS, KIND_KEYS, kindId } from "../mechanics/cage/cards.ts";
import { famOf } from "../mechanics/cage/ops/index.ts";
import { cageCardText } from "../mechanics/cage/words.ts";
import type { CageState, TrophyKey } from "../mechanics/types.ts";
import { CAGE, ROUTES, TROPHY_KEYS } from "../mechanics/types.ts";
import { act, cageIn, edit, read } from "./helpers/cage-fixture.ts";
import { faceFright, faceOthers } from "./helpers/face-fright.ts";
import type { FoeFight } from "./helpers/foe-fight.ts";
import { foeFight, plain, playIn, viewOf } from "./helpers/foe-fight.ts";

const FACES = KIND_KEYS.flatMap((k) => [0, 1].map((tier) => [k, tier] as const));

/** Things that ask nothing, with nerve enough that none runs in, and the card in the hand. `rich`: a fight where every count finds something, and a cage no bars hold. `down`: the cards played before it, each made better. */
function room(k: KindKey, tier: number, { rich = false, alone = false, trophies = [], down = [] }: { readonly rich?: boolean; readonly alone?: boolean; readonly trophies?: readonly TrophyKey[]; readonly down?: readonly KindKey[] }): FoeFight {
  const loose = Array(alone ? 1 : 3).fill("monitor") as string[];
  const f = foeFight([...loose, ...(rich ? [{ key: "guard", in: true, panic: 40 } as const] : [])], [[k, tier], "surprise", "surprise", ...down.map((x) => [x, 1] as const)], { trophies, bars: rich ? 11 : 0, pile: Array(24).fill("surprise") });
  const s = edit(plain(f.s), (es, c) => {
    for (const e of es.enc.enemies.slice(0, loose.length)) [e.hp, e.maxHp] = [900, 900];
    // A card came before it: Chills land with the turn's first.
    es.enc.turnState.played = 1;
    if (!rich) return;
    const p = es.enc.piles;
    p.exhausted.push(p.unseen.pop()!, p.unseen.pop()!);
    Object.assign(c, { hype: 12, noise: 8, drawn: 2 });
    Object.assign(famOf(c, "turn"), { turn: 3, plays: 2, quiet: 4 });
    es.enc.player.block = 9;
    famOf(c, "dread").creep[String(f.things[1])] = { "-1": 4 };
    c.cells.push({ heads: 1, kinds: [es.enc.enemies[0]!.enemy], classes: ["safe"], row: 1, hundred: true });
  }, game);
  return down.reduce<FoeFight>((g, _, i) => playIn(g, 3 + i), { ...f, s });
}

/** The card's words as they stand in the hand, held over a thing or over none. */
const says = (f: FoeFight, on: number | null): string => {
  const es = read(f.s, game), uid = f.hand[0]!, inst = es.run.deck[uid]!;
  return cageCardText(game, game.content.cards[inst.card]!, inst.tier, es.run.relics, { run: es.run, fight: es, inHand: uid as CardUid, card: uid }, on === null ? null : (f.things[on] as unknown as EnemyUid))!;
};

type Gives = { readonly marked: boolean; readonly Block: number; readonly Hype: number; readonly bars: number; readonly cards: number; readonly used: number; readonly noise: number; readonly chills: readonly number[]; readonly fright: readonly number[] };
function has(f: FoeFight): Omit<Gives, "marked"> & { readonly marks: string } {
  const c = cageIn(f.s, game), { things } = viewOf(f), { player, piles } = read(f.s, game).enc;
  const chills = f.things.map((uid) => Object.values(famOf(c, "dread").creep[String(uid)] ?? {}).reduce((a, b) => a + b, 0));
  const marks = JSON.stringify([things.map((t) => t.marks), { ...c.fam, turn: null }]);
  return { marks, Block: player.block, Hype: c.hype, bars: c.bars, cards: piles.hand.length, used: piles.exhausted.length, noise: c.noise, chills, fright: things.map((t) => t.fright + t.panic) };
}

/** The card played on a thing of the row, or on none where it aims at none, every choice it gives made, but no card given up past `give` that need not be: what it gave. Null where it cannot be played. */
function gives(f: FoeFight, on: number, give = 0): Gives | null {
  const pick = legalAction(game, f.s, `play:${f.hand[0]}:e${f.things[on]}`) ?? legalAction(game, f.s, `play:${f.hand[0]}`);
  if (pick === null) return null;
  let s = act(f.s, pick.key, game).state, left = give;
  while (s.screen.screen === "encounter" && s.screen.enc.pending !== null) {
    const { choice } = s.screen.enc.pending, first = choice.choice === "exhaustFromHand" && choice.by === undefined && left-- <= 0 ? "doneChoosing" : "chooseCard";
    s = act(s, (legalActions(game, s).find((l) => l.action.t === first) ?? legalActions(game, s)[0]!).key, game).state;
  }
  const [was, is] = [has(f), has({ ...f, s })], less = (a: readonly number[], b: readonly number[]) => a.map((x, i) => x - b[i]!);
  // The card itself has left the hand.
  return { marked: is.marks !== was.marks, Block: is.Block - was.Block, Hype: is.Hype - was.Hype, bars: is.bars - was.bars, cards: is.cards - was.cards + 1, used: is.used - was.used, noise: is.noise - was.noise, chills: less(is.chills, was.chills), fright: less(is.fright, was.fright) };
}

const GAIN = { Block: /(?:Gain|gain) (\d+) Block/, Hype: /(?:Gain|gain) (\d+) Hype/, bars: /(?:Put up|and) (\d+) bars?/, cards: /(?:Draw|draw) (a|\d+)(?: cards?|, keep)/, chills: /Give (?:a thing|a loose thing|every loose thing|loose things) (\d+) Chills?/ } as const;
/** What the words say it gives of one thing, all their sentences together; `had`: what he has of it before. Null where they say none, or leave it to what it finds. */
function said(text: string, what: keyof typeof GAIN, had = 0): number | null {
  // A doubling says what he then has.
  const to = what === "bars" || what === "Hype" ? new RegExp(`ouble your ${what} \\(to (\\d+)\\)`).exec(text)?.[1] : undefined;
  if (to !== undefined) return Number(to) - had;
  let sum: number | null = null;
  // The cards he may use up first are his to choose.
  if (what === "cards" && text.includes("You may use up")) return null;
  for (const s of text.split(/(?<=\.) | and (?=gain)/)) {
    // What it does later, or if.
    if (/^(This|Dare|Until|While|Each|If|You may|Pick)/.test(s)) continue;
    const m = GAIN[what].exec(s) ?? (/^(?:Double|Turn) .*(bars|Hype) \(/.exec(s)?.[1] === what ? ["", "0"] : null);
    if (m === null) continue;
    const both = /\((\d+) and (\d+) now\)/.exec(s), now = both?.[what === "bars" ? 2 : 1] ?? /\((\d+) now\)/.exec(s)?.[1];
    // With no number now, a count found nothing: the floor before it is all the card gives. One with no floor leaves it to what it finds, and one by each thing's own Fright to the thing.
    if (now === undefined && (/its Fright/.test(s) || (/for (each|every)/.test(s) && !/plus|, \+/.test(s)))) return null;
    sum = (sum ?? 0) + (now !== undefined ? Number(now) : m[1] === "a" ? 1 : Number(m[1])) - (/keep (?:one|1) for next turn/.test(s) ? 1 : 0);
  }
  return sum;
}

const FIGHTS: readonly (readonly [string, Parameters<typeof room>[2]])[] = [
  ["a bare room", {}],
  ["one thing alone, with Foam Finger", { alone: true, trophies: ["foam_finger"] }],
  ["a fight where every count finds something", { rich: true }],
  ["the same with every trophy that adds to a card", { rich: true, trophies: ["foam_finger", "bullhorn", "second_camera", "must_go", "double"] }],
  // 2026-12-25: a card whose count found nothing said its floor as printed, Barricade its Block as it was, Double Up more than it put up, and Shout-Out its own Loud.
  ["a bare room, after every card that adds to one", { down: ["deluxe_cage", "superfan"] }],
  ["a fight where every count finds something, after those", { rich: true, down: ["deluxe_cage", "superfan"] }],
];

describe("a card of the hand gives what its words say", () => {
  it.each(FIGHTS)("in %s", (_name, fight) => {
    const apart: string[] = [], held = new Set<KindKey>();
    for (const [k, tier] of FACES)
      // The second has Chills on it. A card that aims at nobody is held over one of them.
      for (const on of fight.alone === true ? [0] : KINDS[k].aimed ? [0, 1] : [1]) {
        const f = room(k, tier, fight), text = says(f, on), got = gives(f, on);
        if (got === null) continue;
        const loud = Number(/Loud (\d+)[^.]*\.(?: Used up\.)?$/.exec(text)?.[1] ?? 0);
        const pairs: (readonly [string, number | null, number])[] = [
          ...(["Block", "Hype", "bars", "cards"] as const).map((q) => [q, said(text, q, q === "Hype" || q === "bars" ? has(f)[q] : 0), got[q]] as const),
          ["Chills", /All Chills double|Double its Chills/.test(text) ? null : said(text, "chills"), got.chills[on]!],
          ["noise", loud, got.noise],
          ["Fright", /righten (a|it|every|all)/.test(text) ? faceFright(text) : null, got.fright[on]!],
          ["Fright on another", fight.alone === true ? null : faceOthers(text), got.fright[2] ?? 0],
        ];
        for (const [what, n, came] of pairs) {
          if (n === null) continue;
          held.add(k);
          if (n !== came) apart.push(`${k}${tier > 0 ? "+" : ""} on ${on}: ${came} ${what}, says "${text}"`);
        }
      }
    expect(apart).toEqual([]);
    expect(held.size).toBeGreaterThan(KIND_KEYS.length / 2);
  });
});

// 2026-12-25, BRIEF 5.180: under Everything Must Go Clear the Shelves gave half of what it said for each, Down the Chute drew one
// for each and said 2 more where it drew 1 more, and Biggest Giveaway Ever said half of what it does with each.
it("a card gives what its words say for each card used up, and twice that under Everything Must Go", () => {
  for (const tier of [0, 1]) {
    const each = ([[], ["must_go"]] as const).map((trophies) => {
      const shelves = room("clear_shelves", tier, { trophies }), chute = room("jumble_sale", tier, { trophies });
      const cleared = gives(shelves, 1)!, swapped = gives(chute, 1, 2)!, [, twice, more] = /draw (twice )?as many(?:, \+(\d+))?/.exec(says(chute, null))!;
      // The card after it is used up, and quiet.
      const ever = foeFight(["monitor"], [["giveaway", tier], "scaffolding"], { trophies }), down = playIn(ever, 0), spread = viewOf(playIn(down, 1)).things[0]!.fright - viewOf(down).things[0]!.fright;
      const said = [/Gain (\d+) Block for each/.exec(says(shelves, null))![1], twice === undefined ? 1 : 2, /This fight, (\d+) more/.exec(says(ever, null))![1]].map(Number);
      expect([cleared.Block / cleared.used, (swapped.cards + swapped.used - Number(more ?? 0)) / 2, spread], `tier ${tier}, ${trophies.join() || "no trophy"}`).toEqual(said);
      return said;
    });
    expect(each[1]).toEqual(each[0]!.map((n) => 2 * n));
  }
});

// 2026-12-25, BRIEF 5.180: Put Up Bars' better face and Tally Marks counted it once, where every other card counted it twice.
it("a thing that counts as 2 is two for every card that counts it, in the cage and in a cell", () => {
  const count = (heads: number, things: number): readonly string[] =>
    FACES.flatMap(([k, tier]) => {
      const f = foeFight(["monitor", ...Array(things).fill({ key: "guard", in: true })], [[k, tier]], { before: (es, c) => {
        if (heads > things) famOf(c, "crowd").guests[String(es.enc.enemies[1]!.uid)] = heads - things;
        c.cells.push({ heads: 3 + heads, kinds: Array(3 + things).fill("beast_moth"), classes: Array(3 + things).fill("safe"), row: 0, hundred: false });
      } });
      const text = says({ ...f, s: plain(f.s) }, KINDS[k].aimed ? 0 : null);
      return /thing in the cage|shut in this run/.test(text) ? [`${k}${tier > 0 ? "+" : ""}: ${text}`] : [];
    });
  expect(count(2, 1)).toEqual(count(2, 2));
  expect(count(2, 1).filter((text, i) => text !== count(1, 1)[i]).length).toBeGreaterThan(5);
});

// 2026-12-25: beside SCP-049 and his patients Jump Scare said 6, what it lands on somebody it is not aimed at.
it("a card held over nobody says what the one gets who steps in front of the others", () => {
  for (const row of [["scp_049", "patient", "patient"], ["monitor", "runner", "monitor"]])
    expect(says(foeFight(row, ["jump_scare"]), null), row.join()).toBe(cageCardText(game, game.content.cards[kindId("jump_scare")]!, 0));
});

describe("every card of the game", () => {
  // 2026-12-17: Empty the Warehouse could not be played with anything else in the hand.
  it("can be played in one of four rooms", () => {
    const rooms = [
      room("surprise", 0, {}),
      room("surprise", 0, { rich: true }),
      // It is all he holds, and the bars hold whoever is in there.
      foeFight(["monitor", { key: "eyes", in: true }], ["surprise"], { bars: 90 }),
      // Another was played before it, somebody is at half its nerve, and somebody is in the cage.
      playIn(foeFight([{ key: "monitor", fright: 25 }, { key: "guard", in: true }], ["surprise", "duck"]), 1),
    ];
    expect(KIND_KEYS.filter((k) => !rooms.some((f) => {
      const uid = f.hand[0] as CardUid, s = edit(f.s, (es) => void Object.assign(es.run.deck[uid]!, { card: kindId(k) }), game);
      return legalActions(game, s).some((l) => l.action.t === "play" && l.action.card === uid);
    }))).toEqual([]);
  });

  // BRIEF 5.77, 2026-12-22. The two that are their noise, or double it, may be louder.
  it("does more on its better face, and is louder there only where its noise is what it does", () => {
    const does = ({ loud, ops }: { readonly loud: number; readonly ops: readonly unknown[] }): string => JSON.stringify([loud, ops]);
    expect(KIND_KEYS.filter((k) => does(KINDS[k].base) === does(KINDS[k].upgraded))).toEqual([]);
    expect(KIND_KEYS.filter((k) => KINDS[k].upgraded.loud !== KINDS[k].base.loud)).toEqual(["lights_out", "mic_drop"]);
  });

  // 2026-12-24.
  it("belongs to a way of building a deck that has common cards of its own", () => {
    const common = (way: string): number => KIND_KEYS.filter((k) => KINDS[k].group === way && KINDS[k].rarity === "common" && !game.content.notOffered!.includes(kindId(k))).length;
    expect([...ROUTES, "marks", "dare"].filter((way) => common(way) < 3)).toEqual([]);
  });

  // The plan's seventeenth promise.
  it("does something where what it counts is not there, and spends what it turns into another thing (promise 17)", () => {
    const role = (k: KindKey): unknown => (KINDS[k] as { readonly role?: string }).role;
    // More than its noise, or it is refused. Head Count draws nothing for an empty cage, as asked, 2026-12-27.
    const idle = KIND_KEYS.filter((k) => role(k) === "reader" && k !== "head_count").filter((k) => {
      const got = gives(room(k, 0, {}), 0);
      return got !== null && !got.marked && got.Block + got.Hype + got.bars + got.cards + got.fright[0]! + got.fright[1]! <= 2 * got.noise;
    });
    expect(idle).toEqual([]);
    const keeps = KIND_KEYS.filter((k) => role(k) === "converter").filter((k) => {
      const f = room(k, 0, { rich: true }), got = gives(f, 0)!;
      // What it does later in the turn or the fight, or finds nothing for here.
      return !/This (turn|fight), |\(0 now\)/.test(says(f, null)) && Math.min(got.Block, got.Hype, got.bars, got.cards, ...got.chills, ...got.fright) >= 0;
    });
    expect(keeps).toEqual([]);
  });
});

describe("off the fight a card says what it prints", () => {
  // Regression (2026-12-24): on an offer and in the shop Lights Down Low read "Gain 2 Hype (2 now)" and Lean In Hard "Put
  // up 6 bars (6 now)": bars and Hype with no count were read there as a count.
  it("with no number in brackets behind one it prints itself, whatever trophy is held", () => {
    const es = read(room("surprise", 0, {}).s, game), twice: string[] = [];
    for (const held of [[], ...TROPHY_KEYS.map((k) => [k]), TROPHY_KEYS])
      for (const [k, tier] of FACES)
        for (const fight of [null, es]) {
          const text = cageCardText(game, game.content.cards[kindId(k)]!, tier, held.map(trophyId), { run: es.run, fight, inHand: null })!;
          for (const [, clause, n] of text.matchAll(/([^.]*?)\((\d+)(?: and \d+)? now\)/g)) if (new RegExp(`(?<!\\d)${n}(?!\\d)`).test(clause!)) twice.push(`${k} ${tier}: ${text}`);
        }
    expect(twice).toEqual([]);
  });

  it("which is what it says in the hand, in a fight that adds nothing", () => {
    const other = FACES.flatMap(([k, tier]) => {
      const printed = cageCardText(game, game.content.cards[kindId(k)]!, tier)!, held = says(room(k, tier, {}), null).replace(/ \((?:[\d and]+ now|to \d+)\)/g, "");
      // One that lasts the fight counts itself.
      return printed === held || printed.startsWith("This fight") ? [] : [`${printed} / ${held}`];
    });
    expect(other).toEqual([]);
  });
});

/** What a fight comes to, but for where his cards lie and how many he has played. */
function comesTo(s: GameState): string {
  if (s.screen.screen !== "encounter") return s.screen.screen;
  const { player, enemies, mech, pending, piles } = structuredClone(s.screen.enc);
  const cage = mech![CAGE] as unknown as CageState;
  delete cage.fam?.turn;
  return JSON.stringify([s.run.hp, player, enemies, pending, cage, piles.hand.length]);
}

describe("a card that is used up is never spent for nothing", () => {
  it("in an empty cage, with no Hype, no bars and nothing used up, it does something or is refused with the reason", () => {
    const idle: string[] = [], refused = new Set<KindKey>();
    for (const [k, tier] of FACES) {
      const f = room(k, tier, {}), words = says(f, null);
      if (!words.includes("Used up. ")) continue;
      const { screen, legal } = observe(game, f.s);
      if (screen.view !== "encounter") throw new Error("no fight");
      const { why } = screen.hand.find((c) => c.uid === f.hand[0])!, plays = legal.filter((l) => l.action.t === "play" && l.action.card === f.hand[0]);
      if (why !== null) refused.add(k);
      if ((why === null) !== plays.length > 0 || why === "") idle.push(`${k} ${tier}: ${plays.length} ways, "${why}"`);
      // The card itself has left the hand.
      const was = comesTo(edit(f.s, (es) => void es.enc.piles.hand.pop(), game));
      for (const l of plays) if (comesTo(act(f.s, l.key, game).state) === was) idle.push(`${l.key}, ${k} ${tier}: ${words}`);
    }
    expect(idle).toEqual([]);
    expect(refused.size).toBeGreaterThan(3);
  });

  // 2026-12-24: a second one was refused, as if the first had done all there was to do.
  it("one that lasts the fight adds to one of its name already played", () => {
    const idle: string[] = [], held = new Set<KindKey>();
    for (const [k, tier] of FACES) {
      const f = foeFight(["monitor", "monitor"], [[k, tier], [k, tier]]);
      if (!/^(?!Put|Give).*This fight, .*Used up\. /.test(says(f, null))) continue;
      held.add(k);
      const [one, two] = f.hand.map((uid) => `play:${uid}`), once = act(f.s, one!, game).state;
      if (legalAction(game, once, two!) === null || comesTo(act(once, two!, game).state) === comesTo(edit(once, (es) => void es.enc.piles.hand.pop(), game))) idle.push(`${k} ${tier}`);
    }
    expect(idle).toEqual([]);
    expect(held.size).toBeGreaterThan(9);
  });
});
