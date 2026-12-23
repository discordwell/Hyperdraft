// The game's sound, as the shell plays it: every sound and loop drawn in the page by the code beside this file, and which
// loops lie under which page. cues.ts says what each thing that happens sounds like.

import { inputKind } from "../../../../packages/shell/src/app/input.ts";
import type { GameAudio } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import type { MothObs, Shape } from "../engine.tsx";
import { weightOf } from "../table.tsx";
import { takeHand } from "./hand.ts";
import { fails, wingsHeard } from "./hurt.ts";
import { GAIN } from "./mix.ts";
import { BEDS, SOUNDS } from "./table.ts";
import type { BedName } from "./table.ts";

/** How far on a fight with a keeper is: 1 with more than half its health, 2 from there down. Of several, the largest: the Whale's Heart, not a Rib; the two brothers of the choir, who are alike, both together. */
function keeperPart(obs: MothObs): number | null {
  const keepers = obs.screen.view === "encounter" ? obs.screen.enemies.filter((e) => weightOf(e.enemy) === "boss") : [], most = Math.max(...keepers.map((e) => e.maxHp));
  return keepers.length === 0 ? null : keepers.reduce((n, e) => (e.maxHp === most ? n + e.hp * 2 - e.maxHp : n), 0) > 0 ? 1 : 2;
}

/**
 * What a fight without a keeper has of its act's tune (tune.ts): a hard one the pulse as well; the others come in at its
 * beginning or its middle, by their name, so a fight sounds the same after a reload and seldom opens as the last one did.
 */
type Way = "hard" | "whole" | "half";
function wayIn(obs: MothObs): Way | null {
  if (obs.screen.view !== "encounter") return null;
  const { id } = obs.screen.case, tier = game.content.cases[id]?.tier;
  return tier === "boss" ? null : tier === "elite" ? "hard" : [...id].reduce((n, c) => n + c.charCodeAt(0), 0) % 2 === 0 ? "whole" : "half";
}

const actOf = (act: number | null) => (act === 2 ? 2 : act === 3 ? 3 : 1);
const seaOf = (act: number | null) => `sea.${actOf(act)}` as const;

/** The part of a run that lies at a choice in the dark water (`at`). */
const LIES = 0;

/** A control of the page's own, by its name; what an action of the game does is heard by what comes of it. */
const isControl = (id: string): boolean => /^[a-z][a-z0-9-]*$/.test(id) && id !== "end-turn";

export const audio: GameAudio<Shape> = {
  sounds: SOUNDS,
  beds: BEDS,
  mix: { gain: GAIN, crossfadeMs: 2200, groundUnder: 5, ringOn: true },
  blow: { sound: "blow.first" },
  early: true,
  bedHand: takeHand,
  at: (obs) => {
    const part = keeperPart(obs);
    // Off a fight, a part means the run is over and won.
    const home = obs.screen.view === "over" && obs.screen.result === "won" ? 1 : null;
    const who = part === null ? wayIn(obs) : null;
    // Between fights it says the boat lies at something in the dark water, on the page the chart has too.
    const lies = obs.screen.view === "board" && obs.road.choice !== null ? LIES : null;
    const at = part ?? home ?? lies;
    return { act: obs.run.act, boss: part !== null, ...(who === null ? {} : { who }), ...(at === null ? {} : { part: at }) };
  },
  bed: (page, at): readonly BedName[] => {
    const sea = seaOf(at.act);
    // The drowned choir sings wherever its keeper is not: her own is in another mode, and the two would jar.
    const night: readonly BedName[] = actOf(at.act) === 2 ? [sea, "hymn"] : [sea];
    // The ferry's tune is for those setting out and those come home; a run lost has only the sea.
    if (page === "title" || page === "newRun" || (page === "ending" && at.part === 1)) return [sea, "ferry"];
    if (page === "fight" && at.boss) {
      const tune = `keeper.${actOf(at.act)}` as const;
      return at.part === 2 ? [sea, tune, `${tune}.late`] : [sea, tune];
    }
    if (page === "fight" && at.who !== undefined) {
      const tune = `tune.${actOf(at.act)}` as const;
      return at.who === "hard" ? [...night, tune, `hard.${actOf(at.act)}`] : [...night, at.who === "half" ? `${tune}.half` : tune];
    }
    if (page === "rest" || page === "service") return [...night, "cove", "near"];
    return page === "run" && at.part === LIES ? [...night, "near"] : night;
  },
  // The act's tune is drawn while the chart is looked at, and a keeper's music long before he comes: some seconds' work, done while the first fights are played.
  soon: (_, at) => {
    if (at.act === null) return [];
    const n = actOf(at.act);
    return [`sea.${n}`, ...(n === 2 ? ["hymn"] : []), `tune.${n}`, `tune.${n}.half`, "cove", "near", `hard.${n}`, `keeper.${n}`, `keeper.${n}.late`];
  },
  // Called at every change of the page, so Pip's wings are told here too (hurt.ts). The music sinks as Pip comes to the
  // beacon, and the sea is back as its keeper is up.
  hush: (page, obs, model) => {
    fails(model !== null && wingsHeard(page, obs, model.view), model?.shell.settings ?? null);
    return model?.comes?.hides === true && model.comes.who.length === 0 ? 22 : 0;
  },
  // A fight begun and a fight ended have their own.
  page: (from, to) => (to === "fight" || from === "fight" || to === "ending" ? null : { sound: "page" }),
  // What the mouse goes over is only just heard; a press, a card taken up and a thing that does not give are felt.
  touch: (what, on) => {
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
  },
  // A story's pages turn; what opens one has its own.
  over: (from) => (from === null ? null : { sound: "page" }),
};
