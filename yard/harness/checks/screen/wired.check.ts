// The wiring was done (DESIGN 2.2's G4 and F1: a wiring seat names the finals and adds the frames before any looker;
// B5.14-skin, "Every new monster needs a new skin"). On a game the shell draws, over the acts the stage holds built
// (graph.ts `heldActs`: the screens-on-content stage and the join the first act, the finishing stages every act):
//
// - every encounter of those acts has at least one recorded frame tagged for it (`case:<id>`, the shell's page.ts
//   `encounterTag`), read from the frame facts of the build the frames were drawn on, so a record of another build is
//   not trusted;
// - every final the art run keeps (`<art run>/final/<style>/`, the pictures the art stages accepted) for those acts is
//   named in the client's art table and is the file drawn: the call its name gives (packages/shell/src/art/names.ts
//   `callOf`) returns a URL that loads that final's own file, not the stand-in drawn in code, another picture, or one
//   plate drawn for several finals.
//
// The HC check (2026-12-08) found the client template, with no final named and no frame of an encounter, passing every
// screen check but the readers' and the resize sweep. Its plants are those two: a client with no finals named, and an
// encounter with no frame.

import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { Check, Ctx, Fault, Game, Verdict } from "../types.ts";
import { heldActs } from "../../graph.ts";
import type { FrameFactsV2 } from "./facts.ts";
import { MAX_FAULTS, clientOfGame, noFacts, openFacts } from "./facts.ts";

const ROW = "B5.14-skin";

/** What the art table is asked: the shell's ArtTable, as far as the wiring reads it. */
export type ArtAsked = { picture(key: string): string | null; figure(art: string, pose: string): string | null; readonly hero?: string };

/** What the check reads of a game, gathered once; a plant gives its own. */
export type Wiring = {
  /** Every recorded frame, by id and tags, and where they were read. */
  readonly frames: readonly { readonly id: string; readonly tags: readonly string[] }[];
  readonly framesFrom: string;
  /**
   * The finals the art run keeps, by name (the file name without its extension), and where; or why there are none to
   * read: `none` when the game names no art run (nothing to wire), `unread` when it names one that is not on disk.
   */
  readonly finals: { readonly names: readonly string[]; readonly from: string } | { readonly none: string } | { readonly unread: string };
  /** The act of a final the content does not place (a place, a panel), by name, from the game's art tables. */
  readonly actOf?: Readonly<Record<string, number>>;
  /** The client's art table; null when no final is to be read. */
  readonly art: ArtAsked | null;
};

/** A context that carries the wiring a plant made, in place of the game's own. */
export type WiredCtx = Ctx & { readonly wiring?: Wiring };

const IMAGE = /\.(png|webp|jpe?g)$/i;

/** The act a final belongs to: its enemy's first act, its case's act, the art tables' act; null when nothing places it (held at every stage). */
export function finalAct(name: string, game: Game, actOf: Readonly<Record<string, number>> = {}): number | null {
  const parts = name.split(".");
  const c = game.content;
  if (parts[0] === "char" && parts.length === 3) {
    const e = (c.enemies as Readonly<Record<string, { readonly acts: readonly number[] }>>)[parts[1]!];
    if (e !== undefined && e.acts.length > 0) return Math.min(...e.acts);
  }
  if (parts[0] === "bg" && parts[1] === "case" && parts.length === 3) {
    const k = (c.cases as Readonly<Record<string, { readonly act: number }>>)[parts[2]!];
    if (k !== undefined) return k.act;
  }
  // A place's pictures (`bg.<place>.<name>`) take the place's act.
  return actOf[name] ?? actOf[parts.slice(0, 2).join(".")] ?? null;
}

