// What the player can meet next, as pictures to fetch ahead (ahead.ts), nearest first: from the title the first scene, then
// the starter's cards and the opening pictures, then the city; in a fight its later places and people and the way home; on
// the board every lead, and the fight behind each.

import type { ActNo, CaseDef, CaseId, Content, Game, Seed } from "@yard/core";
import { coldOpenFor } from "@yard/core";
import { leadBringers, leadCorners, leadPictures, noirCity, noirStory } from "@yard/content-noir";
import type { ClientProfile } from "../session/profile.ts";
import { fileAt } from "./carried.ts";
import { artIdOf } from "./catalog.ts";
import { faceFigure } from "./heads.ts";
import { catalogRow, isReal, plateKeyOf, resolveAsset } from "./resolve.ts";
import { MADE } from "../../stage/made.ts";

/** What of the page's state decides what comes next (shared/app/store.ts `Snapshot`). */
export type Here = {
  readonly screen: string;
  readonly profile: ClientProfile;
  readonly prologue: unknown;
  readonly act: ActNo;
  readonly encounter: { readonly case: { readonly id: string } } | null;
  readonly deck: readonly string[];
  readonly leads: readonly string[];
};

/** Catalog keys: `near` is the next scene itself, `far` what comes after it. */
export type Next = { readonly near: readonly string[]; readonly far: readonly string[] };

/** The painting a person's face is shown from: their bust, else the figure it is cut from. */
function face(who: string): string[] {
  const bust = `bust/${who}`;
  if (catalogRow(bust) !== null && isReal(bust)) return [bust];
  const from = faceFigure(who);
  return from === null ? [] : [from.key];
}

/** Someone who stands and waits is drawn from one painting and its relief (stage/cinema.ts), and his body where he has one, or in code from neither. */
function stands(kind: "char" | "person", id: string): string[] {
  const key = kind === "person" ? `person/${id}` : `char/${id}/idle`;
  if (catalogRow(key) === null || !isReal(key)) return [];
  const file = kind === "person" ? `person.${id}` : `char.${artIdOf(id)}.idle`;
  return [key, `relief/${file}`, ...(MADE.includes(file) ? [`bodies/${file}.bin`, `bodies/${file}.webp`] : [])];
}

/** A fighter with a body of his own (stage/body.ts): the one he stands in, then the ones he strikes and is hurt in. */
function bodies(id: string, idle: boolean): string[] {
  const of = artIdOf(id);
  return MADE.filter((f) => f.startsWith(`char.${of}.`) && f.endsWith(".idle") === idle).flatMap((f) => [`bodies/${f}.bin`, `bodies/${f}.webp`, `relief/${f}`]);
}

/** A case's scene as it opens: its place, who stands in it, and their faces; then what its later beats and waves bring. */
export function sceneKeys(content: Content, id: string): { readonly opens: readonly string[]; readonly later: readonly string[] } {
  const c: CaseDef | undefined = content.cases[id as CaseId];
  if (c === undefined) return { opens: [], later: [] };
  const people = (l: CaseDef["people"]) => l.flatMap((p) => [...stands("person", p.figure?.replace(/^person\./, "") ?? p.who), ...face(p.who)]);
  const foes = (l: CaseDef["enemies"]) => l.flatMap((e) => face(e.enemy));
  const waits = c.waves.filter((w) => w.waits !== undefined || w.via !== undefined).flatMap((w) => w.enemies.flatMap((e) => stands("char", e.enemy)));
  return {
    opens: [c.place.plate, ...people(c.people), ...bodies("augie", true), ...c.enemies.flatMap((e) => bodies(e.enemy, true)), ...foes(c.enemies), ...waits],
    later: [...bodies("augie", false), ...c.enemies.flatMap((e) => bodies(e.enemy, false)), ...c.beats.flatMap((b) => [...(b.place === undefined ? [] : [b.place.plate]), ...people(b.people ?? []), ...(b.panel === undefined ? [] : [b.panel.replace(".", "/")])]), ...c.waves.flatMap((w) => [...w.enemies.flatMap((e) => bodies(e.enemy, true)), ...foes(w.enemies)])],
  };
}

const cards = (ids: readonly string[]): string[] => [...new Set(ids)].map((c) => `card/${c}`);

/** Home between cases: the office and its window, then the map and its lights. */
const home = (act: ActNo): string[] => [noirCity.office.picture, noirCity.acts[act].office.window, noirCity.map, noirCity.acts[act].lights];

/** A lead as the board shows it, and the cases it leads to. */
function leadKeys(content: Content, id: string): { readonly card: readonly string[]; readonly cases: readonly string[] } {
  const def = content.leads[id as keyof Content["leads"]];
  if (def === undefined) return { card: [], cases: [] };
  const cases: readonly string[] = def.target.kind === "case" ? [def.target.case] : def.target.routes.map((r) => r.case);
  const by = leadBringers[def.id];
  return { card: [leadPictures[def.id], leadCorners[def.id], by !== undefined && by.startsWith("bust/") ? by : undefined, ...cases.map((c) => content.cases[c as CaseId]?.place.plate)].filter((k) => k !== undefined), cases };
}

/** What comes next from here. */
export function nextFrom(game: Game, here: Here): Next {
  const content = game.content;
  if (here.screen === "title" || here.screen === "newRun" || here.screen === "over" || here.screen === "room9") {
    const first = sceneKeys(content, coldOpenFor(game, { seed: 0 as Seed, profile: here.profile }));
    return {
      near: [...first.opens, "bust/augie", ...cards([...content.starterDeck, content.hardJunk])],
      far: [...noirStory.intro.flatMap((p) => [p.panel, ...(p.by?.startsWith("bust/") === true ? [p.by] : [])]), ...first.later, ...home(1)],
    };
  }
  if (here.encounter !== null) {
    const scene = sceneKeys(content, here.encounter.case.id);
    const intro = here.prologue === null ? [] : noirStory.intro.flatMap((p) => [p.panel, ...(p.by?.startsWith("bust/") === true ? [p.by] : [])]);
    return { near: [...cards(here.deck), ...intro], far: [...scene.later, ...home(here.act)] };
  }
  const leads = here.leads.map((l) => leadKeys(content, l));
  const scenes = leads.flatMap((l) => l.cases.map((c) => sceneKeys(content, c)));
  const shop = here.act === 1 ? ["shop/pawnshop", "bust/sorkin"] : ["shop/gilded_bell", "bust/rosa"];
  return {
    near: [...home(here.act), ...leads.flatMap((l) => l.card)],
    far: [...scenes.flatMap((s) => s.opens), ...shop, "duty/study", ...scenes.flatMap((s) => s.later), ...cards(here.deck)],
  };
}

/** The painted files of some keys, each once, in order; a key drawn in code or not in the catalog has none. */
export function filesOf(keys: readonly string[], act: number): string[] {
  const out = new Set<string>();
  for (const k of keys) {
    if (k.startsWith("relief/") || k.startsWith("bodies/")) {
      out.add(fileAt(k.startsWith("relief/") ? `${k}.webp` : k));
      continue;
    }
    // A place a case names without a row of its own is its act's (resolve.ts `plateKeyOf`).
    const key = catalogRow(k) !== null ? k : k.startsWith("bg/case/") ? plateKeyOf(k.slice("bg/case/".length), act) : null;
    if (key === null || catalogRow(key) === null) continue;
    const r = resolveAsset(key, act);
    if (r !== null && r.status !== "drawn" && r.url !== null) out.add(r.url);
  }
  return [...out];
}
