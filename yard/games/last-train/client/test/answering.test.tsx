// A carriage that answers something (a coupled card's "whenever", "as your turn ends", "as it is destroyed"), on the page:
// it turns to its picture at work as it does so, what it does leaves from where it stands, and those that answer one thing
// do it one after another in the rules' order. What the rules tell of it is held in test/answers.test.ts; what a fitting
// does lights its sign in the bar. Run from yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/answering.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, Beat, GameShape, Log } from "../../../../packages/shell/src/game.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FightKey, FittingKey } from "../../content/keys.ts";
import { card, fight, fitting } from "../../content/keys.ts";
import { TRAIN, at as placeOf } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { cues } from "../beats.tsx";
import { FittingsHeld } from "../chart.tsx";
import { engine } from "../engine.tsx";
import { client } from "../index.tsx";
import type { LtEvent, LtState, Shape } from "../shape.tsx";
import { FIG } from "../shape.tsx";
import { slice } from "../slice.tsx";
import { elements } from "./elements.ts";

type Stands = { readonly cars: readonly CardKey[]; readonly hand?: readonly CardKey[]; readonly fight?: FightKey; readonly fittings?: readonly FittingKey[]; readonly energy?: number; readonly block?: number; readonly pan?: number; /** The place of one that is alight. */ readonly alight?: number };

/** A fight on her turn with these carriages coupled, from the front, and foes with health to last. */
function stands(o: Stands): LtState {
  const deck = [...(o.hand ?? []), ...o.cars, ...Array.from({ length: 10 }, (): CardKey => "brace")].map((k) => ({ card: card(k), tier: 0 }));
  const s = fightStart(game, { caseId: fight(o.fight ?? "a1_gate"), deck, relics: (o.fittings ?? []).map(fitting), hp: 80, maxHp: 80, flatcars: 8, seed: 1 });
  return engine.pack!.enter!(
    edit(
      s,
      (es, t) => {
        const uids = Object.values(es.run.deck).map((c) => c.uid);
        const [hand, coupled, left] = [uids.slice(0, o.hand?.length ?? 0), uids.slice(o.hand?.length ?? 0, deck.length - 10), uids.slice(deck.length - 10)];
        Object.assign(es.enc.piles, { hand: hand.map((uid) => ({ uid, paired: false })), exhausted: [...coupled], discard: [], unseen: [], window: left });
        t.cars = Object.fromEntries(coupled.map((uid, i) => [placeOf(i + 1), uid]));
        t.order = [...coupled];
        Object.assign(es.enc.player, { energy: o.energy ?? 3, block: o.block ?? 40 });
        for (const e of es.enc.enemies) Object.assign(e, { hp: 700, maxHp: 700 });
        (es.enc.mech as { ash: { pan: number } }).ash.pan = o.pan ?? 0;
        if (o.alight !== undefined) t.alight[String(coupled[o.alight - 1])] = 5;
      },
      game,
    ),
  );
}

type Step = Parameters<NonNullable<typeof slice.onStep>>[0];
type Played = { readonly step: Step; readonly after: LtState; readonly shown: Log<LtEvent>; readonly laid: readonly Laid<Shape>[]; readonly total: number };

/** The first step whose key starts so, as the page plays it; `quiet`: with none of these told. */
function plays(s: LtState, does: string, speed: "normal" | "fast" = "normal", quiet: readonly string[] = []): Played {
  const before = engine.observe(s);
  const key = before.legal.map((l) => l.key as string).find((k) => k.startsWith(does));
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  const after = engine.observe(r.state);
  const without = (log: Log<LtEvent>): Log<LtEvent> => log.flatMap((x): Log<LtEvent> => ("children" in x ? [{ ...x, children: without(x.children) }] : x.e === "mech" && x.by === TRAIN && quiet.includes(x.ev) ? [] : [x]));
  const shown = engine.shown(without(r.log as Log<LtEvent>) as typeof r.log, before, after) as Log<LtEvent>;
  const { cues: laid, total } = layoutReplay<Shape>(engine.present(s), { shown, panels: [] }, { engine, cues, obs: after, before, timing: { level: "light", reach: () => 0 } }, speed);
  expect(engine.differ(laid.at(-1)!.view, engine.present(r.state))).toBeNull();
  return { step: { action: r.action, before, after, log: r.log, shown } as unknown as Step, after: r.state, shown, laid, total };
}

