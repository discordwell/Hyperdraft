// Four Dollars' finals table: what `pnpm art:finals --game four-dollars` finishes and how (tools/art/finals.ts reads
// this module through the game's manifest; ask T6-finals). The rows are the client's catalog and what the art paints
// ahead of it (rows.ts). A character's poses stand on one canvas at its height (HEIGHTS), a bystander at its share
// (people.ts), a bust, Study's tile and a relic on squares, an overlay at its own size, a card, plate or panel whole at
// the catalog's width, and a picture between cases as hub.ts finishes it. Its stage cuts are cuts.ts's, its weather the
// scenes' (scenes.ts), the Debtor's figures its casts (debtors.ts), the map's and office's hotspots its hub
// (hubspots.ts). These tables were finals.ts's own until the tool took a game's table (2026-12-08).

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { noir } from "../../../packages/content-noir/src/index.ts";
import { buildCatalog } from "../../../packages/client/src/shared/assets/catalog.ts";
import type { CharacterEntry, DrawnScale, FinalsRow, FinalsTable, Finish, Height, Manifest } from "../../../tools/art/finals.ts";
import { OVERLAY_MAX_HEIGHT, SQUARE_SIDE } from "../../../tools/art/finals.ts";
import { STAGE_CUTS } from "../../../tools/art/cuts.ts";
import { SIZE } from "../../../tools/art/jobs.ts";
import { ACT_FIGURES } from "./acts.ts";
import { DEBTOR_FIGURES, debtorCasts } from "./debtors.ts";
import { HUB, OFFICE_SIZE } from "./hub.ts";
import type { HubSpots } from "./hubspots.ts";
import { HUB_SPOTS, readDesign } from "./hubspots.ts";
import { STYLES } from "./packets.ts";
import { PEOPLE } from "./people.ts";
import type { ArtKind, ArtRow } from "./rows.ts";
import { artRows } from "./rows.ts";
import { PLATE_SCENES } from "./scenes.ts";
import { ENEMY_NAMES, OWN_SKINS } from "./skins.ts";

/**
 * Each character's idle figure height (its alpha box, props included) as a share of the detective's idle, from the
 * story (02-story.md §2, §10). The maintainer's ruling, 2026-12-03: "An enemy stands as tall as the detective unless
 * the story makes it small (a rat) or big." A box that is not a standing body is said so, and its share keeps the head
 * the size of a standing adult's (checked by eye on the style B poses, notes/art-finals.notes.md).
 */
export const HEIGHTS: Readonly<Record<string, Height>> = {
  augie: { share: 1, why: "§2: tall and badly stooped; the unit every other share is of" },
  // Top-up 2 (the screen's ask 3, 2026-12-04): at 0.4 the rat stood hip-high to the detective; the task after screen look 1: "a big rat is knee-high at most".
  sewer_rat: { share: 0.25, anchor: "body", why: "§10: a fat wet rat, low and wide: knee-high at most (screen look 1); anchored at its body's middle, not under its hind feet, so the plate and the aim's ring stand under the whole rat" },
  pickpocket: { share: 1, why: "§10: a wiry young man, an ordinary adult" },
  mugger: { share: 1, why: "§10: hunched, lead pipe raised high; the box includes the raised pipe, so the hunched head stands lower" },
  goon: { share: 1, why: "§10: upright wide stance, an ordinary adult" },
  nightbird: { share: 1, why: "§10: fox stole, cloche, cigarette held high; an ordinary adult" },
  mack: { share: 1, why: "§10: pinstripes, one shoulder forward; an ordinary adult" },
  jungle_buzzard: { share: 0.75, why: "§10: crouched; the box is a crouch, and at the detective's full height his head came out half again the detective's" },
  yard_bull: { share: 1, why: "§10: long slicker, lantern and club; an ordinary adult" },
  ragpicker: { share: 1, why: "§10: stooped under a bulging sack, hooked pole; the box includes the sack and the hook above his head" },
  butler: { share: 1.05, why: "§10: tall" },
  debtor: { share: 1, why: "§10: another Act 1 sprite, the Mugger's until a lead names him" },
  runner: { share: 1, why: "encounter v2 §4, §6.6: the Ragman's runner, a Pickpocket's build, drawn on the Pickpocket's sprite" },
  big_sal: { share: 1.2, why: "§10: huge" },
  peacoat: { share: 1.5, why: "§10: a laughing sailor half again Augie's height" },
  professor: { share: 1, why: "§10: frail, in a mortarboard; frail is not small" },
  ragman: { share: 1, why: "§10: a coat of fifty coats, wider than tall: wide, not tall; the box includes the hook above his head" },
  chorister: { share: 1, why: "§10: white surplice, hymnal high; an ordinary adult" },
  // Top-up 3 (2026-12-05): the Debtors as people, each at its own size (debtors.ts).
  ...Object.fromEntries(Object.entries(DEBTOR_FIGURES).map(([id, d]) => [id, { share: d.share, why: d.why }])),
  // Acts 2 and 3 (art-acts, 2026-12-05): each enemy at its own size (acts.ts).
  ...Object.fromEntries(Object.entries(ACT_FIGURES).map(([id, f]) => [id, { share: f.share, why: f.why, ...(f.anchor === undefined ? {} : { anchor: f.anchor }) }])),
  // Top-up 4 (2026-12-07): an enemy painted a figure of its own (skins.ts), at its own size, over the share of the sprite it wore.
  ...Object.fromEntries(Object.entries(OWN_SKINS).map(([id, f]) => [id, { share: f.share, why: f.why, ...(f.anchor === undefined ? {} : { anchor: f.anchor }) }])),
};

