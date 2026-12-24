// The three cards of 24 December 2026 that keep something back for a later turn: Déjà Moo, which has a foe do its turn again
// and a carriage your card's Play line; You're Hired, which puts a foe that falls on the train; and Look, No Hooves, which
// gives up the hand for more passes. Every turn here is held to what the page said of it (helpers/scene.ts).

import { describe, expect, it } from "vitest";
import type { CardUid, EnemyUid } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import type { Scene } from "./helpers/scene.ts";
import { foe, hits, idle, scene } from "./helpers/scene.ts";
import { drag, hit, move, onCar } from "../content/foes/rows.ts";
import { movesAgain, turnAhead } from "../mechanics/train/forecast.ts";
import { linesNow } from "../mechanics/train/lines-now.ts";
import { marksAt } from "../mechanics/train/marks.ts";
import type { TrainView } from "../mechanics/train/view.ts";
import { noHandSaid, passesSaid } from "../mechanics/train/words.ts";
import { read, trainIn } from "./helpers/train-fixture.ts";

/** Health, from which the foes' hits are read: she has no Block but what a card gives. */
const HEALTH = scene({}).health;
const dealt = (s: Scene): number => s.foes.reduce((n, hp) => n + 200 - hp, 0);
/** What each of the next turns costs her, nothing done in them. */
function costs(s: Scene, turns: number): number[] {
  const out: number[] = [];
  for (let was = s.health, i = 0; i < turns; i++, was = s.health) {
    s = s.change({ block: 0 }).end();
    out.push(was - s.health);
  }
  return out;
}
const lines = (s: Scene): (readonly [number, string])[] => s.said!.cars.flatMap((w) => (w.line === true ? [[w.flatcar, w.when] as const] : []));
const viewOf = (s: Scene): TrainView => (observe(s.game, s.s).screen as unknown as { readonly mech: { readonly train: TrainView } }).mech.train;
const uidIn = (s: Scene, k: string): CardUid => read(s.s, s.game).enc.piles.hand.find((h) => String(s.s.run.deck[h.uid]!.card).endsWith(k))!.uid;
const foeAt = (s: Scene, i: number): EnemyUid => read(s.s, s.game).enc.enemies[i]!.uid;
const boss = (moves: Parameters<typeof foe>[0]) => foe(moves, 200, { twice: true });

describe("Déjà Moo, played", () => {
  it("the foe does this turn again on its next, or its next two, and then goes on where it was", () => {
    for (const [k, does] of [["deja_moo", [5, 5, 9, 1]], ["deja_moo+", [5, 5, 5, 9]]] as const) {
      const s = scene({ hand: [k], foes: [foe([[hit(5)], [hit(9)], [hit(1)]])] }).play(k);
      expect([s.block, costs(s, 4)]).toEqual([5, does]);
    }
  });

  // Regression (the order for the card, 2026-12-24): held as he made the first of his two, a move was made twice in one turn.
  it("a foe that moves twice a turn makes both moves again, each once", () => {
    const s = scene({ hand: ["deja_moo"], foes: [boss([[hit(3)], [hit(10)], [hit(1)], [hit(2)]])] }).play("deja_moo");
    expect(costs(s, 3)).toEqual([13, 13, 3]);
  });

  it("two of them on one foe hold it once", () => {
    const s = scene({ hand: ["deja_moo", "deja_moo+"], foes: [foe([[hit(5)], [hit(9)]])] }).play("deja_moo").play("deja_moo+");
    expect(costs(s, 4)).toEqual([5, 5, 5, 9]);
    const later = scene({ hand: ["deja_moo+"], draw: ["deja_moo+"], foes: [foe([[hit(5)], [hit(9)]])] }).play("deja_moo+").end().play("deja_moo+");
    expect(costs(later, 4)).toEqual([5, 5, 5, 9]);
  });

  it("marks the foe it is held over, and says of it afterwards what it will do", () => {
    const s = scene({ hand: ["deja_moo+"], foes: [hits(5), hits(6)] });
    const at = foeAt(s, 1);
    expect(marksAt(s.game, s.s, uidIn(s, "deja_moo"), null, at).again).toEqual([{ foe: at, turns: 2 }]);
    expect(viewOf(s.play("deja_moo+", 1)).again).toEqual({ [String(at)]: 2 });
  });

  it("says its next moves with the numbers they will have, held over it and played; and nothing of one in smoke, though the smoke is gone by then", () => {
    const moves = (s: Scene, act?: string) => Object.values(movesAgain(s.game, s.s, act)).map((ms) => ms.map((m) => (m === null ? null : Number(/(\d+) damage/.exec(m.text)![1]))));
    const grows = scene({ hand: ["deja_moo+"], foes: [{ ...foe([]), cycle: [move("Swing", "fist", [hit(5)], 2), move("Stamp", "fist", [hit(9)])] }] });
    const over = (s: Scene): string => `play:${uidIn(s, "deja_moo")}:e${foeAt(s, 0)}`;
    expect([moves(grows), moves(grows, over(grows)), moves(grows.play("deja_moo+"))]).toEqual([[], [[7, 9]], [[7, 9]]]);
    const smoke = scene({ hand: ["deja_moo+"], cars: ["headbutt"], foes: [foe([[hit(5)], [hit(9)]], 200, { smoke: true })] });
    expect(moves(smoke, over(smoke))).toEqual([[null, null]]);
  });
});

