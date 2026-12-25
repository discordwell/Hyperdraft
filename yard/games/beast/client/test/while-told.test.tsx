// While a step is told the page shows that moment (KEPT.md B12, B13): the cards of the pack and both ends of the turn, played
// in rooms of every act, on a desk and on a phone, each looked at ten times a second from the press to the end.

import { expect, it } from "vitest";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import type { ReplayerDeps } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game as pack } from "../../content/index.ts";
import { KIND_KEYS, kindId } from "../../mechanics/cage/cards.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { DRESS } from "../dress.tsx";
import { facts } from "../facts.tsx";
import client from "../index.tsx";
import type { BeastObs, Model, Shape } from "../shape.tsx";
import { thingFigure } from "../shape.tsx";
import { sceneWith } from "../table.tsx";
import { boxAt, pageOf, plainly } from "./page.tsx";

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
      const before = obs(), eats = before.turn?.cage.things.some((x) => x.name.startsWith("SCP-3168")) === true, was = truth(before), say = (what: string): void => void wrong.push(`${id ?? "in the cage"} on a ${form}, ${l.key}${l.action.t === "play" ? ` (${deck[Number(l.action.card) - 1]?.card})` : ""}: ${what}`);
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
        const turns = seen.slice(1).map((v, j) => Math.sign(v - seen[j]!)).filter((d, j, all) => j === 0 || d !== all[j - 1]), back = turns.length > (name === "hero.hp" ? 1 : 2) || (name === "bars" && turns.join() === "-1,1");
        if (back) say(`${k} goes ${seen.join(", ")}`);
        // Panic is counted in the cage, and a cell takes its bars as it goes. And told only as the step ends, found so on 2026-12-25: what holds the door beside the bars (Brace, Tug of War) and a bar SCP-3168 eats.
        const late = name === "fright" ? Math.max(was[k] ?? 0, last, is[k] ?? 0) > most : name === "bars" && (beside(before) !== beside(obs()) || eats || before.inCells !== obs().inCells);
        if (!won && is[k] !== undefined && last !== is[k] && !late) say(`${k} is told as ${seen.join(", ")}, and is ${is[k]}`);
      }
      store.settleNow();
    }
  }
  expect(wrong.slice(0, 20), String(wrong.length)).toEqual([]);
  expect([came > 1, went > 0, [...moved].filter(([, n]) => n > 9).map(([k]) => k).sort()], `${came} came, ${went} went, ${JSON.stringify([...moved])}`).toEqual([true, true, ["bars", "fright", "hero.hp"]]);
});