/**
 * A pose the generator drew at another scale than its character's idle, per style (tools/art/finals.ts DrawnScale).
 * Listed only where the jump is 15% or more, since smaller ones sit within a lunge's foreshortening.
 */
export const DRAWN_SCALE: Readonly<Record<string, Readonly<Record<string, DrawnScale>>>> = {
  B: {
    "char/augie/lens": { ratio: 1.34, raw: "cc11f6302054", why: "the crouch is drawn a third larger than the idle: hat brim 195 px against 145, hat to chin 175 against 130; fit 1.342 on 24 matches" },
    "char/ragpicker/attack": { ratio: 0.79, raw: "bafed40f88ad", why: "the lunge is drawn a fifth smaller: cap and face 90 px against 115, the sack narrower; fit 0.784 on 41 matches" },
    "char/jungle_buzzard/attack": { ratio: 0.78, raw: "e69c083dede9", why: "the lunge is drawn a fifth smaller: hair to beard 150 px against 190, bandaged feet 85 against 105; fit 0.779 on 34 matches" },
    // Top-up (2026-12-03): measured on finals made without this entry.
    "char/augie/force": { ratio: 0.8, raw: "30054efc5607", why: "the shoulder charge is drawn a fifth smaller: hat to chin 78 px against 95, hat brim 77 against 108; fit 0.800 on 18 matches, range 0.79 to 0.82" },
    // Art-acts (2026-12-05): measured on finals made without these entries; checked by eye on the pose rows (sheets/acts-art-B).
    "char/dunne/defeat": { ratio: 1.28, raw: "8eeb9e0cc777", why: "kneeling, he is drawn over a quarter larger than his idle: his head plainly bigger beside the standing poses; fit 1.282 on 42 matches, range 1.25 to 1.30" },
    "char/gus/hit": { ratio: 0.85, raw: "9050e1acec32", why: "the stagger is drawn smaller than the idle: his head and the hod plainly smaller beside the attack; fit 0.846 on 66 matches, range 0.82 to 0.85" },
    // Top-up 4's look redo (2026-12-07): measured on the finals made without this entry; head crops at canvas scale agree.
    "char/yard_bull/contact": { ratio: 0.81, raw: "94ce843ec3a0", why: "the club thrust out is drawn a fifth smaller than the idle: cap 85 px against 107, face 60 against 75; fit 0.814 on 29 matches, range 0.76 to 0.83" },
    // Top-up 5 (2026-12-07): measured on the finals made without this entry; head crops at canvas scale agree (looks/topup5/overlay/bouncer_heads.png).
    "char/bouncer/defeat": { ratio: 1.15, raw: "27b0e94e5f7c", why: "kneeling, he is drawn larger than his idle: bald head 145 px wide against 118, the bow tie plainly bigger; fit 1.150 on 22 matches, range 1.145 to 1.156" },
  },
};

/** The kinds that can have images of their own (an act's plate when the style painted one); scene rows have none. */
const MADE: ReadonlySet<ArtKind> = new Set(["char", "person", "bust", "duty", "relic", "card", "bgCase", "bgDistrict", "bgAct", "panel", "fx", "scene"]);
const BACKGROUND: ReadonlySet<string> = new Set(["bgCase", "bgDistrict", "bgAct"]);
const FLAT_SIZE: Readonly<Partial<Record<string, readonly [number, number]>>> = { card: SIZE.card, bgCase: SIZE.plate, bgDistrict: SIZE.plate, bgAct: SIZE.plate, panel: SIZE.plate };

