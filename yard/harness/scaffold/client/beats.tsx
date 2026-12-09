// What each cue of the chassis's log means on the screen, in the shell's words (packages/shell/src/game.ts `Beat`):
// a play is the hero's pose and a blow at its target; an enemy's act moves the light to it and its blows land on the
// hero; Block, statuses, healing, arrivals and falls are the shell's beats; the page cuts where the fight starts or
// ends, the day turns or the run ends. The stage and the replay read these, never the engine's events.

import type { GameEvent, UnitRef, Zone } from "../../../packages/core/src/index.ts";
import type { Beat, Block, Cue, CueTable, FigureId } from "../../../packages/shell/src/game.ts";
import type { Shape } from "./engine.tsx";
import { HERO, enemyId, weightOf } from "./table.tsx";

type At = Parameters<CueTable<Shape>["beats"]>[1];

const ZONE: Readonly<Partial<Record<Zone, string>>> = { hand: "hand", unseen: "draw", window: "draw", discard: "discard", exhausted: "exhausted", deck: "deck" };

/** Who acts in an `enemyAct` block: the k-th enemy of the row as the enemy turn stands (the core runs one a row, left to right). */
function actorOf(block: Block<GameEvent>, within: readonly Block<GameEvent>[], at: At): FigureId | null {
  const turn = within.at(-1);
  const acts = turn?.children.filter((c): c is Block<GameEvent> => "children" in c && c.block === "enemyAct") ?? [];
  const k = acts.indexOf(block);
  const row = at.view.encounter?.enemies ?? [];
  const e = row[Math.max(0, k)] ?? row.at(-1);
  return e === undefined ? null : enemyId(e.uid);
}

/** The enemy whose act a cue is inside, or null. */
function actingIn(cue: Cue<GameEvent>, at: At): FigureId | null {
  const within = cue.t === "panel" ? [] : cue.within;
  const i = within.findIndex((b) => b.block === "enemyAct");
  return i < 0 ? null : actorOf(within[i]!, within.slice(0, i), at);
}

const whoOf = (u: UnitRef): FigureId => (u.unit === "player" ? HERO : enemyId(u.uid));

function weightAt(who: FigureId, at: At) {
  if (who === HERO) return "medium" as const;
  const e = at.obs?.screen.view === "encounter" ? at.obs.screen.enemies.find((x) => enemyId(x.uid) === who) : undefined;
  return e === undefined ? ("medium" as const) : weightOf(e.enemy);
}

function eventBeats(e: GameEvent, cue: Cue<GameEvent>, at: At): readonly Beat[] {
  switch (e.e) {
    case "hit": {
      const who = whoOf(e.target);
      const by = actingIn(cue, at) ?? (who === HERO ? null : HERO);
      const hit: Beat = { beat: "hit", who, amount: e.amount, blocked: e.amount === 0 && e.absorbed > 0, by: by === null ? null : weightAt(by, at) };
      return e.attack && by !== null ? [{ beat: "attack", who: by, at: [who], hits: 1, swing: "blow", weight: weightAt(by, at) }, hit] : [hit];
    }
    case "block":
      return e.delta > 0 ? [{ beat: "guard", who: whoOf(e.unit), amount: e.delta }] : [];
    case "status":
      return [{ beat: "status", who: whoOf(e.unit), glyph: e.status, delta: e.delta }];
    case "hp":
      return e.cause === "heal" && e.delta > 0 ? [{ beat: "heal", who: whoOf(e.unit), amount: e.delta }] : [];
    case "arrived":
      return [{ beat: "arrive", who: enemyId(e.enemy), from: "right" }];
    case "defeated":
      return [{ beat: "defeat", who: enemyId(e.enemy), how: e.how === "fled" ? "flee" : "fall", weight: weightAt(enemyId(e.enemy), at) }];
    case "cardMoved": {
      const from = ZONE[e.from];
      const to = ZONE[e.to];
      return from === undefined || to === undefined || from === to ? [] : [{ beat: "card", uid: e.card, from, to }];
    }
    case "turnStarted":
      return [{ beat: "turn", who: HERO }];
    case "encounterStarted":
    case "encounterEnded":
    case "day":
    case "runEnded":
      return [{ beat: "cut" }];
    default:
      return [];
  }
}

export const cues: CueTable<Shape> = {
  beats: (cue, at) => {
    if (cue.t === "event") return eventBeats(cue.event, cue, at);
    if (cue.t !== "block" || cue.edge !== "start") return [];
    const b = cue.block;
    if (b.block === "play") return [{ beat: "pose", who: HERO, pose: "play" }];
    if (b.block === "enemyAct") {
      const who = actorOf(cue.block, cue.within, at);
      return who === null ? [] : [{ beat: "turn", who }];
    }
    return [];
  },
  panels: () => [],
};
