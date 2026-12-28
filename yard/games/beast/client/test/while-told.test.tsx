// While a step is told the page shows that moment (KEPT.md B12, B13): the cards of the pack and both ends of the turn, played
// in rooms of every act, on a desk and on a phone, each looked at ten times a second from the press to the end.

import { expect, it } from "vitest";
import { legalActions, step } from "../../../../packages/core/src/index.ts";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import type { ReplayerDeps } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game as pack } from "../../content/index.ts";
import { trophyId } from "../../content/keys.ts";
import { KIND_KEYS, kindId } from "../../mechanics/cage/cards.ts";
import { signIn } from "../../mechanics/cage/foes/forecast.ts";
import { staysIn } from "../../mechanics/cage/foes/index.ts";
import { cageObserve } from "../../mechanics/cage/words.ts";
import { cageIn, flat, read } from "../../test/helpers/cage-fixture.ts";
import { foeFight, plain } from "../../test/helpers/foe-fight.ts";
import { DRESS } from "../dress.tsx";
import { facts } from "../facts.tsx";
import { cageNow } from "../fight.tsx";
import client from "../index.tsx";
import { airNow, airTold } from "../name-sign.tsx";
import type { BeastEvent, BeastObs, BeastState, CageTold, Model, Shape } from "../shape.tsx";
import { thingFigure } from "../shape.tsx";
import { toldAfter } from "../slice.tsx";
import { lineNow, lineOf, sceneWith, standOf } from "../table.tsx";
import { FORMS, boxAt, pageOf, plainly } from "./page.tsx";
import { caughtPart, onPlan } from "./rooms.ts";

const COUNTS = /^(hero\.hp|bars|fright:.*)$/;
const beside = (o: BeastObs): number => (o.turn?.cage.pull ?? 0) + (o.turn?.cage.braced ?? 0);
const truth = (o: BeastObs): Readonly<Record<string, number>> => facts.truth(o) as Readonly<Record<string, number>>;
/** The numbers on a page, by what they count; not what a held card would make them. */
const numbers = (page: string): readonly (readonly [string, number])[] =>
  [...page.matchAll(/<[a-z]+ [^>]*data-value-of="([^"]*)"[^>]*>([^<]*)/g)].filter((m) => COUNTS.test(m[1]!) && !m[0].includes("data-preview=")).map((m) => [m[1]!, Number(m[2])]);

/** The replayer, with every change of a number there to be seen for a tenth of a second, one that has no picture of its own too. */
const seen = ((deps: ReplayerDeps<Shape>) => fakeReplayer({ ...deps, cues: { ...deps.cues, beats: (cue, at) => { const beats = deps.cues.beats(cue, at); return beats.length === 0 && cue.t === "event" && (cue.event.e === "hp" || cue.event.e === "mech") ? [{ beat: "hold", ms: 100 }] : beats; } } })) as typeof fakeReplayer;

