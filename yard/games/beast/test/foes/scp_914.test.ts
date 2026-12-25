// SCP-914 (mechanics/cage/foes/scp_914.ts): each turn it works on the last card he aimed at it, as its dial stands: a Wrong
// Copy on 1:1, and on the four others something else of the card, for this fight alone (mechanics/cage/made.ts).

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { settingSays } from "../../mechanics/cage/foes/scp_914.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { act, cageIn, edit, putIn, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, moveOf, playIn, viewOf } from "../helpers/foe-fight.ts";

/** The fight in its own room, which has a copy to bring in. */
const room = (row: readonly ThingPut[], hand: NonNullable<Parameters<typeof foeFight>[1]>, opts: FoeFightOpts = {}): FoeFight =>
  foeFight(row, hand, { hp: 70, ...opts, before: (es, c) => (Object.assign(es.enc, { caseId: pieceCaseId({ key: "a2_clockworks" }) }), opts.before?.(es, c)) });
const names = (f: FoeFight): string[] => read(f.s, f.game).enc.enemies.map((e) => f.game.content.enemies[e.enemy]!.name);

describe("SCP-914", () => {
  it("aimed at on 1:1, it shows the copy at once and puts one out, however many cards were aimed", () => {
    const f = room(["scp_914"], ["surprise", "surprise"]);
    expect(moveOf(f, 0)).toBe("1:1: mends 8");
    const once = playIn(f, 0, 0);
    expect(moveOf(once, 0)).toBe("A Wrong Copy: calls one more in");
    const turn = asShown(playIn(once, 1, 0));
    expect([names(turn.after), moveOf(turn.after, 0), turn.lost]).toEqual([["SCP-914", "Wrong Copy"], "Fine 3x3", 0]);
  });

  // Regression (2026-12-22): a copy walked out on turn 1 whatever he played, which no play could answer.
  it("left alone it puts nobody out: noise and what he aims at another are no aim at it", () => {
    const f = playIn(playIn(room(["scp_914", "copy"], ["hello", "surprise"]), 0), 1, 1);
    expect(moveOf(f, 0)).toMatch(/^1:1: mends/);
    expect(names(asShown(f).after)).toEqual(["SCP-914", "Wrong Copy"]);
  });

  it("on any other setting an aim puts nobody out, and its sign stays the setting's", () => {
    const f = playIn(room([{ key: "scp_914", move: "Rough" }], ["surprise"]), 0, 0);
    expect(moveOf(f, 0)).toBe("Rough 8");
    expect(names(asShown(f).after)).toEqual(["SCP-914"]);
  });

  it("with its move taken no copy walks out, on that turn or the next", () => {
    const f = playIn(playIn(room(["scp_914"], ["surprise", "prize"]), 0, 0), 1, 0);
    const { after } = asShown(f);
    expect([names(after), moveOf(after, 0)]).toEqual([["SCP-914"], "Fine 3x3"]);
  });

  it("brings another each time its dial is back on 1:1, and each is one of the fight's things once it is in", () => {
    let f: FoeFight = room(["scp_914"], ["surprise"], { hp: 70, pile: Array.from({ length: 30 }, () => "surprise" as const) });
    const written = cageIn(f.s, f.game).written;
    f = asShown(playIn(f, 0, 0)).after;
    for (let turn = 2; turn <= 5; turn++) f = asShown(f).after;
    expect(moveOf(f, 0)).toMatch(/^1:1/);
    const hand = read(f.s, f.game).enc.piles.hand.map((h) => h.uid);
    f = asShown(playIn({ ...f, hand }, 0, 0)).after;
    expect([names(f), cageIn(f.s, f.game).written - written]).toEqual([["SCP-914", "Wrong Copy", "Wrong Copy"], 2]);
  });

  // Regression (2026-12-24): one came every fifth turn without end, each a head more for the prize money, so a won fight paid more the longer it went on.
  it("puts out two a fight at most: on 1:1 after that an aim brings nobody, and its hover says so", () => {
    let f: FoeFight = room(["scp_914"], ["surprise"], { hp: 70, pile: Array.from({ length: 80 }, () => "surprise" as const) });
    const aims = (): FoeFight => playIn({ ...f, hand: read(f.s, f.game).enc.piles.hand.map((h) => h.uid) }, 0, 0);
    const out: number[] = [], shown: string[] = [];
    for (let turn = 1; turn <= 16; turn++) {
      const even = turn % 5 === 1;
      if (even) {
        f = aims();
        shown.push(moveOf(f, 0));
      }
      f = asShown(f).after;
      f = { ...f, s: edit(f.s, (es) => void (es.run.hp = 70), f.game) };
      if (even) out.push(names(f).filter((n) => n === "Wrong Copy").length);
    }
    expect(out).toEqual([1, 2, 2, 2]);
    expect(shown).toEqual(["A Wrong Copy: calls one more in", "A Wrong Copy: calls one more in", "1:1: mends 8", "1:1: mends 8"]);
    expect([settingSays("1:1"), settingSays("1:1", { copies: 2 })]).toEqual(["1:1 today: a Wrong Copy walks out.", "1:1 today: two copies have walked out, so no more come."]);
  });
});

