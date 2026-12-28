// The runs he keeps in this browser (the owner, 2026-12-24: "we should store run histories locally but only on demand"),
// by the shell's own shelf, story and teller (packages/shell/src/kept): one store, one format and one file for every game.
// What stands here is what those need to know of this one: how its runs begin, what its stops are, and whom a man of a fight
// is drawn as.

import type { ActNo, CaseId, Game, GameState, LeadId, Observation, Profile, View } from "@yard/core";
import { SCHEMA, contentHash, gameForRun, legalAction, newRun, observe, step } from "@yard/core";
import type { BuildingId } from "@yard/content-noir";
import { centroid, dayOffBuilding, noirCity, whereOf } from "@yard/content-noir";
import type { RecorderState, RunLogLine } from "@yard/protocol";
import { coreMarks, coreOpening, setupOf, spokenName } from "@yard/protocol";
import type { ActionKey, CardFace } from "../../../../shell/src/game.ts";
import { KEY, namespaceOf, storageKey } from "../../../../shell/src/game.ts";
import type { KeptRun } from "../../../../shell/src/kept/shelf.ts";
import { Shelf, keptDrawer, keptIn, keptRunOf, roomFor } from "../../../../shell/src/kept/shelf.ts";
import type { StopNow, StopSaid, Tale } from "../../../../shell/src/kept/story.ts";
import type { Told } from "../../../../shell/src/kept/tale.ts";
import { taleFrom, taleOf, toldOn } from "../../../../shell/src/kept/tale.ts";
import type { Keeps } from "../../../../shell/src/kept/telling.ts";
import { plainFace } from "../../../../shell/src/ui/sort.ts";
import { castFigure } from "../assets/resolve.ts";
import type { KeyValueStore } from "./save.ts";

export type { KeptRun, Keeps };
export { keptDrawer, keptIn, keptRunOf };

/** This game's name in the browser's storage (keys.ts STORAGE_PREFIX). */
const NS = namespaceOf("noir");

/** The run on the page once it has ended, as he may keep it: `tale`, its story as it was told on the way. */
export type EndedRun = { readonly run: KeptRun; readonly lines: readonly RunLogLine[]; readonly tale: Tale | null };

type Noir = { readonly state: GameState; readonly obs: Observation; readonly action: unknown; readonly event: { readonly e: string }; readonly view: View; readonly profile: Profile; readonly model: null; readonly local: null; readonly msg: never; readonly place: never };

/** A card as a story keeps it: with all this game's own page draws of it. */
export type NoirFace = CardFace & { readonly own: Observation["run"]["deck"][number] };

/** What a day at home, or at the act's shop, is called on its stop. */
const DAY_OFF = { rest: "Rest", study: "Study", fence: "Shop" } as const;

const middleOf = (b: BuildingId): Pick<StopSaid, "at" | "spot"> => ({ at: noirCity.buildings[b].district, spot: centroid(noirCity.buildings[b].poly) });

/** Whom somebody is drawn as (assets/resolve.ts `castFigure`). */
export const figureOf = (enemy: string, cast: string | null): string => castFigure(enemy, cast, []) ?? enemy;

function caseSaid(game: Game, id: CaseId): StopSaid {
  const w = whereOf(id), def = game.content.cases[id];
  return { kind: def?.tier ?? "normal", ...(def === undefined ? {} : { name: def.name }), ...(w === null ? {} : { at: w.district, spot: w.spot }) };
}

/** What a day of a run is: the lead he follows on it, or his day off; or, as he comes to it, the case it has of its own. */
function stopOf(game: Game, obs: Observation, key: ActionKey | null): StopSaid | null {
  const { run, screen } = obs, day = run.day;
  if (key === null) return screen.view === "encounter" ? { day, ...caseSaid(game, screen.case.id) } : null;
  const action = screen.view === "board" ? obs.legal.find((l) => (l.key as string) === key)?.action : undefined;
  if (action === undefined || screen.view !== "board") return null;
  const others = (but: LeadId | null): readonly string[] => screen.leads.filter((l) => l.lead !== but).map((l) => l.title);
  if (action.t === "offDuty") return { day, kind: action.what, name: DAY_OFF[action.what], ...middleOf(dayOffBuilding(run.act as ActNo, action.what)), of: others(null) };
  if (action.t !== "follow") return null;
  const target = game.content.leads[action.lead]?.target, lead = screen.leads.find((l) => l.lead === action.lead);
  const id = target === undefined ? undefined : target.kind === "case" ? target.case : target.routes[action.route ?? 0]?.case;
  return id === undefined ? null : { ...caseSaid(game, id), day, ...(lead === undefined ? {} : { name: lead.title }), of: others(action.lead) };
}