/** The wiring's faults over the acts held, and what was examined. Pure: the check and its tests call it on any wiring. */
export async function wiringFaults(game: Game, held: number, w: Wiring): Promise<{ readonly faults: Fault[]; readonly examined: number; readonly said: string[] }> {
  const { callOf, callText, fileOfUrl, loadsFinal } = await import("../../../packages/shell/src/art/names.ts");
  const { encounterTag } = await import("../../../packages/shell/src/page.ts");
  const faults: Fault[] = [];
  const fault = (code: string, path: string, message: string, fix: string): void => void faults.push({ code, path, message, row: ROW, fix });
  const cases = Object.values(game.content.cases as Readonly<Record<string, { readonly id: string; readonly act: number }>>)
    .filter((c) => c.act <= held)
    .sort((a, b) => a.act - b.act || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const framed = cases.filter((c) => w.frames.some((f) => f.tags.includes(encounterTag(c.id))));
  for (const c of cases)
    if (!framed.includes(c)) fault("screen.wired-frame", c.id, `the encounter ${c.id} (act ${c.act}) has no recorded frame tagged ${encounterTag(c.id)}`, `script a frame of it in the client's facts.tsx, tagged ${encounterTag(c.id)}, then pnpm gfx --game <game>`);
  const said = [`${framed.length} of ${cases.length} encounters of acts 1 to ${held} have a frame (${w.framesFrom})`];
  if ("none" in w.finals) return { faults, examined: cases.length, said: [...said, `finals: ${w.finals.none}`] };
  if ("unread" in w.finals) return { faults, examined: cases.length, said: [...said, `finals not read: ${w.finals.unread}`] };
  const held_ = w.finals.names.filter((n) => (finalAct(n, game, w.actOf) ?? 1) <= held);
  // A final whose name gives no call (one part, an empty part: `logo`) is one the page can never ask for (the HD
  // check, 2026-12-09: it was skipped, so a kept picture no page draws passed).
  for (const n of held_.filter((x) => callOf(x, null) === null).sort())
    fault("screen.wired-final", n, `${n} is a final whose name gives no call: the page asks for a picture by <kind>.<id> (\`card.<id>\`, \`char.<id>.<pose>\`, \`bg.<place>.<name>\`), so nothing draws it`, "rename it as the art catalog names it, or move it out of the kept finals");
  const names = held_.filter((n) => callOf(n, null) !== null).sort();
  const hero = w.art?.hero ?? null;
  let drawn = 0;
  const enemies = game.content.enemies as Readonly<Record<string, unknown>>;
  for (const name of names) {
    const call = callOf(name, hero)!;
    // A figure of no enemy is the hero's (or a person's): the page asks for it as `hero`, never by an enemy's key.
    const id = name.split(".")[1]!;
    if (call.kind === "figure" && call.art !== "hero" && !(id in enemies)) {
      fault("screen.wired-final", name, `${name} is the figure of no enemy of the content, and the art table names ${hero === null ? "no hero" : `${hero} as its hero`}, so the page never asks for it`, "name the hero's id as the art table's `hero`, or rename the final as the catalog names an enemy's");
      continue;
    }
    const url = w.art === null ? null : call.kind === "figure" ? w.art.figure(call.art, call.pose) : w.art.picture(call.key);
    if (url === null) fault("screen.wired-final", name, `${callText(call)} returns nothing, so the page draws the stand-in made in code for this final`, `name ${name} in the client's art table`);
    // A plate drawn for several finals loads another's name for all but one of them, so this catches it too.
    else if (!loadsFinal(url, name)) fault("screen.wired-final", name, `${callText(call)} draws ${fileOfUrl(url) === null ? "a drawing made in code" : `the file ${fileOfUrl(url)}`}, not the final ${name}`, `point ${callText(call)} at the final's own file in the art run`);
    else drawn++;
  }
  said.push(`${drawn} of ${names.length} finals of acts 1 to ${held} drawn from their own files (${w.finals.from}${hero === null ? "" : `; the hero is ${hero}`})`);
  return { faults, examined: cases.length + names.length, said };
}

/** The game's wiring as it stands: the frame facts' tags, the art run's kept finals, the client's art table. */
async function readWiring(ctx: Ctx, framesFrom: string, frames: Wiring["frames"]): Promise<Wiring> {
  const { GAME_ART, artRuns } = await import("../../../tools/art/check/game.ts");
  const art = GAME_ART[ctx.gameId];
  if (art === undefined) return { frames, framesFrom, finals: { none: `${ctx.gameId}'s manifest names no art run, so there is no final to wire` }, art: null };
  const runs = artRuns(ctx.gameId);
  const dir = runs === null ? null : join(runs, "final", art.style);
  if (dir === null || !existsSync(dir)) return { frames, framesFrom, finals: { unread: `${dir ?? art.runs} is not on disk (git lfs pull, or set YARD_ART_RUNS)` }, art: null };
  const names = readdirSync(dir, { withFileTypes: true }).filter((e) => e.isFile() && IMAGE.test(e.name)).map((e) => e.name.replace(IMAGE, ""));
  const { readManifest } = await import("../../../packages/core/node/manifest.ts");
  const { loadShellClient } = await import("../../../packages/shell/node/load.ts");
  const m = readManifest(ctx.gameId);
  const client = (await loadShellClient(m)) as unknown as { readonly art: ArtAsked };
  return { frames, framesFrom, finals: { names, from: `${art.runs}/final/${art.style}` }, actOf: await tableActs(ctx), art: client.art };
}

/** The acts the game's art tables give its places and panels (`yard/games/<id>/art/tables.ts`, its `art`), by final name. */
async function tableActs(ctx: Ctx): Promise<Readonly<Record<string, number>>> {
  const file = join(ctx.root, "games", ctx.gameId, "art", "tables.ts");
  if (!existsSync(file)) return {};
  try {
    const t = (await import(pathToFileURL(file).href)) as { readonly art?: { readonly places?: Readonly<Record<string, { readonly act: number }>>; readonly panels?: Readonly<Record<string, { readonly act: number }>> } };
    const out: Record<string, number> = {};
    const last = (k: string) => k.split("/").at(-1)!;
    for (const [k, p] of Object.entries(t.art?.panels ?? {})) out[`panel.${last(k)}`] = p.act;
    // A place's pictures are named bg.<place>.<name>: each takes the place's act.
    for (const [k, p] of Object.entries(t.art?.places ?? {})) out[`bg.${last(k)}`] = p.act;
    return out;
  } catch {
    return {};
  }
}

const check: Check = {
  id: "screen.wired",
  rows: [ROW],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "an encounter's frames not recorded" },
  stages: ["G4", "J1", "F1", "F6"],
  plants: ["screen.wired-no-finals", "screen.wired-no-frame"],
  reads: ["facts"],
  least: () => 1,
  async run(game, ctx): Promise<Verdict> {
    const given = (ctx as WiredCtx).wiring;
    let wiring: Wiring;
    if (given !== undefined) wiring = given;
    else {
      const c = clientOfGame(ctx.gameId);
      if (!("client" in c)) return noFacts(check.id, ctx, c);
      if (c.client.kind !== "shell") return noFacts(check.id, ctx, { state: "blind", why: `${ctx.gameId}'s client has a build of its own: its frames are recorded by play with their own case tags (loops/frames.ts), and its art by its own catalog` });
      const got = await openFacts(ctx);
      if (!("set" in got)) return noFacts(check.id, ctx, got);
      // A frame stands for an encounter only if its own facts draw a fight: the tag is the wiring seat's word, and a
      // reward page tagged with a case passed for the encounter's frame (the HD check, 2026-12-09).
      const fights = new Set([...got.set.pages()].filter((p) => p.facts.version === 2 && (p.facts as FrameFactsV2).page.kind === "fight").map((p) => p.frame.id));
      wiring = await readWiring(ctx, `frame facts of ${got.set.build}`, got.set.index.frames.filter((f) => fights.has(f.id)));
    }
    const acts = Math.max(1, ...Object.values(game.content.cases as Readonly<Record<string, { readonly act: number }>>).map((c) => c.act), game.content.acts.length);
    const bound = heldActs(ctx.stage ?? null, acts, ctx.plan.built);
    const r = await wiringFaults(game, bound.held, wiring);
    const unread = "unread" in wiring.finals;
    const fixes = unread ? [{ code: "screen.wired-unread", path: "finals", message: `the finals could not be read: ${(wiring.finals as { unread: string }).unread}`, row: ROW, fix: "pull the art run (git lfs pull) or set YARD_ART_RUNS" } satisfies Fault] : [];
    const faults = [...r.faults, ...fixes];
    return {
      check: check.id,
      state: r.faults.length > 0 ? "fail" : unread ? "undecided" : "pass",
      examined: r.examined,
      stamp: ctx.stamp,
      faults: faults.slice(0, MAX_FAULTS),
      evidence: [`held acts 1 to ${bound.held} of ${acts} (${bound.why})`, ...r.said, r.faults.length === 0 ? "no fault" : `${r.faults.length} faults`].join("; "),
    };
  },
};

export default check;
