// What a card's face says and what the fight does (as asked, 2026-12-24; mechanics/cage/lands.ts): for every card of the pack that
// says a Fright, at both faces, the number its words say in the hand is the Fright the step then gives the thing it is
// played on: a bare thing, one with Chills and a mark on it, with a trophy that adds to the turn's first aimed card and
// one that makes what is loud louder. And the number it prints is what it gives a bare thing with none of that.

import { describe, expect, it } from "vitest";
import type { CardUid, EnemyUid } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { READS_USED } from "../mechanics/cage/box.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { KIND_KEYS, kindId } from "../mechanics/cage/cards.ts";
import { FRIGHTENS } from "../mechanics/cage/now.ts";
import { famOf } from "../mechanics/cage/ops/index.ts";
import { cageAmounts, cageCardText } from "../mechanics/cage/words.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { act, edit, read } from "./helpers/cage-fixture.ts";
import { faceFright, faceOthers } from "./helpers/face-fright.ts";
import type { FoeFight } from "./helpers/foe-fight.ts";
import { foeFight, plain, playIn, viewOf } from "./helpers/foe-fight.ts";

const faceOf = (k: KindKey, tier: number) => ((def) => (def.type === "junk" ? null : tier > 0 ? def.upgraded : def.base))(game.content.cards[kindId(k)]!);
/** Every face with a word that frightens. */
const FACES = KIND_KEYS.flatMap((k) => [0, 1].flatMap((tier) => (faceOf(k, tier)?.effect.some((op) => op.op === "mech" && FRIGHTENS.has(op.ev)) === true ? [[k, tier] as const] : [])));

type Set = { readonly trophies?: readonly TrophyKey[]; /** Chills and a mark on the row's second thing. */ readonly marked?: boolean; readonly hype?: number; readonly alone?: boolean };

/** Three things of one kind that ask nothing, with nerve enough that none runs in, and the card in the hand. */
function room(k: KindKey, tier: number, { trophies = [], marked = false, hype = 0, alone = false }: Set = {}): FoeFight {
  const f = foeFight(alone ? ["monitor"] : ["monitor", "monitor", "monitor"], [[k, tier], "duck", "duck"], { trophies, bars: 6 });
  return {
    ...f,
    s: edit(
      plain(f.s),
      (es, c) => {
        for (const e of es.enc.enemies) [e.hp, e.maxHp] = [900, 900];
        c.hype = hype;
        c.noise = 3;
        if (!marked) return;
        const on = f.things[1]!;
        famOf(c, "dread").creep[String(on)] = { "-1": 3 };
        c.spooked.push(on);
      },
      f.game,
    ),
  };
}

const says = (f: FoeFight, on: number | null = null): string => {
  const es = read(f.s, f.game), uid = f.hand[0]!, inst = es.run.deck[uid]!;
  return cageCardText(es.game, es.game.content.cards[inst.card]!, inst.tier, es.run.relics, { run: es.run, fight: es, inHand: uid as CardUid, card: uid }, on === null ? null : (f.things[on] as unknown as EnemyUid))!;
};
const fright = (f: FoeFight, i: number): number => ((x) => x.fright + x.panic)(viewOf(f).things.find((t) => t.uid === f.things[i])!);

/** What the step gives each thing of the row, the card aimed at one of them where it aims, and one card used up with it where it counts those (as asked, 2026-12-24), else none. Null where it cannot be played. */
function lands(f: FoeFight, on: number): readonly number[] | null {
  const { legal } = observe(f.game, f.s);
  const at = [on, null].find((x) => legal.some((l) => l.key === `play:${f.hand[0]}${x === null ? "" : `:e${f.things[x]}`}`));
  if (at === undefined) return null;
  let after: FoeFight = playIn(f, 0, at);
  const { legal: answers } = observe(f.game, after.s), inst = read(f.s, f.game).run.deck[f.hand[0]!]!;
  const counts = faceOf(KIND_KEYS.find((k) => kindId(k) === inst.card)!, inst.tier)!.effect.some((op) => op.op === "mech" && READS_USED.has(op.ev));
  if (answers.some((l) => l.key === "doneChoosing")) after = { ...after, s: act(after.s, counts ? answers.find((l) => l.action.t === "chooseCard")!.key : "doneChoosing", f.game).state };
  return f.things.map((_, i) => fright(after, i) - fright(f, i));
}

const SETS: readonly (readonly [string, Set])[] = [
  ["nothing else", {}],
  ["Foam Finger, The Bullhorn and Hype", { trophies: ["foam_finger", "bullhorn"], hype: 4 }],
  ["Chills and a mark on one", { marked: true }],
  ["all of it", { trophies: ["foam_finger", "bullhorn"], hype: 4, marked: true }],
  ["one thing alone", { alone: true, trophies: ["foam_finger"] }],
];

