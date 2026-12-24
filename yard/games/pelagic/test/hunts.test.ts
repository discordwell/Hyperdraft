// The hunts as data: every fight can open, comes on as its plate says, and is easier on Regular.

import { describe, expect, it } from "vitest";
import type { ActionDef, EnemyDef, Op } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions } from "../../../packages/core/src/index.ts";
import { FIGHT_DEFS, FIGHT_SPECS, fightId } from "../content/fights.ts";
import { FOE_DEFS, HUNTER_SPECS, easierOf, foeId } from "../content/foes.ts";
import { game } from "../content/index.ts";
import { FIGHTS, KIN, STARTER, hunterOf } from "../content/keys.ts";
import { comesOn, idOf } from "../mechanics/fall/data.ts";
import { FALL_TUNING } from "../mechanics/fall/tuning.ts";
import type { FallCase, FallFoe } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { fallOf } from "../mechanics/state.ts";
import { act, edit, endTurn, fightOf, read } from "./helpers/fight.ts";

const foes = new Map(FOE_DEFS.map((e) => [e.id as string, e]));
const fallFoe = (e: EnemyDef) => (e.mech as unknown as { readonly [FALL]: FallFoe })[FALL];
const hunterIn = (key: string) => foes.get(foeId(hunterOf(key)))!;
const caseOf = (key: string) => FIGHT_DEFS.find((c) => c.id === fightId(key))!;
const comesTo = (key: string, turn: number) => comesOn((caseOf(key).mech as unknown as { readonly [FALL]: FallCase })[FALL], turn);
const TURNS = Array.from({ length: 12 }, (_, i) => i + 1);
const strikes = (ops: readonly Op[]) => ops.flatMap((op) => (op.op === "attack" ? [op.amount as number] : []));
const eats = (a: ActionDef) => a.effect.some((op) => op.op === "mech" && op.ev === "eat");