it("nobody is there before he comes or again once he is gone, and every number goes from what it was to what it is as it is told, and not back", () => {
  const wrong: string[] = [], moved = new Map<string, number>();
  let came = 0, went = 0;
  // And a turn that he spends in the cage himself, whose bars break blow by blow (B13, 2026-12-22).
  const rooms: readonly (CaseId | null)[] = [...(Object.keys(pack.content.cases) as CaseId[]).filter((_, k) => k % 12 === 0), null];
  for (const [i, id] of rooms.entries()) {
    const form = i % 2 === 0 ? "phone" : "desk", box = boxAt(form), clock = new ManualClock();
    const deck = ["surprise", "hello", "put_up_bars", "put_up_bars", ...Array.from({ length: 6 }, (_, k) => KIND_KEYS[(i * 8 + k) % KIND_KEYS.length]!)].map((k) => ({ card: kindId(k as (typeof KIND_KEYS)[number]), upgraded: true, tier: 1 as const }));
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: plainly, clock, storage: null, replayer: seen }), obs = (): BeastObs => store.obs() as BeastObs;
    store.setSettings({ speed: "normal" });
    store.loadFixture((id === null ? foeFight(["guard", "moth"], ["duck", "duck"], { bars: 20, before: (_, c) => void (c.heHides = true) }).s : encounterState(pack, { caseId: id, difficulty: i % 4 > 1 ? "hard" : "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, i + 1)) as Shape["state"]);
    store.settleNow();
    for (let n = 0; n < 6 && obs().screen.view === "encounter"; n++) {
      // Two cards, then the end of the turn, with the door held where it can be.
      const { legal } = obs(), plays = legal.filter((l) => l.key.startsWith("play:")), l = (n % 3 !== 2 ? plays[(n * 3 + i) % Math.max(1, plays.length)] : undefined) ?? legal.find((x) => x.key === "endTurn:hold") ?? legal.find((x) => x.key === "endTurn:press") ?? legal[0]!;
      const before = obs(), was = truth(before), say = (what: string): void => void wrong.push(`${id ?? "in the cage"} on a ${form}, ${l.key}${l.action.t === "play" ? ` (${deck[Number(l.action.card) - 1]?.card})` : ""}: ${what}`);
      store.send({ kind: "act", key: l.key } as never);
      const is = truth(obs()), won = obs().screen.view !== "encounter", nerve = new Map(obs().turn?.cage.things.map((x) => [`fright:${thingFigure(x.uid)}`, x.nerve])), counts = new Map<string, number[]>(), there = new Map<string, boolean[]>();
      for (let t = 0, last: unknown; t < 400 && store.getSnapshot().shell.busy; t++, clock.advance(100)) {
        const model = store.getSnapshot().model as unknown as Model;
        if (model === last) continue;
        last = model;
        if (model.shown?.screen.view !== "encounter") break;
        const figures = new Set((sceneWith(DRESS)(model, box)?.figures ?? []).map((f) => f.id as string).filter((x) => !x.startsWith("pizza:")));
        for (const f of new Set([...there.keys(), ...figures])) {
          const stood = there.get(f) ?? there.set(f, t === 0 ? [] : [false]).get(f)!;
          if (stood[stood.length - 1] !== figures.has(f)) stood.push(figures.has(f));
        }
        for (const [k, v] of numbers(pageOf(store, form))) {
          const seen = counts.get(k) ?? counts.set(k, []).get(k)!;
          if (seen[seen.length - 1] !== v) seen.push(v);
        }
      }
      for (const [f, seen] of there) {
        if (seen.length > 2) say(`${f} comes and goes: ${seen.join()}`);
        if (seen.length === 2) seen[1] ? came++ : went++;
      }
      for (const [k, seen] of counts) {
        const last = seen[seen.length - 1]!, name = k.split(":")[0]!, most = nerve.get(k) ?? Infinity;
        if (seen.length > 1) moved.set(name, (moved.get(name) ?? 0) + 1);
        // A burst is told at once, and halves the Fright of those it lets out.
        if (was[k] !== undefined && seen[0] !== was[k] && name !== "fright") say(`${k} is ${seen[0]} from the first, and was ${was[k]}`);
        // A card may put bars up and shut the door on them, and one that ran in may walk out again with half its Fright; nothing opens a shut cage again.
        const turns = seen.slice(1).map((v, j) => Math.sign(v - seen[j]!)).filter((d, j, all) => j === 0 || d !== all[j - 1]), back = turns.length > (name === "hero.hp" ? 1 : 2) || (name === "bars" && l.action.t === "play" && turns.join() === "-1,1");
        if (back) say(`${k} goes ${seen.join(", ")}`);
        // Panic is counted in the cage, and a cell takes its bars as it goes. And told only as the step ends, found so on 2026-12-25: what holds the door beside the bars (Brace, Tug of War).
        const late = name === "fright" ? Math.max(was[k] ?? 0, last, is[k] ?? 0) > most : name === "bars" && (beside(before) !== beside(obs()) || before.inCells !== obs().inCells);
        if (!won && is[k] !== undefined && last !== is[k] && !late) say(`${k} is told as ${seen.join(", ")}, and is ${is[k]}`);
      }
      store.settleNow();
    }
  }
  expect(wrong.slice(0, 20), String(wrong.length)).toEqual([]);
  expect([came > 1, went > 0, [...moved].filter(([, n]) => n > 9).map(([k]) => k).sort()], `${came} came, ${went} went, ${JSON.stringify([...moved])}`).toEqual([true, true, ["bars", "fright", "hero.hp"]]);
});

// Regressions (2026-12-23, 12-24): new bars were heard at 0.7 s and counted at 2 s, as the step ended; and the bars a push broke fell two seconds after it.
// 2026-12-25: so did what On Camera, Live Stream, Whistle and Poker Chip bring and the bar SCP-3168 eats; and new bars that do not count for SCP-4975 were counted for a moment.
it("the cage's bars, his Hype, who is in the cage and the letters of a boss's name have nowhere left to go once a step is told, in any room, whatever card, trophy or thing changed them", () => {
  const wrong: string[] = [], moved = { bars: 0, hype: 0, in: 0, out: 0, counted: 0, brood: 0, letters: 0 }, relics = Object.keys(pack.content.relics);
  const look = (s: GameState) => { const { enc } = read(s, pack), cage = cageObserve(read(s, pack), cageIn(s, pack)) as unknown as NonNullable<BeastObs["turn"]>["cage"]; return { cage, enc, obs: { screen: { view: "encounter", case: { id: enc.caseId }, enemies: enc.enemies, caged: [] }, turn: { cage } } }; };
  const told = (name: string, s: GameState, action: Parameters<typeof step>[2]): GameState | null => {
    const r = step(pack, s, action);
    if (!r.ok || r.state.screen.screen !== "encounter" || r.state.screen.enc.outcome !== null) return null;
    const was = look(s), is = look(r.state), events = flat(r.events) as unknown as BeastEvent[], said = events.flatMap((e) => (e.e === "mech" ? [signIn(e)?.kind ?? e.ev] : []));
    const all = events.reduce<CageTold | null>((so, event) => { const cue = { t: "event", event, within: [] } as never; return airTold(toldAfter(so, { cue }), cue); }, null);
    const model = { obs: is.obs, shown: was.obs, view: { encounter: { enemies: is.enc.enemies, caged: was.enc.enemies.map((x) => x.uid).filter((uid) => !is.enc.enemies.some((x) => x.uid === uid)) } }, told: all } as unknown as Model, now = cageNow(model)!;
    // SCP-2317 pushes harder by the chain it is told to lose; what a Panic in the cage adds is counted as the step ends.
    for (const k of ["bars", "hype", ...(name === "SCP-2317" ? ["push" as const] : [])] as const) {
      // Hype no card of his reads is no count of the page's.
      if (was.cage[k] === null || is.cage[k] === null) continue;
      if (k !== "push" && was.cage[k] !== is.cage[k]) moved[k]++;
      if (now[k] !== is.cage[k]) wrong.push(`${name}: ${k} ${was.cage[k]} told as ${now[k]}, and is ${is.cage[k]}: ${said.join(", ")}`);
    }
    const [air, had, has] = [airNow(model), was.cage.air ?? null, is.cage.air ?? null].map((x) => JSON.stringify(x));
    if (had !== has) moved.letters++;
    if (air !== has) wrong.push(`${name}: the name ${had} is told as ${air}, and is ${has}: ${said.join(", ")}`);
    // For SCP-4975 only some of the bars count.
    if (now.counted !== undefined && is.cage.counted !== undefined) {
      if (is.cage.counted.bars < is.cage.bars) moved.counted++;
      if (now.counted.bars !== is.cage.counted.bars) wrong.push(`${name}: ${now.counted.bars} of ${now.bars} bars are told to count, and ${is.cage.counted.bars} do: ${said.join(", ")}`);
    }
    const stays = new Set(is.enc.enemies.filter((x) => staysIn(x.enemy as string)).map((x) => x.uid as unknown as number));
    for (const { uid, inCage, foe } of is.cage.things) {
      // SCP-3199 is half of what it was once it has laid, and what has hatched is no egg.
      const line = lineNow(model, uid)?.foe, brood = (x: typeof foe): string => `${x?.egg === undefined ? "no egg" : "an egg"}, halved ${x?.halved ?? 0}`;
      if (brood(lineOf(was.cage, uid)?.foe) !== brood(foe)) moved.brood++;
      if (brood(line) !== brood(foe)) wrong.push(`${name}: ${uid} is told as ${brood(line)}, and is ${brood(foe)}: ${said.join(", ")}`);
      const before = was.cage.things.find((x) => x.uid === uid)?.inCage, stands = standOf(model, uid);
      if (before !== undefined && before !== inCage) moved[inCage ? "in" : "out"]++;
      // Who sits in the cage for good has no place in the row to be told of: chained.tsx draws it, off what it has lost of its chains.
      if (!stays.has(uid) && (stands === "cage") !== inCage) wrong.push(`${name}: ${uid} is told as ${stands}, and is ${inCage ? "in the cage" : "out of it"}: ${said.join(", ")}`);
    }
    return r.state;
  };
  // Every room with twelve of the cards and five of the trophies, others in the next, and what he does at random.
  const cases = Object.keys(pack.content.cases) as CaseId[], walk = (k: number, id: CaseId, five?: readonly string[]): void => {
    const some = <T,>(of: readonly T[], n: number): readonly T[] => Array.from({ length: n }, (_, j) => of[(k * n + j) % of.length]!);
    let s: GameState | null = encounterState(pack, { caseId: id, difficulty: k % 2 === 0 ? "regular" : "hard", soured: false, deck: some(KIND_KEYS, 12).map((x) => ({ card: kindId(x), upgraded: false })), relics: five ?? some(relics, 5), flags: [], hp: 900 } as never, k + 1);
    for (let n = 0; n < 16 && s !== null; n++) { const legal = legalActions(pack, s); s = told(`${id}, step ${n}`, s, legal[(k * 31 + n * 17) % legal.length]!.action); }
  };
  for (const [k, id] of cases.entries()) walk(k, id);
  // The Doorman's own door shuts on him, and in the same step SCP-2317 comes with him and loses its first chain (2026-12-28).
  walk(124, "beast_a3_gate_chains" as CaseId, (["prize_budget", "found_footage", "clearance", "feedback_loop", "must_go"] as const).map(trophyId));
  // SCP-2317 stays in there, and each push of it breaks some.
  expect(told("SCP-2317", foeFight([{ key: "scp_2317", in: true }, "moth"], ["duck"], { bars: 8 }).s, { t: "endTurn", payload: "press" } as never)).not.toBeNull();
  expect(wrong.slice(0, 20), String(wrong.length)).toEqual([]);
  expect([moved.bars > 100, moved.hype > 50, moved.in > 50, moved.out > 50, moved.counted > 0, moved.brood > 0, moved.letters > 10], JSON.stringify(moved)).toEqual([true, true, true, true, true, true, true]);
});

// As asked (2026-12-28): it is how one sees what a great turn has bought.
it.each(FORMS)("the last letter of a boss's name takes the blow over his head and what it would cost under END TURN with it, while the card is still told, on a %s", (form) => {
  const f = foeFight(["grey"], ["surprise"], { before: ({ enc }) => void Object.assign(enc.enemies[0]!, { hp: 15, maxHp: 15 }) }), clock = new ManualClock(), him = f.things[0]!;
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: plainly, clock, storage: null, replayer: seen }), told: string[] = [];
  store.setSettings({ speed: "normal" });
  store.loadFixture(plain(f.s) as BeastState);
  store.settleNow();
  const now = (): string => {
    const page = pageOf(store, form), over = page.slice(page.indexOf(`data-intent-of="${thingFigure(him)}"`));
    return [/aria-label="[^"]*: off the air"/.test(page) ? "dark" : "lit", /data-chip-glyph="(\w+)"/.exec(over)?.[1], page.includes('data-costs="press"') ? "costs" : "costs nothing"].join(", ");
  };
  const [before, after] = ["lit, hit, costs", "dark, lost, costs nothing"];
  expect(now()).toBe(before);
  store.send({ kind: "act", key: `play:${f.hand[0]}:e${him}` } as never);
  for (let t = 0; t < 100 && store.getSnapshot().shell.busy; t++, clock.advance(100)) if (told.at(-1) !== now()) told.push(now());
  expect(told).toEqual([before, after]);
  store.settleNow();
  expect(now()).toBe(after);
});

