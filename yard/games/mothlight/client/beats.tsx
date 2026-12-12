
import type { GameEvent, UnitRef, Zone } from "../../../packages/core/src/index.ts";
import type { Beat, Block, Cue, CueTable, FigureId } from "../../../packages/shell/src/game.ts";
import type { Shape } from "./engine.tsx";
import { HERO, enemyId, weightOf } from "./table.tsx";

type At = Parameters<CueTable<Shape>["beats"]>[1];

const ZONE: Readonly<Partial<Record<Zone, string>>> = { hand: "hand", unseen: "draw", window: "draw", discard: "discard", exhausted: "exhausted", deck: "deck" };

function actorOf(block: Block<GameEvent>, within: readonly Block<GameEvent>[], at: At): FigureId | null {
  const turn = within.at(-1);
  const acts = turn?.children.filter((c): c is Block<GameEvent> => "children" in c && c.block === "enemyAct") ?? [];
  const k = acts.indexOf(block);
  const row = at.view.encounter?.enemies ?? [];
  const e = row[Math.max(0, k)] ?? row.at(-1);
  return e === undefined ? null : enemyId(e.uid);
}

const whoOf = (u: UnitRef): FigureId => (u.unit === "player" ? HERO : enemyId(u.uid));

function weightAt(who: FigureId, at: At) {
  if (who === HERO) return "medium" as const;
  for (const o of [at.before, at.obs]) {
    const e = o?.screen.view === "encounter" ? o.screen.enemies.find((x) => enemyId(x.uid) === who) : undefined;
    if (e !== undefined) return weightOf(e.enemy);
  }
  return "medium" as const;
}

const flat = (x: GameEvent | Block<GameEvent>): GameEvent[] => ("children" in x ? x.children.flatMap(flat) : [x]);

const struck = (block: Block<GameEvent>): FigureId[] => flat(block).flatMap((e) => (e.e === "hit" && e.attack ? [whoOf(e.target)] : []));

function attackOf(who: FigureId, hits: readonly FigureId[], at: At): Beat | null {
  if (hits.length === 0) return null;
  return { beat: "attack", who, at: [...new Set(hits)], hits: hits.length, swing: "blow", weight: weightAt(who, at) };
}

function eventBeats(e: GameEvent, cue: Cue<GameEvent>, at: At): readonly Beat[] {
  switch (e.e) {
    case "hit": {
      const through = e.amount - (e.taken ?? 0) - e.absorbed;
      return [{ beat: "hit", who: whoOf(e.target), amount: through > 0 ? through : e.amount, blocked: e.amount > 0 && through <= 0, by: null }];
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
    if (b.block === "play") {
      const blow = attackOf(HERO, struck(b).filter((w) => w !== HERO), at);
      return [{ beat: "pose", who: HERO, pose: "play" }, ...(blow === null ? [] : [blow])];
    }
    if (b.block === "enemyAct") {
      const who = actorOf(cue.block, cue.within, at);
      if (who === null) return [];
      const blow = attackOf(who, struck(b).filter((w) => w === HERO), at);
      return [{ beat: "turn", who }, ...(blow === null ? [] : [blow])];
    }
    return [];
  },
  panels: () => [],
};