describe("Déjà Moo, coupled", () => {
  it("does the last card's Play line as each turn starts, in a turn after one with no card played too", () => {
    const one = scene({ cars: ["deja_moo"], hand: ["headbutt", "brace"] }).play("headbutt").end();
    expect([dealt(one), lines(one)]).toEqual([6 + 6, [[1, "pass"]]]);
    const two = one.end();
    expect([dealt(two), lines(two)]).toEqual([6 + 12, [[1, "pass"]]]);
    expect(two.play("brace").end().block).toBe(5);
  });

  it("upgraded, those of the last two, the older first", () => {
    const s = scene({ cars: ["deja_moo+"], hand: ["slag_shot", "headbutt", "brace"] }).play("slag_shot").play("headbutt").play("brace").end();
    expect([dealt(s), s.block, lines(s)]).toEqual([13 + 6 + 6, 5, [[1, "pass"], [1, "pass"]]]);
  });

  it("does it as it couples, and never twice in one turn", () => {
    const s = scene({ hand: ["headbutt", "deja_moo"] }).play("headbutt").lay("deja_moo", 1).end({ lever: "highball" });
    expect(lines(s)).toEqual([[1, "laid"], [1, "pass"]]);
    expect(dealt(s)).toBe(6 * 3);
    // A carriage that sets it off again finds its turn used.
    expect(dealt(scene({ cars: ["deja_moo", "double_shift"], hand: ["headbutt"] }).play("headbutt").end())).toBe(6 * 2);
  });

  it("does nothing before a card was played, and no Déjà Moo's line", () => {
    const none = scene({ cars: ["deja_moo"] });
    expect([lines(none.end()), viewOf(none).flatcars[0]!.plays, viewOf(none).flatcars[0]!.chip.endsWith("Nothing yet.")]).toEqual([[], [], true]);
    const s = scene({ cars: ["deja_moo"], hand: ["headbutt", "deja_moo"] }).play("headbutt").play("deja_moo").end();
    expect([dealt(s), s.block]).toEqual([12, 0]);
  });

  it("does a card's line wherever the card is: coupled, drawn again, or burned up", () => {
    const s = scene({ cars: ["deja_moo"], hand: ["headbutt"] }).play("headbutt");
    let far = s;
    for (let turn = 0; turn < 5; turn++) far = far.end();
    expect(dealt(far)).toBe(6 + 5 * 6);
  });

  it("the page says which card it will do, a card held over the foe among them", () => {
    const s = scene({ cars: ["deja_moo"], hand: ["headbutt", "slag_shot"] }).play("headbutt");
    expect(linesNow(s.game, s.s)).toMatchObject([{ flatcar: 1, when: "turn", times: 1, does: [{ do: "hit", ns: [6] }] }]);
    const card = uidIn(s, "slag_shot");
    const target = foeAt(s, 0);
    expect(linesNow(s.game, s.s, { key: `play:${card}:e${target}`, play: { card, target } })).toMatchObject([{ flatcar: 1, card, when: "turn", does: [{ do: "hit", ns: [13] }] }]);
  });

  it("takes the back carriage each turn after a card that did", () => {
    const s = scene({ cars: ["deja_moo", "headbutt", "brace", "brace"], hand: ["loose_coupling"] }).play("loose_coupling").end();
    expect(s.train).toEqual(["deja_moo", "headbutt"]);
    expect(s.end().train).toEqual(["deja_moo"]);
  });
});