/** This game as the shell's teller steps it. `game`: the page's; a run plays its own variant of it. */
function told(game: Game): Told<Noir> {
  const of = (s: GameState): Game => gameForRun(game, s.run);
  // A step's own events, by what it leads to: its marks are read from them.
  const ended = (log: readonly unknown[]): "won" | "lost" | null => {
    for (const x of log as readonly { readonly e?: string; readonly result?: "won" | "lost"; readonly children?: readonly unknown[] }[]) {
      const r = x.children !== undefined ? ended(x.children) : x.e === "runEnded" ? (x.result ?? null) : null;
      if (r !== null) return r;
    }
    return null;
  };
  return {
    id: game.content.name,
    engine: {
      schema: SCHEMA,
      contentHash: (tuning) => {
        try {
          return contentHash(gameForRun(game, tuning === null ? {} : { tuning }).content);
        } catch {
          return null;
        }
      },
      newRun: () => {
        throw new Error("a run here begins from its record's own start");
      },
      observe: (s) => observe(of(s), s),
      legal: (o) => o.legal as never,
      step: (s, key) => {
        const g = of(s), legal = legalAction(g, s, key);
        const r = legal === null ? null : step(g, s, legal.action);
        return r === null || !r.ok ? { ok: false, reason: "" } : { ok: true, state: r.state, action: legal!.action, log: r.events as never };
      },
      // What cost nothing gave nothing up: the page says it of no choice.
      name: (o, key) => spokenName(o, key).replace(/, for free$/, ""),
      marks: (log, before) => coreMarks(game, log as never, before),
      opening: (first) => coreOpening(first),
      ended,
      profiles: { parse: (raw) => raw as Profile },
    },
    begins: (head) => newRun(game, setupOf(head.setup)),
    // What he told whoever called at the office.
    kept: { stop: (obs, key) => stopOf(game, obs, key), answers: ({ screen }, key) => screen.view === "board" && screen.caller?.ways.some((w) => (w.key as string | null) === (key as string)) === true },
    sort: {
      // Everybody by the figure he is drawn as and the name he was met by.
      observation: (o) => (o.screen.view !== "encounter" ? o : { ...o, screen: { ...o.screen, enemies: o.screen.enemies.map((e) => ({ ...e, enemy: figureOf(e.enemy, e.cast), name: e.cast ?? e.name })) } }),
      face: (c): NoirFace => ({ ...plainFace(c), own: c as unknown as NoirFace["own"] }),
    },
  };
}

const tells = new WeakMap<Game, Told<Noir>>();
const tellsOf = (game: Game): Told<Noir> => {
  const has = tells.get(game) ?? told(game);
  tells.set(game, has);
  return has;
};
const noModel = (): null => null;

/** The run's story while it is played (the shell's kept/tale.ts): on its first page, with each step, and for a run that an older build began and told nothing of, from here on, with the cases its record has closed. */
export const taleBegins = (game: Game, first: Observation): Tale => taleOf(tellsOf(game), first, noModel);
export function taleGoesOn(game: Game, tale: Tale, key: string, before: Observation, after: Observation, events: readonly unknown[]): Tale {
  const by = tellsOf(game), log = events as never;
  return toldOn(by, tale, key as ActionKey, before, after, by.engine.marks!(log, before, after), log, noModel);
}
export const talePickedUp = (game: Game, at: Observation, rec: RecorderState | null): Tale =>
  taleFrom(tellsOf(game), at, noModel, {
    before: (rec?.tally.lines ?? []).map((c): StopNow => ({ act: c.act, day: c.day, at: null, kind: null, name: null, said: { day: c.day, ...caseSaid(game, c.case as CaseId) }, parts: [{ t: "fight", id: c.case, name: c.name, foes: [], cost: c.hpLost, took: c.turns, result: c.how === "lost" ? "lost" : c.how === "open" ? null : "won", turns: [] }] })),
  });

/** What the shell's parts that keep and tell a run are given of this page. */
export const keepsOf = (game: Game, storage: KeyValueStore | null): Keeps => {
  const shelf = new Shelf(NS, storage), now = { model: null };
  return { shelf, game: tellsOf(game) as unknown as Keeps["game"], getSnapshot: () => now };
};

/** Whether the run's story may lie in its save: only while another game's save would find room beside it. */
export const storyFits = (storage: KeyValueStore): boolean => roomFor(storage, storageKey(NS, KEY.room));