// Regressions (2026-12-25): with Complete Multitool every fight opened from the plan with its eight bars twice, and SCP-3125's second fight with what the first had left on top of its own.
it("a fight has its own bars and Hype from the first moment it stands there, whatever is told as it opens", () => {
  const plan = onPlan("crates");
  (plan.run.relics as unknown as string[]).push(...(["toolbox", "mixed_bag", "teleprompter"] as const).map(trophyId));
  const at = (store: Store<Shape>): string => [...pageOf(store, "desk").matchAll(/<[a-z]+ [^>]*data-value-of="(bars|hype)"[^>]*>([^<]*)/g)].filter((m) => !m[0].includes("data-preview=")).map((m) => `${m[1]} ${m[2]}`).join(", ");
  const opened = ([[plan, "travel:"], [caughtPart(), "endTurn:press"]] as const).map(([s, start]) => {
    const clock = new ManualClock(), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: plainly, clock, storage: null, replayer: seen }), from = new Set<string>();
    store.setSettings({ speed: "normal" });
    store.loadFixture(s as BeastState);
    store.settleNow();
    store.send({ kind: "act", key: (store.obs() as BeastObs).legal.find((l) => l.key.startsWith(start))!.key } as never);
    for (let t = 0, last: unknown; t < 900 && store.getSnapshot().shell.busy; t++, clock.advance(100)) {
      const model = store.getSnapshot().model as unknown as Model;
      // Between two fights of the last room a page without a cage stands for a moment.
      if (model !== last && model.shown === model.obs && at(store) !== "") from.add(at(store));
      last = model;
    }
    store.settleNow();
    return { from: [...from], is: at(store) };
  });
  expect(opened.map((o) => o.from), JSON.stringify(opened)).toEqual(opened.map((o) => [o.is]));
  for (const { is } of opened) expect(is).toMatch(/^hype [1-9]\d*, bars [1-9]/);
});