type Seen = { readonly uid: number; readonly tier: number; readonly text: string };
/** The cards of his deck as the drawer shows them, by uid. */
const deckOf = (f: FoeFight): ReadonlyMap<number, Seen> => new Map(observe(f.game, f.s).run.deck.map((c) => [c.uid as number, { uid: c.uid as number, tier: c.tier, text: c.text }]));
const discard = (f: FoeFight): number[] => (read(f.s, f.game).enc.piles.discard as readonly number[]).slice();

/** The machine on a setting, Jump Scare aimed at it and then the card named, and the turn ended as it was shown. */
function worked(move: string, last: Entry, more: FoeFightOpts = {}) {
  const f = playIn(playIn(room([{ key: "scp_914", move }], ["jump_scare", last], { pile: Array.from({ length: 5 }, () => "duck" as const), ...more }), 0, 0), 1, 0);
  const turn = asShown(f);
  return { before: f, after: turn.after, uid: f.hand[1] as number, first: f.hand[0] as number, signs: turn.signs.filter((x) => "card" in x.on) };
}

describe("SCP-914 works on the last card aimed at it, for this fight", () => {
  it("on Fine that card is upgraded, and the one before it is not", () => {
    const { after, uid, first, signs, before } = worked("Fine", "surprise");
    expect(signs).toEqual([{ foe: after.things[0], kind: "refines", on: { card: uid } }]);
    expect([deckOf(after).get(uid)!.tier, deckOf(after).get(first)]).toEqual([1, deckOf(before).get(first)]);
    expect(discard(after)).toContain(uid);
  });

  it("on Fine a card upgraded already comes out as it was", () => {
    const { after, uid, signs, before } = worked("Fine", ["surprise", 1]);
    expect(signs).toEqual([{ foe: after.things[0], kind: "leaves", on: { card: uid } }]);
    expect(deckOf(after)).toEqual(deckOf(before));
  });

  it("on Very Fine that card is two, each Loud 2 more", () => {
    const { after, uid, signs } = worked("Very Fine", "surprise");
    expect(signs).toEqual([{ foe: after.things[0], kind: "doubles", on: { card: uid }, n: 2 }]);
    const both = [...deckOf(after).values()].filter((c) => c.text === "Frighten a thing 8. Loud 3.").map((c) => c.uid);
    expect(both).toHaveLength(2);
    expect(both).toContain(uid);
    expect(discard(after)).toEqual(expect.arrayContaining(both));
  });

  it("on Rough that card is gone", () => {
    const { after, uid, signs } = worked("Rough", "surprise");
    expect(signs).toEqual([{ foe: after.things[0], kind: "wrecks", on: { card: uid } }]);
    expect(read(after.s, after.game).enc.piles.exhausted).toContain(uid);
    expect(discard(after)).not.toContain(uid);
  });

  it("on Coarse that card has half its numbers, rounded up, in its words and as it lands", () => {
    const { after, uid, signs } = worked("Coarse", "found_you");
    expect(signs).toEqual([{ foe: after.things[0], kind: "halves", on: { card: uid } }]);
    expect(deckOf(after).get(uid)!.text).toBe("Frighten a thing 4, +2 for each turn before this one. Loud 1.");
    const again = edit(after.s, (es) => {
      const { hand, discard } = es.enc.piles;
      discard.splice(discard.indexOf(uid as CardUid), 1);
      hand.splice(0, 1, { uid: uid as CardUid, paired: false });
    }, after.game);
    const held = { ...after, s: again, hand: [uid as CardUid] };
    const fright = (f: FoeFight): number => viewOf(f).things[0]!.fright;
    expect(fright(playIn(held, 0, 0)) - fright(held)).toBe(3 + 2 + 1);
  });

  it("works on nothing where he aimed nothing at it, or took its move", () => {
    const quiet = asShown(playIn(room([{ key: "scp_914", move: "Rough" }], ["hello", "surprise"]), 0));
    const taken = asShown(playIn(playIn(room([{ key: "scp_914", move: "Rough" }], ["surprise", "prize"]), 0, 0), 1, 0));
    expect([quiet.signs, taken.signs]).toEqual([[], []]);
    expect(viewOf(taken.after).made).toBeUndefined();
  });

  it("hands a used-up card out of Coarse to the discard pile, to be drawn again", () => {
    const { after, uid } = worked("Coarse", "lose_count");
    expect([discard(after).includes(uid), read(after.s, after.game).enc.piles.exhausted]).toEqual([true, []]);
  });

  it.each(["Fine", "Very Fine", "Rough", "Coarse"])("after the fight his deck is what it was before %s, whether or not the game was saved in it", (move) => {
    const { after, before } = worked(move, "surprise");
    const win = (s: GameState): GameState => {
      const done = edit(s, (es, c) => {
        for (const e of es.enc.enemies) putIn(es, c, e.uid, 0);
        c.bars = 99;
      }, after.game);
      return act(done, "endTurn:press", after.game).state;
    };
    const [won, saved] = [win(after.s), win(JSON.parse(JSON.stringify(after.s)) as GameState)];
    expect(won.screen.screen).toBe("reward");
    expect(won.run.deck).toEqual(before.s.run.deck);
    expect(saved).toEqual(won);
  });
});
