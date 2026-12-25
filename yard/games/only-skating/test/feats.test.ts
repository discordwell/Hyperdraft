// The feats, the seen rule and the counter (unit feats; synthesis 2.6 and 12): the owner's fixtures through the one
// function, `mechanics/feats.ts` `settle`. A bar is written [spin, grind, hands, flip], the order of `KINDS`. The
// settlement in a fight reads `mechanics/state.ts` `featsInput`; its tests here plant the debt's fight state by hand.

import { describe, expect, it } from "vitest";
import type { EncSim, GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { fight } from "../content/keys.ts";
import type { DebtAsk, Settlement, SettleIn } from "../mechanics/feats.ts";
import { COUNTER_REACH, askWords, asked, counterWords, featsOf, featsOn, nearer, nearestTo, seenOf, settle, waysToPay } from "../mechanics/feats.ts";
import { featsInput, lineRunOf } from "../mechanics/state.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import type { Bar, Debt, DebtState, Kind, Seen } from "../mechanics/types.ts";
import { DEBT, KINDS, barSize, emptyBar } from "../mechanics/types.ts";
import { edit, endTurn, lineIn, nextFight, read } from "./helpers/fight.ts";
import { lineFor, spotFight } from "./helpers/spots.ts";

/** A bar in `KINDS` order: [spin, grind, hands, flip]. */
const bar = (spin = 0, grind = 0, hands = 0, flip = 0): Bar => ({ spin, grind, hands, flip });
const each = (n: number): Bar => bar(n, n, n, n);
const plus = (a: Bar, b: Bar): Bar => bar(a.spin + b.spin, a.grind + b.grind, a.hands + b.hands, a.flip + b.flip);

/** Debts owed to these gods, ids from 1 in the order given. */
const asks = (...gods: Kind[]): DebtAsk[] => gods.map((god, n) => ({ id: n + 1, god }));

function input(b: Bar, act: number, debts: readonly DebtAsk[], o: { seen?: readonly Seen[]; seenRule?: boolean } = {}): SettleIn {
  return { bar: b, act, debts, seen: o.seen ?? [], seenRule: o.seenRule ?? true };
}

/** A feat as the tests name it: "ultimate:spin", "hatTrick:grind+hands+flip", "fourByFour:spin", "groove". */
const named = (f: { readonly feat: string; readonly kind: Kind | null; readonly kinds: readonly Kind[] }): string =>
  f.feat === "groove" ? "groove" : f.feat === "hatTrick" ? `hatTrick:${f.kinds.join("+")}` : `${f.feat}:${f.kind}`;

const letGoOf = (s: Settlement): string[] => s.letGo.map((l) => `${l.debt} by ${named(l.feat)}`);

/** The debt's fight state with these debts owed and these Bailiffs standing, in a fight of this act. */
function fightWith(act: number, owed: readonly Debt[], standing: readonly number[]): EncSim {
  const state: DebtState = {
    blessings: [],
    owed: [...owed],
    letGo: [],
    seen: [],
    nextId: owed.length + 1,
    standing: standing.map((debt, n) => ({ uid: 100 + n, debt, god: owed.find((d) => d.id === debt)!.god, turn: 2 + n })),
    out: [],
    arrived: true,
    said: [],
  };
  return {
    game: { content: { tuning: { mech: { debt: DEBT_TUNING } } } },
    run: { act, mech: {} },
    enc: { mech: { [DEBT]: state }, enemies: state.standing.map((b) => ({ uid: b.uid, hp: 10 })) },
  } as unknown as EncSim;
}
const owedDebt = (id: number, god: Kind, act: number): Debt => ({ id, god, blessing: null, act, from: "stash" });

describe("promise 19: the feats by act, one debt for each feat", () => {
  it("promise 19: Act 1 asks an Ultimate or a Hat Trick, Act 2 the 4x4, Acts 3 and 4 the Emperor's Own Groove (LN611)", () => {
    expect(featsOf(1)).toEqual(["ultimate", "hatTrick"]);
    expect(featsOf(2)).toEqual(["fourByFour"]);
    expect(featsOf(3)).toEqual(["groove"]);
    expect(featsOf(4)).toEqual(["groove"]);
  });

  it("promise 19: a big enough trick lets her skip what the gods' power would cost: a landed 720 lets a debt go (LN263)", () => {
    const s = settle(input(bar(4), 1, asks("spin")));
    expect(letGoOf(s)).toEqual(["1 by ultimate:spin"]);
    expect(featsOn(bar(3), 1)).toEqual([]);
    expect(settle(input(bar(3), 1, asks("spin"))).letGo).toEqual([]);
  });

  it("promise 19: the owner's [4,1,1,1] in Act 1 is an Ultimate and a Hat Trick, a double that lets two debts go", () => {
    expect(featsOn(bar(4, 1, 1, 1), 1).map(named)).toEqual(["ultimate:spin", "hatTrick:grind+hands+flip"]);
    expect(letGoOf(settle(input(bar(4, 1, 1, 1), 1, asks("spin", "grind"))))).toEqual(["1 by ultimate:spin", "2 by hatTrick:grind+hands+flip"]);
  });

  it("promise 19: the owner's [5,5,2,2] in Act 2 is two 4x4s", () => {
    expect(featsOn(bar(5, 5, 2, 2), 2).map(named)).toEqual(["fourByFour:spin", "fourByFour:grind"]);
    expect(letGoOf(settle(input(bar(5, 5, 2, 2), 2, asks("grind", "spin"))))).toEqual(["1 by fourByFour:grind", "2 by fourByFour:spin"]);
    expect(featsOn(bar(4, 4, 1, 1), 2)).toHaveLength(1);
  });

  it("promise 19: four of each in Act 3 is one Groove, and eight of each at the Last Park is the 8x4, two Grooves", () => {
    expect(featsOn(each(4), 3).map(named)).toEqual(["groove"]);
    expect(featsOn(each(7), 3)).toHaveLength(1);
    expect(featsOn(each(8), 4).map(named)).toEqual(["groove", "groove"]);
    expect(letGoOf(settle(input(each(8), 4, asks("spin", "flip"))))).toEqual(["1 by groove", "2 by groove"]);
    expect(letGoOf(settle(input(each(8), 4, asks("spin", "flip", "hands"))))).toEqual(["1 by groove", "2 by groove"]);
  });

  it("promise 19: a triple lets three debts go", () => {
    expect(letGoOf(settle(input(bar(4, 4, 0, 4), 1, asks("spin", "grind", "flip"))))).toEqual(["1 by ultimate:spin", "2 by ultimate:grind", "3 by ultimate:flip"]);
    expect(letGoOf(settle(input(each(12), 3, asks("hands", "hands", "spin"))))).toEqual(["1 by groove", "2 by groove", "3 by groove"]);
    expect(featsOn(bar(0, 12), 1).map(named)).toEqual(["ultimate:grind", "ultimate:grind", "ultimate:grind"]);
  });

  it("promise 19: each feat's symbols are counted apart: [4,1,1,0] holds an Ultimate or a Hat Trick, not both", () => {
    const s = settle(input(bar(4, 1, 1, 0), 1, asks("spin", "grind")));
    expect(letGoOf(s)).toEqual(["1 by ultimate:spin"]);
    expect(featsOn(bar(4, 1, 1, 0), 1)).toHaveLength(1);
    expect(featsOn(bar(4, 1, 1, 1), 1)).toHaveLength(2);
  });

  it("promise 19: a god takes the feat his own kind leads, and the Groove is every god's", () => {
    // Two spin debts on [4,1,1,1]: the Hat Trick there holds no spin, so the Carver takes only the Ultimate.
    expect(letGoOf(settle(input(bar(4, 1, 1, 1), 1, asks("spin", "spin"))))).toEqual(["1 by ultimate:spin"]);
    expect(letGoOf(settle(input(bar(4, 1, 1, 0), 1, asks("hands"))))).toEqual(["1 by hatTrick:spin+grind+hands"]);
    expect(settle(input(bar(0, 4), 1, asks("spin"))).letGo).toEqual([]);
    expect(letGoOf(settle(input(bar(5, 5, 2, 2), 2, asks("hands", "spin"))))).toEqual(["2 by fourByFour:spin"]);
    expect(letGoOf(settle(input(each(4), 3, asks("hands"))))).toEqual(["1 by groove"]);
  });
});

describe("promise 20: the act she pays in", () => {
  it("promise 20: a debt asks the feat of the act she is in when she pays", () => {
    const debt = asks("spin");
    expect(settle(input(bar(4), 1, debt)).letGo).toHaveLength(1);
    expect(settle(input(bar(4), 2, debt)).letGo).toEqual([]);
    expect(settle(input(bar(4, 1, 1, 1), 2, debt)).letGo).toHaveLength(1);
    expect(settle(input(bar(4, 1, 1, 1), 3, debt)).letGo).toEqual([]);
    expect(settle(input(each(4), 4, debt)).letGo).toHaveLength(1);
  });

  it("promise 20: in a fight the settlement reads the run's act now, never the act the debt was taken in", () => {
    const es = fightWith(2, [owedDebt(1, "spin", 1)], [1]);
    const i = featsInput(es, bar(4));
    expect(i.act).toBe(2);
    expect(settle(i).letGo).toEqual([]);
    expect(settle(featsInput(es, bar(4, 1, 1, 1))).letGo.map((l) => l.debt)).toEqual([1]);
  });
});

describe("promise 21: the gods have seen it (LN569)", () => {
  it("promise 21: in Act 1 a second 720, after one let a debt go, lets none go", () => {
    const first = settle(input(bar(4), 1, [{ id: 1, god: "spin" }]));
    expect(first.seen).toEqual(["ultimate-spin"]);
    const second = settle(input(bar(4), 1, [{ id: 2, god: "spin" }], { seen: first.seen }));
    expect(second.letGo).toEqual([]);
    expect(second.seen).toEqual([]);
  });

  it("promise 21: feats of one landing are judged together: two 720s in one line let two debts go", () => {
    const s = settle(input(bar(8), 1, asks("spin", "spin")));
    expect(letGoOf(s)).toEqual(["1 by ultimate:spin", "2 by ultimate:spin"]);
    expect(s.seen).toEqual(["ultimate-spin"]);
  });

  it("promise 21: a feat the gods have not seen still lets the next debt go", () => {
    const seen: Seen[] = ["ultimate-spin"];
    expect(letGoOf(settle(input(bar(4, 1, 1), 1, asks("spin"), { seen })))).toEqual(["1 by hatTrick:spin+grind+hands"]);
    // The counter points at what they will take: not the seen 720 a spin away, the Hat Trick two symbols away.
    const s = settle(input(bar(3), 1, asks("spin"), { seen }));
    expect(s.missing).toEqual(bar(0, 1, 1));
    expect(counterWords(s, 1)).toBe("Land 2 more to clear the debt");
    // Both of the Carver's Act 1 feats seen: nothing can let his debt go in Act 1, and the counter says nothing.
    const none = settle(input(bar(4, 1, 1), 1, asks("spin"), { seen: ["ultimate-spin", "hatTrick"] }));
    expect([none.letGo.length, none.short, counterWords(none, 1)]).toEqual([0, 0, null]);
  });

  it("promise 21: the rule sees Act 1's feats alone, and the seen switch turns it off", () => {
    const seen: Seen[] = ["ultimate-spin", "hatTrick"];
    expect(seenOf(featsOn(bar(4, 1, 1, 1), 2)[0]!)).toBeNull();
    expect(seenOf(featsOn(each(4), 3)[0]!)).toBeNull();
    expect(settle(input(bar(4, 1, 1, 1), 2, asks("spin"), { seen })).letGo).toHaveLength(1);
    const off = settle(input(bar(4), 1, asks("spin"), { seen, seenRule: false }));
    expect([off.letGo.length, off.seen]).toEqual([1, []]);
  });
});

// ---- promise 22: the counter is the settlement's ------------------------------------------------------------------

type SettleFn = (i: SettleIn) => Settlement;
type WordsFn = (s: Settlement, owed: number) => string | null;

/** Every way to put `n` more symbols on the bar. */
function additions(n: number): Bar[] {
  const out: Bar[] = [];
  for (let s = 0; s <= n; s++) for (let g = 0; g <= n - s; g++) for (let h = 0; h <= n - s - g; h++) out.push(bar(s, g, h, n - s - g - h));
  return out;
}
const ADD = [1, 2, 3].map(additions);

/** Every bar of up to `most` of each kind. */
function bars(most: number): Bar[] {
  const out: Bar[] = [];
  for (let s = 0; s <= most; s++) for (let g = 0; g <= most; g++) for (let h = 0; h <= most; h++) for (let f = 0; f <= most; f++) out.push(bar(s, g, h, f));
  return out;
}

/** The debts and rules the example weighs each bar under: every act, the seen rule, nothing owed. */
const SCENES: readonly Omit<SettleIn, "bar">[] = [
  { act: 1, debts: asks("spin"), seen: [], seenRule: true },
  { act: 1, debts: asks("grind", "spin"), seen: [], seenRule: true },
  { act: 1, debts: asks("spin", "spin"), seen: ["ultimate-spin"], seenRule: true },
  { act: 1, debts: asks("hands", "flip"), seen: [], seenRule: true },
  { act: 1, debts: asks("flip", "flip", "grind"), seen: ["hatTrick"], seenRule: true },
  { act: 2, debts: asks("hands", "flip"), seen: [], seenRule: true },
  { act: 2, debts: asks("spin", "grind"), seen: [], seenRule: true },
  { act: 3, debts: asks("grind"), seen: [], seenRule: true },
  { act: 4, debts: asks("spin", "hands"), seen: [], seenRule: true },
  { act: 1, debts: [], seen: [], seenRule: true },
];

/**
 * Promise 22's example. On every bar of up to four of each kind, under each scene: the shortage the counter shows is
 * the fewest symbols that make the settlement let one more debt go, those symbols do it, and the words say that
 * number and nothing while it is out of reach.
 */
function promise22(settleBy: SettleFn, wordsBy: WordsFn): void {
  for (const scene of SCENES)
    for (const b of bars(4)) {
      const i: SettleIn = { ...scene, bar: b };
      const s = settleBy(i);
      const owed = i.debts.length;
      const more = (add: Bar): number => settleBy({ ...i, bar: plus(b, add) }).letGo.length;
      const fewest = ADD.findIndex((adds) => adds.some((add) => more(add) > s.letGo.length)) + 1;
      const where = `act ${scene.act} owing ${owed}, bar [${KINDS.map((k) => b[k]).join(",")}]`;
      expect(s.short >= 1 && s.short <= COUNTER_REACH ? s.short : 0, where).toBe(fewest);
      expect(barSize(s.missing), where).toBe(s.short);
      if (s.short > 0) expect(more(s.missing), where).toBeGreaterThan(s.letGo.length);
      const words = wordsBy(s, owed);
      // T5 r7 finding 6: the counter shows its number at any distance; a kind is named only within its reach.
      if (s.short === 0) expect(words, where).toBeNull();
      else expect(words, where).toMatch(new RegExp(`^Land ${s.short} more .*to clear `));
      // A kind is named only when every way of that many symbols that lets one more go is of that one kind.
      const ways = fewest === 0 ? [] : ADD[fewest - 1]!.filter((add) => more(add) > s.letGo.length);
      const only = KINDS.find((k) => ways.length > 0 && ways.every((add) => add[k] === fewest)) ?? null;
      if (fewest > 0) expect(words!.slice(`Land ${fewest} more `.length).startsWith("to clear"), where).toBe(only === null);
    }
}

describe("promise 22: the line under the bar says what the settlement will do", () => {
  it("promise 22: the owner's counter, 'Land 2 more grinds to clear the debt'", () => {
    // The Hat Trick seen, two grinds on the bar: only the grinds' Ultimate is left to pay the Scab's debt.
    const seen: Seen[] = ["hatTrick"];
    const s = settle(input(bar(0, 2), 1, asks("grind"), { seen }));
    expect(s.missing).toEqual(bar(0, 2));
    expect(counterWords(s, 1)).toBe("Land 2 more grinds to clear the debt");
    expect(settle(input(plus(bar(0, 2), s.missing), 1, asks("grind"), { seen })).letGo).toHaveLength(1);
  });

  it("promise 22: the counter names a kind only when no other kind would do (7.1: a grind or a flip clears both)", () => {
    // 7.1's turn 1: a Hat Trick with a flip pays the Kick; one grind or one flip more makes a Hat Trick with a spin.
    const s = settle(input(bar(2, 0, 2, 1), 1, asks("flip", "spin")));
    expect([s.letGo.length, s.short, s.kind]).toEqual([1, 1, null]);
    expect(counterWords(s, 2)).toBe("Land 1 more to clear both debts");
    // Two grinds on the bar with the Hat Trick not yet seen: two more grinds or two of the other kinds would do.
    expect(counterWords(settle(input(bar(0, 2), 1, asks("grind"))), 1)).toBe("Land 2 more to clear the debt");
  });

  it("promise 22: with one feat on the bar and a second debt owed, 'Land 3 more to clear both debts'", () => {
    const s = settle(input(bar(4), 1, asks("spin", "grind")));
    expect(s.letGo).toHaveLength(1);
    expect(s.short).toBe(3);
    expect(counterWords(s, 2)).toBe("Land 3 more to clear both debts");
    expect(settle(input(plus(bar(4), s.missing), 1, asks("spin", "grind"))).letGo).toHaveLength(2);
  });

  it("promise 22: the counter says nothing while nothing is owed or once the bar clears every debt, and shows a far feat's count (T5 r7 finding 6)", () => {
    expect(counterWords(settle(input(bar(3), 1, [])), 0)).toBeNull();
    expect(counterWords(settle(input(bar(4), 1, asks("spin"))), 1)).toBeNull();
    const far = settle(input(bar(), 3, asks("spin")));
    expect([far.short, counterWords(far, 1)]).toEqual([16, "Land 16 more to clear the debt"]);
    expect(counterWords(settle(input(each(4), 3, asks("spin", "grind"))), 2)).toBe("Land 16 more to clear both debts");
    expect(counterWords(settle(input(bar(1, 1, 1, 0), 1, asks("spin", "spin", "grind"))), 3)).toBe("Land 3 more to clear two debts");
    expect(counterWords(settle(input(bar(3), 1, asks("spin", "grind"))), 2)).toBe("Land 1 more spin to clear a debt");
  });

  // Regression (2026-12-23, a run with Grip Tape Halo): "Land 16 more" stood under an empty bar that twelve tricks fill.
  it("promise 22: where a kind's first trick brings one more with it, the counter counts the tricks she has to play", () => {
    const halo = (b: Bar): Bar => bar(...(KINDS.map((k) => (b[k] > 0 ? b[k] + 1 : 0)) as [number, number, number, number]));
    const under = (b: Bar, act: number, god: Kind): Settlement => settle({ ...input(halo(b), act, asks(god)), first: 1 });
    expect(counterWords(under(bar(), 3, "spin"), 1)).toBe("Land 12 more to clear the debt");
    expect(counterWords(under(bar(3, 3, 3, 0), 3, "spin"), 1)).toBe("Land 3 more flips to clear the debt");
    expect(counterWords(under(bar(3, 1, 1, 0), 2, "spin"), 1)).toBe("Land 1 more flip to clear the debt");
    for (const act of [1, 2, 3, 4])
      for (const god of KINDS)
        for (const b of [bar(), bar(1), bar(0, 2), bar(1, 0, 3), bar(2, 2, 0, 1), bar(3, 3, 3, 0)]) {
          const s = under(b, act, god);
          const where = `act ${act}, the ${god}'s, ${JSON.stringify(b)}`;
          if (s.short === 0) expect(s.letGo, where).toHaveLength(1);
          else expect(under(plus(b, s.missing), act, god).letGo, where).toHaveLength(1);
        }
  });

  it("promise 22: over every bar of up to four of each kind, in every act, the counter's words are what the settlement does", () => {
    promise22(settle, counterWords);
  });

  it("break: a counter written apart from the settlement, pricing the next debt's feat against the whole bar, caught by promise 22", () => {
    const apart: SettleFn = (i) => {
      const s = settle(i);
      const next = i.debts.find((d) => !s.letGo.some((l) => l.debt === d.id));
      if (next === undefined) return s;
      const alone = settle({ ...i, debts: [next] });
      return { ...s, missing: alone.missing, short: alone.short };
    };
    expect(() => promise22(apart, counterWords)).toThrow(/expected/);
  });
});

// ---- the settlement against a plain search of every way -------------------------------------------------------------

/** The act's feats written out again by hand, apart from `feats.ts`: what each needs, and the god kinds it pays. */
function formsByHand(act: number): readonly { readonly needs: Bar; readonly pays: readonly Kind[]; readonly seen: Seen | null }[] {
  if (act >= 3) return [{ needs: each(4), pays: KINDS, seen: null }];
  if (act === 2) return KINDS.map((k) => ({ needs: { ...each(1), [k]: 4 }, pays: [k], seen: null }));
  const threes = KINDS.flatMap((a, x) => KINDS.flatMap((b, y) => KINDS.flatMap((c, z) => (x < y && y < z ? [[a, b, c]] : []))));
  return [
    ...KINDS.map((k) => ({ needs: { ...emptyBar(), [k]: 4 }, pays: [k], seen: `ultimate-${k}` as Seen })),
    ...threes.map((t) => ({ needs: { ...emptyBar(), [t[0]!]: 1, [t[1]!]: 1, [t[2]!]: 1 }, pays: t, seen: "hatTrick" as Seen })),
  ];
}

/** The debts (by place in the list) that the most disjoint feats let go, the earlier debts first, found by trying every way. */
function letGoByHand(i: SettleIn): number[] {
  const forms = formsByHand(i.act).filter((f) => !(i.seenRule && f.seen !== null && i.seen.includes(f.seen)));
  const better = (a: readonly number[], b: readonly number[]): boolean => a.length > b.length || (a.length === b.length && a.join(",") < b.join(","));
  const from = (j: number, left: Bar): number[] => {
    if (j === i.debts.length) return [];
    let best = from(j + 1, left);
    for (const f of forms) {
      if (!f.pays.includes(i.debts[j]!.god)) continue;
      if (KINDS.some((k) => f.needs[k] > left[k])) continue;
      const rest = bar(left.spin - f.needs.spin, left.grind - f.needs.grind, left.hands - f.needs.hands, left.flip - f.needs.flip);
      const way = [j, ...from(j + 1, rest)];
      if (better(way, best)) best = way;
    }
    return best;
  };
  return from(0, { ...i.bar });
}

describe("promise 19: the settlement, against a search of every way", () => {
  it("promise 19: on every bar of up to four of each kind, it lets go the most debts disjoint feats allow, the earlier debts first", () => {
    for (const scene of SCENES)
      for (const b of bars(4)) {
        const i: SettleIn = { ...scene, bar: b };
        expect(settle(i).letGo.map((l) => i.debts.findIndex((d) => d.id === l.debt)), `act ${scene.act}, bar [${KINDS.map((k) => b[k]).join(",")}]`).toEqual(letGoByHand(i));
      }
  });
});

describe("the settlement's own shape", () => {
  it("lets nothing go and misses nothing on an empty list, and never uses a symbol twice", () => {
    expect(settle(input(each(5), 2, []))).toEqual({ letGo: [], seen: [], missing: emptyBar(), short: 0, kind: null });
    for (const b of bars(4)) {
      const s = settle(input(b, 1, asks("spin", "grind", "hands")));
      const used = s.letGo.reduce((u, l) => plus(u, { ...l.feat.uses }), emptyBar());
      for (const k of KINDS) expect(used[k]).toBeLessThanOrEqual(b[k]);
      expect(s.letGo.length).toBeLessThanOrEqual(Math.min(3, featsOn(b, 1).length));
    }
  });
});

// The offer never said which feat a god asks, and a Hat Trick already seen paid nothing: what the offer draws is read
// off the settlement's own forms, so it is held to the settlement here.
describe("the ways to pay a debt, as the offer draws them", () => {
  it("names exactly the symbols the settlement lets that god's debt go for, and none it has seen", () => {
    for (const god of KINDS)
      for (const act of [1, 2, 3, 4])
        for (const seen of [[], ["hatTrick"], [`ultimate-${god}`]] as Seen[][])
          for (const w of waysToPay(god, act, seen)) {
            const need = { ...w.needs };
            for (const k of KINDS.filter((x) => x !== god).slice(0, w.others)) need[k] += 1;
            const at = `${god} act ${act} ${w.feat} seen ${seen.join()}`;
            expect(settle(input(need, act, asks(god), { seen })).letGo, at).toHaveLength(1);
            for (const k of KINDS) if (need[k] > 0) expect(settle(input({ ...need, [k]: need[k] - 1 }, act, asks(god), { seen })).letGo, `${at}, a ${k} short`).toHaveLength(0);
          }
  });

  it("says them as a person would", () => {
    expect(askWords("flip", 1)).toBe("Land 4 flips in one line, or a flip and two other kinds.");
    expect(askWords("flip", 1, ["hatTrick"])).toBe("Land 4 flips in one line.");
    expect(askWords("hands", 2)).toBe("Land 4 hand tricks and one of each other kind in one line.");
    expect(askWords("grind", 3)).toBe("Land 4 of every kind in one line.");
  });
});

// 2026-12-23, a stranger's first runs: they landed a line that paid the other debt than the one they meant, and twice
// landed three kinds that had paid already. So each debt shows its own feats filled by what is left for it.
describe("how near a landing of this run has come to what the gods ask", () => {
  it("is the one with the fewest symbols missing, for each line they ask for by itself, and the later of two", () => {
    const wide = nearer(undefined, bar(9, 9, 0, 0)), even = nearer(wide, bar(4, 4, 4, 2)), after = nearer(even, bar(9, 9, 0, 0));
    expect(nearestTo(wide, "flip", 3)).toEqual(bar(9, 9, 0, 0));
    for (const near of [even, after]) for (const god of KINDS) expect(nearestTo(near, god, 3)).toEqual(bar(4, 4, 4, 2));
    // A 4x4 led by flips is two short of the even one; led by spins it is landed.
    expect([nearestTo(after, "flip", 2), nearestTo(nearer(after, bar(1, 1, 0, 4)), "flip", 2)]).toEqual([bar(4, 4, 4, 2), bar(1, 1, 0, 4)]);
    expect(nearestTo(nearer(after, bar(4, 4, 2, 4)), "spin", 3)).toEqual(bar(4, 4, 2, 4));
  });

  it("is nothing before her first landing, nor in Act 1", () => {
    for (const god of KINDS) expect([nearestTo(undefined, god, 2), nearestTo(undefined, god, 3), nearestTo(nearer(undefined, each(4)), god, 1)]).toEqual([null, null, null]);
  });

  it("is kept by the run from fight to fight, and a run from before it was kept goes on", () => {
    const near = (s: GameState) => lineRunOf(s.run)?.record?.near?.groove;
    const wins = (s: GameState, b: Bar): GameState => {
      let won = s;
      while (won.screen.screen === "encounter") {
        won = edit(game, lineFor(won, 9000), (es) => { es.enc.waves = []; es.enc.enemies.forEach((e) => (e.hp = 1)); lineIn(game, es.state).bar = { ...b }; });
        won = endTurn(game, won, `land:${read(game, won).enc.enemies[0]!.uid as number}`).state;
      }
      return won;
    };
    const first = wins(spotFight("a2-gap"), bar(4, 4, 4, 2));
    expect(near(first)).toEqual(bar(4, 4, 4, 2));
    const old = structuredClone(first) as GameState;
    delete (lineRunOf(old.run)!.record as { near?: unknown }).near;
    for (const [run, best] of [[first, bar(4, 4, 4, 2)], [old, bar(9, 0, 0, 0)]] as const) expect(near(wins(nextFight(game, run, fight("a2-gap")), bar(9, 0, 0, 0)))).toEqual(best);
  });
});

describe("what each debt asks over the line as it lies", () => {
  const two = [{ id: 1, god: "spin" }, { id: 2, god: "flip" }] as const;
  const drawn = (i: SettleIn) => asked(i).map((a) => a.ways.map((w) => `${w.feat}${w.pays ? " pays" : w.spent ? " spent" : ""} ${w.tricks.map((t) => `${t.kind ?? "other"}${t.has ? "+" : ""}`).join(" ")}`));

  it("asks for every trick by its kind on an empty line, his own first", () => {
    expect(drawn(input(bar(), 1, [two[1]]))).toEqual([["ultimate flip flip flip flip", "hatTrick flip other other"]]);
    expect(drawn(input(bar(), 2, [two[1]]))).toEqual([["fourByFour flip flip flip flip spin grind hands"]]);
  });

  it("lights the feat that pays with the tricks it takes, and gives the other debt what is left", () => {
    // Three kinds and a flip over: the first is paid with them, and the flip is the first of the second's three.
    expect(drawn(input(bar(1, 1, 1, 1), 1, two))).toEqual([["ultimate spin spin spin spin", "hatTrick pays spin+ grind+ hands+"], ["ultimate flip+ flip flip flip", "hatTrick flip+ other other"]]);
    // Four spins pay the Carver, who leaves three kinds to the Kick.
    expect(drawn(input(bar(5, 1, 0, 1), 1, two))).toEqual([["ultimate pays spin+ spin+ spin+ spin+", "hatTrick spin other other"], ["ultimate flip flip flip flip", "hatTrick pays flip+ spin+ grind+"]]);
  });

  it("strikes a feat that has paid, and both his ways stay there", () => {
    expect(drawn(input(bar(), 1, [two[1]], { seen: ["hatTrick"] }))).toEqual([["ultimate flip flip flip flip", "hatTrick spent flip other other"]]);
  });

  // Regression (2026-12-23, a stranger's first runs): the way that had paid went on filling as she played, and nothing
  // said why it was struck.
  it("fills no way that is spent, and says why it is", () => {
    const why = (i: SettleIn) => asked(i).map((a) => a.shut);
    const spent = input(bar(1, 1, 0, 1), 1, [two[1]], { seen: ["hatTrick"] });
    expect(drawn(spent)).toEqual([["ultimate flip+ flip flip flip", "hatTrick spent flip other other"]]);
    expect(why(spent)).toEqual(["Three kinds in one line already paid a debt, and in Act 1 each way pays only once."]);
    expect(why(input(bar(), 1, [two[1]], { seen: ["ultimate-flip"] }))).toEqual(["4 flips in one line already paid a debt, and in Act 1 each way pays only once."]);
    expect(why(input(bar(), 1, two))).toEqual([null, null]);
    expect(why(input(bar(), 2, [two[1]], { seen: ["hatTrick"] }))).toEqual([null]);
  });

  // Regression (2026-12-24, somebody who read the prices): with one of two debts paid by the line as it lay, the other's three kinds were
  // struck out, "This landing pays another debt with three kinds", while the counter said one trick more would clear both, as it does.
  it("strikes no way while the line is up that the same landing would still pay", () => {
    const line = input(bar(2, 1, 1, 1), 1, two);
    expect(counterWords(settle(line), 2)).toBe("Land 1 more to clear both debts");
    expect(asked(line).map((a) => [a.shut, a.ways.some((w) => w.spent)])).toEqual([[null, false], [null, false]]);
    expect(settle(input(bar(2, 2, 1, 1), 1, two)).letGo.map((x) => x.feat.feat)).toEqual(["hatTrick", "hatTrick"]);
  });

  it("pays exactly the debts the landing pays", () => {
    for (let n = 0; n < 5 ** 4; n++) {
      const b = bar(n % 5, Math.floor(n / 5) % 5, Math.floor(n / 25) % 5, Math.floor(n / 125) % 5);
      for (const act of [1, 2]) {
        const i = input(b, act, two);
        expect(asked(i).filter((a) => a.ways.some((w) => w.pays)).map((a) => a.debt), JSON.stringify([b, act])).toEqual(settle(i).letGo.map((x) => x.debt).sort());
      }
    }
  });
});