describe("a card of the hand says the Fright its play gives", () => {
  it.each(SETS)("on the thing it is played on, from every card that says a Fright: %s", (_name, set) => {
    const off: string[] = [];
    let held = 0;
    for (const [k, tier] of FACES) {
      const f = room(k, tier, set), name = `${k}${tier > 0 ? "+" : ""}`;
      // The first of the row has nothing on it; the second is the marked one.
      for (const [on, text] of [[0, says(f)], [0, says(f, 0)], ...(set.alone === true ? [] : [[1, says(f, 1)] as const])] as const) {
        const got = lands(f, on), said = faceFright(text);
        if (got === null) continue;
        // With no thing pointed at, what Double Take doubles, what Boo!'s thing is about to hit him for and what everything but Peer Pressure's pushes are known on no thing in particular.
        if (faceOf(k, tier)!.effect.some((op) => op.op === "mech" && (op.ev === "doubleFright" || op.ev === "scareByBlow" || op.ev === "scareByPush")) && text === says(f) && set.alone !== true) continue;
        held++;
        if (said !== got[on]) off.push(`${name} on ${on} lands ${got[on]}: ${text}`);
        const others = faceOthers(text);
        if (others !== null && set.alone !== true && others !== got[2]) off.push(`${name} lands ${got[2]} on another: ${text}`);
      }
    }
    expect(off).toEqual([]);
    expect(held).toBeGreaterThan(100);
  });

  it("Boo! says no number of several things till one is pointed at: each is about to hit him for its own", () => {
    const f = room("boo", 0), alone = room("boo", 0, { alone: true });
    expect([says(f), says(f, 1), says(alone)].map((t) => /\(\d+ now\)/.test(t))).toEqual([false, true, true]);
  });

  it("Peer Pressure says none of several either, and over one what all the others push", () => {
    const f = room("peer_pressure", 0), push = viewOf(f).things.map((t) => t.push);
    expect([says(f), says(f, 1)]).toEqual([
      "Frighten a thing by as much as everything else here pushes. Quiet.",
      `Frighten a thing by as much as everything else here pushes (${push[0]! + push[2]!} now). Quiet.`,
    ]);
  });

  it("goes back to what lands on a bare thing where none is pointed at, whatever is on one of them", () => {
    for (const k of ["surprise", "selfie", "hello"] as const) expect([k, says(room(k, 0, { marked: true }))]).toEqual([k, says(room(k, 0))]);
    expect(says(room("surprise", 0, { marked: true }), 1)).not.toBe(says(room("surprise", 0)));
  });

  it("puts one number in the printed one's place, and leaves a count its own beside its rule", () => {
    const f = room("surprise", 0, { trophies: ["foam_finger"] });
    expect(says(f)).toBe("Frighten a thing 8. Loud 1.");
    expect(cageAmounts(read(f.s, f.game), f.hand[0]!)).toEqual([{ op: 1, floor: null, n: 8, was: 6 }]);
    expect(says(room("unboxing", 0, { hype: 4 }))).toBe("Frighten a thing 7, +3 for each Hype (19 now). Loud 1.");
    expect(says(room("hello", 0, { trophies: ["bullhorn"] }))).toMatch(/^Frighten every loose thing (\d+)\. Loud 3\.$/);
  });
});

describe("near breaking, what a card's noise gives past it", () => {
  // Seen as it was played (2026-12-24): one thing loose, 3 short of breaking, and Wall of Sound took one off Surprise! and one off
  // Hello, Everybody!. Both numbers are true. What the noise has left once the thing breaks is panic in the cage, and after
  // Wall of Sound the cage hears nothing.
  it("goes off its number once Wall of Sound is played, as it goes off what lands", () => {
    const near = (k: KindKey, wall: boolean): FoeFight => ((f) => (wall ? playIn(f, 1) : f))(foeFight([{ key: "guard", fright: 11 }], [k, "wall_of_sound"], { bars: 0 }));
    // A thing's Fright counts its panic, once it has broken.
    const given = (f: FoeFight, on: number | null): number => viewOf(playIn(f, 0, on)).things[0]!.fright - 11;
    for (const [k, on, before, after] of [["surprise", 0, 6, 5], ["hello", null, 4, 3]] as const)
      for (const [wall, n] of [[false, before], [true, after]] as const) expect([k, wall, faceFright(says(near(k, wall))), given(near(k, wall), on)]).toEqual([k, wall, n, n]);
  });
});

describe("the number a card prints has its own noise in it", () => {
  // A card that counts prints the floor its count adds to, one that hits more than once each hit, and one that is as strong as something else no number.
  const PLAIN = FACES.filter(([k, tier]) => !/\+\d|, plus|twice\.|times\.|for each\.|by its Chills|that much Fright|Double|do it again|used up\. Used up|as much as/.test(cageCardText(game, game.content.cards[kindId(k)]!, tier)!.replace("three times:", "")));
  it.each(PLAIN)("%s %s", (k, tier) => {
    const f = room(k, tier), printed = cageCardText(game, game.content.cards[kindId(k)]!, tier)!;
    // Chills land with the turn's first card, so a card that gives them is read as a later one.
    const later = { ...f, s: edit(f.s, (es) => void (es.enc.turnState.played = 1), f.game) };
    const got = lands(later, 0);
    if (got === null) return;
    expect([printed, faceFright(printed), faceOthers(printed) ?? got[2]]).toEqual([printed, got[0], got[2]]);
  });

  it("Jump Scare's better face says it in one sentence, on the shelf and in the hand", () => {
    // In these words, as asked, 2026-12-24.
    expect(cageCardText(game, game.content.cards[kindId("jump_scare")]!, 1)).toBe("Frighten a thing 15, +8 if no card has frightened it this turn, and every other loose thing 5. Loud 3.");
    expect(says(room("jump_scare", 1))).toBe("Frighten a thing 15, +8 if no card has frightened it this turn (23 now), and every other loose thing 5. Loud 3.");
    expect(says(room("jump_scare", 1, { trophies: ["bullhorn"] }))).toBe("Frighten a thing 16, +8 if no card has frightened it this turn (24 now), and every other loose thing 6. Loud 4.");
  });

  it("is so for most of the pack's Fright", () => {
    expect(PLAIN.length).toBeGreaterThan(20);
    expect(cageCardText(game, game.content.cards[kindId("surprise")]!, 0)).toBe("Frighten a thing 6. Loud 1.");
  });
});
