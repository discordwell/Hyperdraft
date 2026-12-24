// The game's sound, as the shell plays it: every sound and loop drawn in the page by the code beside this file, and which
// loops lie under which page. cues.ts says what each thing that happens sounds like.

import { inputKind } from "../../../../packages/shell/src/app/input.ts";
import type { GameAudio } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import type { MothObs, Shape } from "../engine.tsx";
import { weightOf } from "../table.tsx";
import { hearsRising } from "./comes.ts";
import { takeHand } from "./hand.ts";
import { fails, failsNow, wingsHeard } from "./hurt.ts";
import { soundsByItself } from "./itself.ts";
import { GAIN, byHand } from "./mix.ts";
import { BEDS, SOUNDS } from "./table.ts";
import type { BedName } from "./table.ts";

/** How far on a fight with a keeper is: 1 with more than half its health, 2 from there down. Of several, the largest: the Whale's Heart, not a Rib; the two brothers of the choir, who are alike, both together. */
function keeperPart(obs: MothObs): number | null {
  const keepers = obs.screen.view === "encounter" ? obs.screen.enemies.filter((e) => weightOf(e.enemy) === "boss") : [], most = Math.max(...keepers.map((e) => e.maxHp));
  return keepers.length === 0 ? null : keepers.reduce((n, e) => (e.maxHp === most ? n + e.hp * 2 - e.maxHp : n), 0) > 0 ? 1 : 2;
}

/** How a page's paper turns, each time a little higher or lower than the last: 8 of 31 were the same take twice running (a film's count, 2026-12-24). */
const PAPERS = [1, 0.93, 1.06, 0.97, 1.1] as const;
let papers = 0;
const turned = () => ({ sound: "page", rate: PAPERS[papers++ % PAPERS.length]! }) as const;

/**
 * Where else the run stands, where the page's kind does not say it. A fight without a keeper has its act's tune (tune.ts):
 * a hard one the pulse as well; the others come in at its beginning or its middle, by their name, so a fight sounds the
 * same after a reload and seldom opens as the last one did.
 */
type Where = "hard" | "whole" | "half" | "water" | "shop" | "home" | "lost";
function whereOf({ screen, road }: MothObs): Where | null {
  switch (screen.view) {
    case "encounter": {
      const { id } = screen.case, tier = game.content.cases[id]?.tier;
      return tier === "elite" ? "hard" : [...id].reduce((n, c) => n + c.charCodeAt(0), 0) % 2 === 0 ? "whole" : "half";
    }
    // The boat lies at something in the dark water, on the page the chart has too.
    case "board": return road.choice === null ? null : "water";
    case "fence": return "shop";
    case "over": return screen.result === "won" ? "home" : "lost";
    default: return null;
  }
}

const actOf = (act: number | null) => (act === 2 ? 2 : act === 3 ? 3 : 1);

/** A control of the page's own, by its name; what an action of the game does is heard by what comes of it. */
const isControl = (id: string): boolean => /^[a-z][a-z0-9-]*$/.test(id) && id !== "end-turn";

export const audio: GameAudio<Shape> = {
  sounds: SOUNDS,
  beds: BEDS,
  mix: { gain: GAIN, crossfadeMs: 1700, riseMs: 1200, groundUnder: 9, ringOn: true },
  blow: { sound: "blow.first" },
  early: true,
  bedHand: takeHand,
  byItself: hearsRising,
  at: (obs) => {
    const part = keeperPart(obs), who = part === null ? whereOf(obs) : null;
    return { act: obs.run.act, boss: part !== null, ...(who === null ? {} : { who }), ...(part === null ? {} : { part }) };
  },
  // The act's sea, and over it the one tune of the place (places.ts, tune.ts, music.ts). A fight just won has the sea alone.
  bed: (page, at): readonly BedName[] => {
    const act = actOf(at.act), sea = `sea.${act}` as const;
    switch (page) {
      case "title":
      case "newRun":
        return [sea, "ferry"];
      case "fight":
        if (at.boss) return at.part === 2 ? [sea, `keeper.${act}`, `keeper.${act}.late`] : [sea, `keeper.${act}`];
        return at.who === undefined ? [sea] : at.who === "hard" ? [sea, `tune.${act}`, `hard.${act}`] : [sea, at.who === "half" ? `tune.${act}.half` : `tune.${act}`];
      case "rest":
        return [sea, `cove.${act}`];
      case "service":
        return [sea, at.who === "shop" ? `shop.${act}` : `cove.${act}`];
      case "ending":
        return [sea, at.who === "home" ? "home" : "lost"];
      default:
        return [sea, at.who === "water" ? `water.${act}` : `chart.${act}`];
    }
  },
  // Over what a fight brought, the way on is heard from a little way off.
  heard: (page) => (page === "reward" ? { from: 90, to: 900, gain: -4 } : null),
  // What the next pages will play, drawn while this one is looked at, and a keeper's music long before he comes: some seconds' work, done while the first fights are played.
  soon: (_, at) => {
    if (at.act === null) return ["chart.1", "tune.1", "tune.1.half"];
    const n = actOf(at.act);
    return [`sea.${n}`, `chart.${n}`, `tune.${n}`, `tune.${n}.half`, `water.${n}`, `cove.${n}`, `shop.${n}`, `hard.${n}`, `keeper.${n}`, `keeper.${n}.late`, ...(at.boss ? ["lost", ...(n === 3 ? ["home"] : [])] : [])];
  },
  // Called at every change of the page, so Pip's wings are told here too (hurt.ts). The music sinks as Pip comes to the
  // beacon, and the sea is back as its keeper is up.
  hush: (page, obs, model) => {
    soundsByItself();
    fails(model !== null && wingsHeard(page, obs, model.view), model?.shell.settings ?? null);
    return model?.comes?.hides === true && model.comes.who.length === 0 ? 22 : 0;
  },
  muffled: failsNow,
  // A fight begun and a fight ended have their own.
  // To the chart he flies up (passages.ts), and no paper turns.
  page: (from, to) => (to === "fight" || from === "fight" || to === "ending" || (from === "reward" && to === "run") ? null : turned()),
  // What the mouse goes over is only just heard; a press, a card taken up and a thing that does not give are felt.
  touch: byHand((what, on) => {
    switch (what) {
      case "over":
        // The mouse's way over the cards is pointing.ts's.
        return on.kind !== "card" ? { sound: "touch.over" } : inputKind() === "keys" ? { sound: "touch.card" } : null;
      // How a thing gives under the hand is heard as it is seen (press.ts), and here only that it comes up again.
      case "down":
        return null;
      case "press":
        return on.kind === "control" && isControl(on.id) ? { sound: "touch.press" } : null;
      case "lift":
        return { sound: "touch.lift" };
      case "back":
        // The sounds' own lamp in the lamp room is heard at each notch as loud as it is turned (lamp-room.tsx).
        if (on.kind === "control" && on.id === "wick") return { sound: "touch.press" };
        // In the lesson Pip's lantern goes out, and is lit again (lesson/page.tsx).
        return { sound: on.kind === "control" && on.id === "lesson-out" ? "lantern.out" : on.kind === "control" && on.id === "lesson-lit" ? "lantern.carried" : "card.drop" };
      case "refused":
        return { sound: "touch.no" };
    }
  }),
  // A story's pages turn; what opens one has its own.
  over: (from) => (from === null ? null : turned()),
};