const beats = (p: Played): { readonly at: number; readonly b: Beat }[] => p.laid.flatMap((c) => c.beats.map((b) => ({ at: c.at, b })));
const CARS = Array.from({ length: 8 }, (_, i) => FIG.car(i + 1));
/** What the carriages do to be seen, in order: "car:1 kitchen_car" as one turns to its picture at work, "car:1 shoots" as something leaves it, and "e1 hit 4". */
const seen = (p: Played): string[] =>
  beats(p).flatMap(({ b }) => {
    if (b.beat === "pose" && CARS.includes(b.who)) return b.as === "attack" ? [`${b.who} ${b.pose}`] : [];
    if (b.beat === "attack" && CARS.includes(b.who)) return [`${b.who} shoots`];
    return b.beat === "hit" && b.who.startsWith("e") ? [`${b.who} hit ${b.amount}`] : [];
  });
const from = (all: readonly string[], x: string): string[] => all.slice(all.indexOf(x));

describe("a carriage that answers", () => {
  it("turns to its picture at work, and its shot leaves from where it stands: each in its turn, and none that has nothing to answer", () => {
    const p = plays(stands({ hand: ["headbutt"], cars: ["kitchen_car", "steam_hammer", "kitchen_car"] }), "play:");
    expect(from(seen(p), "car:1 kitchen_car")).toEqual(["car:1 kitchen_car", "car:1 shoots", "e1 hit 4", "car:3 kitchen_car", "car:3 shoots", "e1 hit 4"]);
  });

  it("reads as a chain, front to back, with what an answer sets off after it", () => {
    // Alight, the front carriage activates twice. The Salvage Crew answers each blow, Friction and the Ratchet the repeat, and the Salvage Crew again the Ratchet's.
    const p = plays(stands({ cars: ["headbutt", "salvage_crew", "friction", "ratchet"], alight: 1 }), "endTurn:");
    expect(seen(p).filter((x) => !x.startsWith("e1")).slice(0, 10)).toEqual(["car:1 headbutt", "car:1 shoots", "car:2 salvage_crew", "car:1 headbutt", "car:1 shoots", "car:2 salvage_crew", "car:3 friction", "car:4 ratchet", "car:4 shoots", "car:2 salvage_crew"]);
  });

  it("holds its picture at work around the carriage it has activate, which shoots for itself", () => {
    const p = plays(stands({ cars: ["headbutt", "overtime"] }), "endTurn:");
    expect(seen(p).slice(0, 3)).toEqual(["car:2 overtime", "car:1 headbutt", "car:1 shoots"]);
    const inside = (log: Log<LtEvent>, of: readonly string[] = []): string[] => log.flatMap((x) => ("children" in x ? ((x.block as string) === "car" ? [[...of, x.label].join(">"), ...inside(x.children, [...of, x.label])] : inside(x.children, of)) : []));
    expect(inside(p.shown).slice(0, 2)).toEqual(["2", "2>1"]);
  });

  it("answers its own loss while it still stands, and is torn off the train after", () => {
    const p = plays(stands({ hand: ["loose_coupling"], cars: ["steam_hammer", "powder_car"] }), "play:");
    expect(seen(p)).toEqual(["car:2 powder_car", "car:2 shoots", "e1 hit 18"]);
    const [blast, torn] = [(b: Beat) => b.beat === "attack", (b: Beat) => b.beat === "scenery" && b.cue === "torn"].map((is) => beats(p).find(({ b }) => is(b))!.at);
    expect(blast).toBeLessThan(torn!);
  });

  it("answers its own loss to a foe once the foe has struck it, not before", () => {
    // The Heeler bites the back carriage in its second turn.
    const p = plays(plays(stands({ fight: "a1_heelers", block: 0, cars: ["headbutt", "steam_hammer", "powder_car"] }), "endTurn:").after, "endTurn:");
    const at = (is: (b: Beat) => boolean): number => beats(p).find(({ b }) => is(b))!.at;
    const [bitten, blast, torn] = [at((b) => b.beat === "hit" && b.who === FIG.car(3)), at((b) => b.beat === "attack" && b.who === FIG.car(3)), at((b) => b.beat === "scenery" && b.cue === "torn")];
    expect([bitten, blast, torn]).toEqual([bitten, blast, torn].toSorted((a, b) => a - b));
    expect(new Set([bitten, blast, torn]).size).toBe(3);
  });

  it("stands still where nothing comes of it, and moves for what it only promises", () => {
    const cud = (energy: number): string[] => seen(plays(stands({ cars: ["chew_the_cud"], energy }), "endTurn:"));
    expect(cud(0)).not.toContain("car:1 chew_the_cud");
    expect(cud(2)).toContain("car:1 chew_the_cud");
    // Regression (a look at a turn on Hard, 2026-12-25): Spare Parts brought a carriage back and never stirred.
    expect(seen(plays(stands({ hand: ["loose_coupling"], cars: ["spare_parts", "graze"] }), "play:"))).toEqual(["car:1 spare_parts"]);
  });

  it("throws the Cinder it gives its blow, which goes to it from the ash pan first", () => {
    const p = plays(stands({ cars: ["steam_hammer", "slingshot"], pan: 2 }), `mech:${TRAIN}:cinder:`);
    expect(seen(p).slice(0, 2)).toEqual(["car:2 slingshot", "car:2 shoots"]);
  });

  it("takes no turn a tenth longer than the same answers told of no carriage: a pass of eight carriages with six answers", () => {
    const s = stands({ cars: ["headbutt", "branding_iron", "ratchet", "governor", "barn_dance", "hay_wagon", "steam_hammer", "brace"], alight: 1 });
    for (const speed of ["normal", "fast"] as const) {
      const [now, was] = [plays(s, "endTurn:", speed), plays(s, "endTurn:", speed, ["reply", "replied"])];
      expect(now.total, speed).toBeLessThanOrEqual(1.1 * was.total);
    }
  });
});