describe("the hunts", () => {
  it("each fight has its own hunter alone as it opens, and every kin that comes to it is a kin of its act", () => {
    expect(FIGHT_DEFS.map((c) => c.id)).toEqual(FIGHTS.map((f) => idOf(f.key)));
    for (const f of FIGHTS) {
      const c = caseOf(f.key);
      expect(c.enemies.map((s) => s.enemy)).toEqual([foeId(hunterOf(f.key))]);
      expect([fallFoe(hunterIn(f.key)).role, fallFoe(hunterIn(f.key)).family]).toEqual(["hunter", f.family]);
      for (const key of TURNS.flatMap((t) => comesTo(f.key, t))) {
        const kin = foes.get(foeId(key))!;
        expect([key, fallFoe(kin).role, kin.acts]).toEqual([key, "kin", [f.act]]);
      }
    }
    // No kind of kin is written and never met.
    const made = FIGHTS.flatMap((f) => (({ own }) => (own?.word === "barrels" || own?.word === "splits" ? [own.kin.replace(/-\d$/, "")] : []))(fallFoe(hunterIn(f.key))));
    expect(KIN.filter((k) => !made.includes(k) && !FIGHTS.some((f) => FIGHT_SPECS[f.key]!.every === k || Object.values(FIGHT_SPECS[f.key]!.kin).flat().includes(k)))).toEqual([]);
  });

  it("on turn 1 a hunter Grows or does nothing, and a kin can wait", () => {
    for (const f of FIGHTS) {
      const { pattern } = hunterIn(f.key);
      const first = pattern.actions.find((a) => a.id === pattern.opener[0])!;
      const does = first.effect.map((op) => (op.op === "mech" ? op.ev : op.op));
      expect([f.key, does.length, ["grow", "rest"].includes(does[0]!)]).toEqual([f.key, 1, true]);
    }
    for (const e of FOE_DEFS.filter((x) => fallFoe(x).role === "kin")) expect([e.id, e.pattern.actions.some((a) => a.id === "wait")]).toEqual([e.id, true]);
  });

  it("the frenzy begins on the turn the plate says, one action a turn until then, and is never softer than the turn before it", () => {
    for (const f of FIGHTS) {
      const e = hunterIn(f.key);
      const { stages } = fallFoe(e);
      expect([f.key, stages!.frenzies]).toEqual([f.key, e.pattern.opener.length + 1]);
      expect(stages!.grow).toBeGreaterThan(0);
      const then = e.pattern.then;
      if (then.kind !== "cycle") throw new Error(`${f.key} does not go round`);
      const biggest = (ids: readonly string[]) => Math.max(...ids.map((id) => strikes(e.pattern.actions.find((a) => a.id === id)!.hardEffect ?? []).reduce((a, b) => a + b, 0)));
      expect([f.key, biggest(then.order) >= biggest(e.pattern.opener)]).toEqual([f.key, true]);
    }
  });

  it("once a hunter frenzies every strike of its goes Through, so no body that comes back each turn takes one away for good", () => {
    for (const f of FIGHTS) {
      const { pattern } = hunterIn(f.key);
      if (pattern.then.kind !== "cycle") throw new Error(`${f.key} does not go round`);
      for (const id of pattern.then.order)
        for (const op of pattern.actions.find((a) => a.id === id)!.hardEffect ?? [])
          if (op.op === "attack") expect([f.key, op.amount, op.flags]).toEqual([f.key, op.amount, expect.arrayContaining(["through"])]);
    }
  });

  it("a hunter's turn that eats has the same strikes without the Eat, for a fall with nothing in it", () => {
    for (const f of FIGHTS) {
      const { actions } = hunterIn(f.key).pattern;
      // A form its own rule picks (`turn_2_fed`) is not shown over an empty fall.
      for (const a of actions.filter((x) => eats(x) && /^(?:turn|frenzy)_\d+$/.test(x.id))) {
        const dry = actions.find((b) => !eats(b) && JSON.stringify(b.hardEffect) === JSON.stringify(a.hardEffect!.filter((op) => op.op === "attack")));
        expect([f.key, a.id, dry !== undefined]).toEqual([f.key, a.id, true]);
      }
    }
  });

  it("Regular is easier, most of all in a hard fight of Act 1 and a plain one of Act 2: less health and every strike smaller, down to 1, and nothing else changed", () => {
    for (const f of FIGHTS) {
      const e = hunterIn(f.key);
      const less = easierOf(f.key).strike;
      expect([f.key, less >= ((f.act === 1 && f.tier === "elite") || (f.act === 2 && f.tier === "normal") ? 2 : 1)]).toEqual([f.key, true]);
      expect(e.hp).toBeLessThan(e.hardBaseHp!);
      for (const a of e.pattern.actions) {
        const [soft, hard] = [strikes(a.effect), strikes(a.hardEffect ?? [])];
        expect([f.key, a.id, soft]).toEqual([f.key, a.id, hard.map((n) => Math.max(1, n - less))]);
        expect(a.effect.filter((op) => op.op !== "attack")).toEqual((a.hardEffect ?? a.effect).filter((op) => op.op !== "attack"));
      }
    }
  });

  it.each(FIGHTS.map((f) => f.key))("%s, met by one who only waits: nothing hurts her on turn 1, its kin come on their turns, and its frenzy is the worst of it", (key) => {
    const hunter = hunterIn(key);
    const frenzy = fallFoe(hunter).stages!.frenzies;
    // Carmine's ink turns him once her draw pile has run out, and the whale once nothing is left of it: those are other tests (own.test.ts).
    const deck = HUNTER_SPECS[key]!.own?.word === "inks" ? Array.from({ length: 6 }, () => STARTER).flat() : STARTER;
    let s = fightOf(game, fightId(key), deck.map(idOf), { hp: 1_000_000, act: FIGHTS.find((f) => f.key === key)!.act });
    // In the acts after the first her stones' colours are chosen before all else.
    if (legalAction(game, s, "endTurn:") === null) s = act(game, s, legalActions(game, s)[0]!.key).state;
    if (HUNTER_SPECS[key]!.own?.word === "whale") s = edit(game, s, (es) => void (fallOf(es)!.fall = 200));
    const lost: number[] = [];
    let due = 0;
    // All that have come: Carmine eats his own.
    const came = new Set<number>();
    for (let turn = 1; turn <= frenzy + 3 && s.screen.screen === "encounter"; turn++) {
      due = Math.min(FALL_TUNING.floor, due + comesTo(key, turn).length);
      const enc = read(game, s).enc;
      for (const e of enc.enemies) if (e.enemy !== hunter.id && e.hp > 0) came.add(e.uid);
      expect([turn, enc.turn, came.size]).toEqual([turn, turn, due]);
      const next = endTurn(game, s).state;
      lost.push(s.run.hp - next.run.hp);
      s = next;
    }
    expect(lost[0]).toBe(0);
    const before = lost.slice(0, frenzy - 1);
    expect(Math.max(...before)).toBeGreaterThan(0);
    // One that holds its breath goes up as its plate says, and that is the hunt won.
    const { own } = HUNTER_SPECS[key]!;
    expect([s.screen.screen, lost.length]).toEqual(own?.word === "breath" ? ["reward", own.at] : ["encounter", frenzy + 3]);
    // Each frenzied turn is stronger than the last that did the same.
    expect(Math.max(...lost.slice(frenzy - 1))).toBeGreaterThan(Math.max(...before));
  });
});