describe("You're Hired", () => {
  it("played, a foe it fells that was about to hit joins the first empty carriage, and deals that each time it activates", () => {
    for (const [k, hp] of [["youre_hired", 15], ["youre_hired+", 22]] as const) {
      const s = scene({ hand: [k], cars: ["brace"], foes: [foe([[hit(4), hit(7)]], hp), idle()] }).play(k);
      expect([s.train, s.foes]).toEqual([["brace", "hired_hand"], [0, 200 - 11]]);
      expect(s.end().foes[1]).toBe(200 - 11 * 2);
    }
  });

  // Regression (2026-12-24): his number is read by playing his move forward, the carriage that answers his first hit struck
  // him there, and that read his number again, without end.
  it("reads the number of a foe whose hits a carriage answers", () => {
    const s = scene({ hand: ["youre_hired"], cars: ["mad_cow"], foes: [foe([[hit(4), hit(7)]], 15), idle()] }).play("youre_hired");
    expect(s.train).toEqual(["mad_cow", "hired_hand"]);
  });

  it("nobody joins who was not about to hit, or who is still standing", () => {
    expect(scene({ hand: ["youre_hired"], foes: [idle(10), idle()] }).play("youre_hired").train).toEqual([]);
    expect(scene({ hand: ["youre_hired"], foes: [hits(9, 16), idle()] }).play("youre_hired").train).toEqual([]);
  });

  it("nor one that becomes another as it falls", () => {
    const devil = foe([[hit(9)]], 10, { then: { foe: "bandit", hp: 20 } });
    expect(scene({ hand: ["youre_hired"], foes: [devil, idle()] }).play("youre_hired").train).toEqual([]);
  });

  it("with every carriage full he goes to the hand, says his number there, and couples from it", () => {
    const s = scene({ hand: ["youre_hired"], cars: ["brace", "headbutt"], flatcars: 2, foes: [hits(9, 10), idle()] }).play("youre_hired");
    expect([s.train, s.hand]).toEqual([["brace", "headbutt"], ["hired_hand"]]);
    expect(dealt(s.play("hired_hand", 1))).toBe(200 + 9);
  });

  it("coupled, every foe that falls joins, those its own damage fells too", () => {
    const s = scene({ hand: ["headbutt", "headbutt"], cars: ["youre_hired"], flatcars: 6, foes: [hits(3, 6), hits(4, 6), idle()] }).play("headbutt").play("headbutt", 1);
    expect(s.train.filter((c) => c === "hired_hand")).toHaveLength(2);
    // The first deals his 3 to the weakest there, whom the second Headbutt then fells.
    expect(s.foes[2]).toBe(200 - 4);
    for (const [k, n] of [["youre_hired", 6], ["youre_hired+", 9]] as const) {
      const own = scene({ cars: [k], foes: [hits(7, n), idle()] }).end();
      expect([own.train, own.foes]).toEqual([[k, "hired_hand"], [0, 200 - 7]]);
    }
  });

  it("a cow aboard adds to what he deals", () => {
    const s = scene({ hand: ["youre_hired", "cattle_car"], foes: [hits(9, 10), idle()] }).play("youre_hired");
    const uid = Object.values(trainIn(s.s, s.game).cars)[0]!;
    expect(viewOf(s).hired[String(uid)]).toMatchObject({ blow: 9 });
    expect(viewOf(s).flatcars[0]!.chip).toContain("9");
  });

  it("marks the foe, his number and the carriage he takes; of one in smoke only that nobody knows", () => {
    const at = (s: Scene) => marksAt(s.game, s.s, uidIn(s, "youre_hired"), null, foeAt(s, 0)).hires;
    const o = { hand: ["youre_hired"], cars: ["brace"] } as const;
    const plain = scene({ ...o, foes: [hits(9, 10), idle()] });
    expect(at(plain)).toEqual([{ foe: foeAt(plain, 0), blow: 9, flatcar: 2 }]);
    for (const move of [[hit(9)], [drag(0)]]) {
      const smoke = scene({ ...o, foes: [foe([move], 10, { smoke: true }), idle()] });
      expect(at(smoke)).toEqual([{ foe: foeAt(smoke, 0), blow: null, flatcar: 2 }]);
    }
    expect(at(scene({ ...o, foes: [idle(10), idle()] }))).toEqual([]);
  });

  it("a foe that falls as the turn ends joins then, and one that falls once it has hit does not", () => {
    const s = scene({ cars: ["youre_hired"], hand: ["headbutt"], foes: [hits(9, 2), idle()] }).lay("headbutt", 2).end();
    expect([s.train, s.foes, s.health]).toEqual([["youre_hired", "headbutt", "hired_hand"], [0, 200 - 9 * 2 - 2 - 6], HEALTH]);
    const late = scene({ cars: ["youre_hired", "headbutt"], foes: [foe([[hit(9)], [drag(0)]], 2), idle()] }).end();
    expect(late.train).toEqual(["youre_hired", "headbutt"]);
  });
});