/** How a row is finished: a picture between cases as hub.ts says, every other by its kind. */
function finish(r: FinalsRow, style: string): Finish | null {
  const hub = HUB[r.key];
  if (hub !== undefined) {
    const f = hub.final;
    const alpha = hub.transparent || f.kind === "whole";
    // A hub picture is matted only when it is a cut-out (`crop`); a `whole` one keeps the alpha hub.py made.
    if (f.kind === "crop") return { matte: true, alpha, as: { kind: "crop", max: f.max } };
    if (f.kind === "whole") return { matte: false, alpha, as: { kind: "whole" } };
    if (f.kind === "flat") return { matte: false, alpha, as: { kind: "flat", size: f.size, shape: false } };
    // A window view fills the window's measured box at the office's finished size (hubspots.ts), else its own size.
    const w = (HUB_SPOTS[style] ?? {})["office/base"]?.window;
    return { matte: false, alpha, as: { kind: "fit", size: w === undefined ? f.size : [Math.round(w[2] * OFFICE_SIZE[0]), Math.round(w[3] * OFFICE_SIZE[1])] } };
  }
  if (!MADE.has(r.kind as ArtKind)) return null;
  switch (r.kind) {
    case "char":
      return { matte: true, alpha: true, as: { kind: "figure" } };
    case "person":
      return { matte: true, alpha: true, as: { kind: "person" } };
    case "bust":
    case "duty":
    case "relic":
      return { matte: true, alpha: true, as: { kind: "square", side: SQUARE_SIDE[r.kind] } };
    case "fx":
    case "scene":
      return { matte: true, alpha: true, as: { kind: "crop", max: OVERLAY_MAX_HEIGHT } };
    default:
      return { matte: false, alpha: false, as: { kind: "flat", size: FLAT_SIZE[r.kind]!, shape: true } };
  }
}

/**
 * The manifest's `hub`: each measured hub picture's hotspots (hubspots.ts), only while its raw image is the one they
 * were measured on, with what the screens draw with it: the map's lights per act and the design's station slots, the
 * office's window views, door-glass visitors and arrival props.
 */
export function hubManifest(from: string, spots: HubSpots, warnings: string[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const design = readDesign();
  const keys = Object.keys(HUB);
  const under = (prefix: string): Record<string, string> => Object.fromEntries(keys.filter((k) => k.startsWith(prefix)).map((k) => [k.slice(prefix.length), k]));
  const current = (key: string, raw: string): boolean => {
    const file = join(from, `${key.replace(/\//g, ".")}.png`);
    if (!existsSync(file)) return false;
    const sha = createHash("sha256").update(readFileSync(file)).digest("hex");
    if (sha.startsWith(raw)) return true;
    warnings.push(`${key}: its hotspots were measured on raw ${raw}, not this ${sha.slice(0, 12)}; left out of the manifest, measure them again`);
    return false;
  };
  const map = spots["map/harrow"];
  if (map !== undefined && current("map/harrow", map.raw)) {
    const { raw: _raw, ...rest } = map;
    out["map/harrow"] = { ...rest, safe: design["map/harrow"].safe, lights: under("map/lights."), stations: design["district/stations"] };
  }
  const office = spots["office/base"];
  if (office !== undefined && current("office/base", office.raw)) {
    const { raw: _raw, ...rest } = office;
    out["office/base"] = { ...rest, windows: under("office/window."), glass: under("office/glass/"), arrivals: under("office/prop/") };
  }
  for (const shop of ["shop/pawnshop", "shop/gilded_bell"] as const) {
    const s = spots[shop];
    if (s !== undefined && current(shop, s.raw)) {
      const { raw: _raw, ...rest } = s;
      out[shop] = rest;
    }
  }
  return out;
}

/** The manifest's `casts`: the Debtor's figures that have an idle final; none while none is painted. */
function casts(characters: Readonly<Record<string, CharacterEntry>>): Manifest["casts"] {
  const debtor = debtorCasts(Object.keys(characters).filter((id) => DEBTOR_FIGURES[id] !== undefined && characters[id]!.poses.includes("idle")));
  return Object.keys(debtor).length === 0 ? {} : { debtor };
}

/** Whether an art row is played in Act 1: its character's, case's or act's act, a bystander's cases, or every bust, card, relic and district. */
function inAct1(row: FinalsRow): boolean {
  const r = row as ArtRow;
  if (HUB[r.key] !== undefined) return r.act === 1;
  if (r.kind === "char") return r.contentId === "augie" || DEBTOR_FIGURES[r.contentId] !== undefined || (noir.content.enemies[r.contentId as keyof typeof noir.content.enemies]?.acts.includes(1) ?? false);
  if (r.kind === "person") return PEOPLE[r.contentId]?.cases.some((c) => noir.content.cases[c as keyof typeof noir.content.cases]?.act === 1) ?? false;
  if (r.kind === "bgCase" || r.kind === "bgAct") return r.act === 1;
  if (r.kind === "fx" || r.kind === "scene") return false;
  return r.kind !== "panel" || r.contentId === "room9";
}

export const finals: FinalsTable = {
  styles: STYLES,
  rows: (own) => artRows(buildCatalog(noir.content), own),
  finish,
  listed: (r) => MADE.has(r.kind as ArtKind),
  background: (r) => BACKGROUND.has(r.kind),
  height: (id) => HEIGHTS[id],
  person: (id) => PEOPLE[id],
  scenes: PLATE_SCENES,
  drawnScale: (style) => DRAWN_SCALE[style] ?? {},
  cuts: (style) => STAGE_CUTS[style] ?? {},
  aliases: ENEMY_NAMES,
  casts,
  hub: (from, style, warnings) => hubManifest(from, HUB_SPOTS[style] ?? {}, warnings),
  act1: inAct1,
};