describe("a fitting that answers", () => {
  const fittings = ["old_flatcar", "brass_boiler", "spark_arrestor"] as const satisfies readonly FittingKey[];
  /** The signs lit in the bar once this has played. */
  function lit(p: Played): string[] {
    const local = p.laid.reduce((l, { cue }, seq) => slice.onCue!({ cue, replay: 1, seq } as unknown as Parameters<NonNullable<typeof slice.onCue>>[0], l, engine.present(p.after)), slice.onStep!(p.step, slice.init()));
    const things = fittings.map((k) => ({ picture: `relic/${k}`, name: k, text: "" }));
    const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer }) as unknown as Store<GameShape>;
    const bar = createElement(FittingsHeld, { things, lit: Object.fromEntries(Object.entries(local.rung ?? {}).map(([key, at]) => [`relic/${key}`, at])) });
    const drawn = elements(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, bar)));
    return drawn.flatMap((e) => ("data-sign-lights" in e.attrs ? [e.attrs["data-sign-lights"]!] : []));
  }

  it("lights its own sign in the bar, and no other's; and none where nothing comes of it", () => {
    const s = stands({ hand: ["brace"], cars: ["steam_hammer"], fittings });
    expect(lit(plays(s, "play:"))).toEqual(["relic/spark_arrestor"]);
    expect(lit(plays(s, "endTurn:"))).toEqual([]);
  });
});