describe("Look, No Hooves", () => {
  it("played, the next turn has no hand and so many passes, and the one after is as ever", () => {
    for (const [k, passes] of [["look_no_hooves", 4], ["look_no_hooves+", 6]] as const) {
      const s = scene({ hand: [k], cars: ["headbutt"] }).play(k);
      expect(viewOf(s).starts).toEqual({ hand: false, passes, dealt: true, after: { hand: true, passes: 1 }, keeps: [] });
      const next = s.end();
      expect([dealt(next), next.hand]).toEqual([2 * passes, []]);
      const then = next.end();
      expect([dealt(then) - dealt(next), then.hand.length]).toEqual([2, 5]);
    }
  });

  // The lead, 24 December 2026: coupled it was a trap, for once foes took the train apart no hand came to mend it with.
  it("a Highball brings back the hand a carriage keeps away, for one turn, and the page says so before the lever is pulled; never the hand a card played gave away", () => {
    const away = (s: Scene, lever?: "highball" | "wide") => turnAhead(s.game, s.s, lever === undefined ? "" : lever === "highball" ? ":hb" : ":wo")!.starts.hand;
    const held = scene({ cars: ["look_no_hooves", "headbutt"] });
    const moo = scene({ hand: ["look_no_hooves"], cars: ["deja_moo", "headbutt"] }).play("look_no_hooves").end();
    for (const s of [held, moo]) for (const lever of ["highball", "wide"] as const) {
      expect([away(s), away(s, lever)]).toEqual([false, true]);
      expect([s.end().hand.length, s.end({ lever }).hand.length]).toEqual([0, 5]);
    }
    for (const s of [held, moo]) expect(s.end({ lever: "highball" }).end().hand).toEqual([]);
    const dealt = scene({ hand: ["look_no_hooves"], cars: ["look_no_hooves", "headbutt"] }).play("look_no_hooves");
    expect([away(dealt, "highball"), dealt.end({ lever: "highball" }).hand]).toEqual([false, []]);
  });

  it("coupled, no turn has a hand, and each starts with so many passes; what the train draws comes", () => {
    for (const [k, passes] of [["look_no_hooves", 3], ["look_no_hooves+", 4]] as const) {
      const s = scene({ cars: [k, "headbutt", "mail_car"] }).end();
      expect([dealt(s), s.hand.length]).toEqual([2 * passes, passes]);
      expect(dealt(s.end())).toBe(2 * passes * 2);
    }
  });

  it("held over a place, says how the next turn starts, and holds from the turn after it is coupled", () => {
    const s = scene({ hand: ["look_no_hooves", "look_no_hooves"], cars: ["headbutt"] });
    const ever = { hand: false, passes: 3, dealt: false, after: { hand: false, passes: 3 }, keeps: [2] };
    expect(marksAt(s.game, s.s, uidIn(s, "look_no_hooves"), 2).next).toEqual(ever);
    expect(viewOf(s.lay("look_no_hooves", 2)).starts).toEqual(ever);
    // The most counts, and they do not add.
    expect(viewOf(s.lay("look_no_hooves", 2).play("look_no_hooves")).starts).toEqual({ ...ever, passes: 4, dealt: true });
    const lost = scene({ cars: ["headbutt", "look_no_hooves"], foes: [foe([[onCar(9, "car:rear")]])] }).end();
    expect([dealt(lost), lost.hand.length]).toEqual([2, 5]);
  });

  it("a turn promised no pass has none", () => {
    const s = scene({ cars: ["look_no_hooves", "headbutt"], hand: ["emergency_brake"] }).play("emergency_brake");
    expect(viewOf(s).starts).toMatchObject({ hand: false, passes: 0, after: { hand: false, passes: 3 } });
    expect(dealt(s.end())).toBe(0);
  });

  // Regression (a stranger's look, 2026-12-24): played with a Déjà Moo coupled it takes every hand from then on, and the page
  // spoke of the next turn alone, as it does without one.
  it("says whether it is the next turn's hand that is gone or every one, held and played, and by which carriages", () => {
    const starts = (s: Scene) => { const own = turnAhead(s.game, s.s, "")!.starts; expect(own).toEqual(viewOf(s).starts); return own; };
    const once = scene({ hand: ["look_no_hooves"], cars: ["headbutt"] }).play("look_no_hooves");
    expect([starts(once).after.hand, noHandSaid(starts(once))]).toEqual([true, "You draw no hand next turn."]);
    const s = scene({ hand: ["look_no_hooves", "deja_moo"], cars: ["deja_moo", "headbutt"] });
    const always = { hand: false, passes: 4, dealt: true, after: { hand: false, passes: 4 }, keeps: [1] };
    expect(marksAt(s.game, s.s, uidIn(s, "look_no_hooves"), null).next).toEqual(always);
    expect(starts(s.play("look_no_hooves"))).toEqual(always);
    const later = starts(s.play("look_no_hooves").end());
    expect([later, noHandSaid(later)]).toEqual([{ ...always, dealt: false }, "You draw no hand next turn: carriage 1 does that each turn, unless you Highball."]);
    const two = s.play("look_no_hooves").lay("deja_moo", 3);
    expect(noHandSaid(starts(two))).toBe("You draw no hand next turn. After it carriages 1 and 3 do the same each turn, unless you Highball.");
    expect(passesSaid(starts(two))).toBe("Your train activates four times as each turn starts.");
  });

  it("a Déjà Moo coupled in the turn without a hand takes the next one too, and says so held over its place", () => {
    const s = scene({ hand: ["look_no_hooves"], draw: ["deja_moo"], cars: ["mail_car"] }).play("look_no_hooves").end();
    const said = marksAt(s.game, s.s, uidIn(s, "deja_moo"), 2).next;
    expect(said).toEqual({ hand: false, passes: 4, dealt: false, after: { hand: false, passes: 4 }, keeps: [2] });
    const next = s.lay("deja_moo", 2);
    expect(turnAhead(next.game, next.s, "")!.starts).toEqual(said);
  });

  // Regression (a stranger's look, 2026-12-24): it said two passes, beside a card that says four.
  it("the turn ahead says every pass the next turn starts with, one it wins in too", () => {
    const s = scene({ hand: ["look_no_hooves"], cars: ["headbutt"], foes: [idle(5)] }).play("look_no_hooves");
    const ahead = turnAhead(s.game, s.s, "")!;
    expect([ahead.won, ahead.starts.passes]).toEqual([true, 4]);
  });
});
