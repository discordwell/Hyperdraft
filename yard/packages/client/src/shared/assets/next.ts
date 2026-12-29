// What the player can meet next, as pictures to fetch ahead (ahead.ts), nearest first: from the title the first scene, then
// the starter's cards and the opening pictures, then the city; in a fight its later places and people, what its close
// shows and the way home, and once it is won the cards it offers; on the board every lead, the fight behind each, and the
// night.

import type { ActNo, CaseDef, CaseId, Content, EncounterView, Game, Seed } from "@yard/core";
import { bossesOf, casesOfBoss, enemiesOfCase, everyBeat, newRun, observe } from "@yard/core";
import { CAST_AS, DRESSED_IN, SPEAKS_FROM, WAITING_FIGURES } from "../../assets/cast.ts";
import { INTRO_VERSION, LESSON_CASE, leadBringers, leadCorners, leadPictures, lessonsOf, noirCity, noirStory } from "@yard/content-noir";
import type { ClientProfile } from "../session/profile.ts";
import { carries, fileAt } from "./carried.ts";
import { artIdOf, firstOf, peopleOf } from "./catalog.ts";
import { awakeIn, figureIn } from "./figure-in.ts";
import { faceFigure } from "./heads.ts";
import { castFigure, catalogRow, isReal, paintedFile, plateKeyOf, resolveAsset } from "./resolve.ts";
import { ON_THE_FLOOR, enemyShare } from "../layout/figures.ts";
import { pageStory } from "../told.ts";
import { faceCopyOf, smallCopyOf } from "./small-copy.ts";
import { MADE } from "../../stage/made.ts";

/** Pictures a run's end stands on: lost, or won. */
export type After = { readonly lost: readonly string[]; readonly won: readonly string[] };

/** What of the page's state decides what comes next (shared/app/store.ts `Snapshot`). */
export type Here = {
  readonly screen: string;
  readonly profile: ClientProfile;
  /** The tutorial is on, or it is lit on the title of somebody who has never played: its scene may come before a run's first. */
  readonly lesson: boolean;
  /** The run's opening, while it is told; `replay`: from Settings, its panels whether he has seen them or not. */
  readonly prologue: { readonly replay?: true } | null;
  readonly act: ActNo;
  /** What the page after this run stands on, whichever way it ends (run/end/after.ts); absent with no run. */
  readonly after?: After;
  /** The fight on the screen, or null on any other page. */
  readonly encounter: EncounterView | null;
  readonly deck: readonly string[];
  /** The pictures of what a won fight offers, known while its last blow still plays: `card/<id>` and `relic/<id>`. */
  readonly offered: readonly string[];
  /** The pictures still to come between two acts, in their order; none anywhere else. */
  readonly seam: readonly string[];
  /** Whether he is looking at a day off: its night comes next. */
  readonly dayOff: boolean;
  readonly leads: readonly string[];
  /** The lead whose card is turned up over the map, or null. */
  readonly reading: string | null;
  /** The painting whoever calls tomorrow is met in; absent when nobody does (core run/callers.ts `callerTomorrow`). */
  readonly tomorrow?: string;
  /** The pictures of what the shop has out next: `card/<id>` and `relic/<id>`. */
  readonly stock?: readonly string[];
};

/**
 * Catalog keys: `story` is what the run's opening is told with, while it is; `now` who stands in the scene on screen, `near`
 * the next scene itself, `soon` the scenes a press away (ahead of the sounds still to come), `far` what comes after.
 */
export type Next = { readonly story?: readonly string[]; readonly now: readonly string[]; readonly near: readonly string[]; readonly soon: readonly string[]; readonly far: readonly string[] };

/** Before a figure's key: the face alone, cut from its painting (small-copy.ts). */
const FACE = "face/";

/** What a person's face is shown from: their bust's small copy, else the face cut from their figure. */
export function face(who: string): string[] {
  const bust = `bust/${who}`;
  if (catalogRow(bust) !== null && isReal(bust)) return [`small/${bust}`];
  const from = faceFigure(who);
  return from === null ? [] : [`${FACE}${from.key}`];
}

/** The files of one body (stage/body.ts). */
export const body = (file: string): string[] => [`bodies/${file}.bin`, `bodies/${file}.webp`, `relief/${file}`];

/** Someone who stands and waits is a body where he has one; else he is drawn from one painting and its relief (stage/cinema.ts), or in code from neither. */
function stands(kind: "char" | "person", id: string): string[] {
  const key = kind === "person" ? `person/${id}` : `char/${id}/idle`;
  if (catalogRow(key) === null || !isReal(key)) return [];
  const file = kind === "person" ? (paintedFile(key) ?? `person.${id}`) : `char.${artIdOf(id)}.idle`;
  return MADE.has(file) ? body(file) : [key, `relief/${file}`];
}

/** The detective as a case draws him. */
const augieIn = (content: Content, c: CaseDef, idle: boolean): string[] => {
  const stoops = [...enemiesOfCase(content, c)].some((id) => enemyShare(content, id) < ON_THE_FLOOR);
  return bodies(artIdOf(DRESSED_IN[c.id] ?? "augie"), idle).filter((k) => stoops || !/char\.augie\.low\b/.test(k));
};

/** Somebody's bodies by the picture he is drawn in (stage/body.ts): the one he stands in, or the ones he strikes and is hurt in. */
const bodies = (who: string, idle: boolean): string[] => [...MADE].filter((f) => f.startsWith(`char.${who}.`) && f.endsWith(".idle") === idle).flatMap(body);

type Foes = readonly { readonly enemy: string }[];
/** Whom each of `foes` stands as, in the order they come: the next in one picture is the next of its people, and any other his own kind. */
const each = (foes: Foes): string[] =>
  foes.map((e, i) => {
    const people = peopleOf(e.enemy);
    const nth = foes.slice(0, i).filter((x) => artIdOf(x.enemy) === artIdOf(e.enemy)).length % people.length;
    return people[nth] === artIdOf(e.enemy) ? e.enemy : people[nth]!;
  });
/** Every picture `foes` may be drawn in. */
const any = (foes: Foes): string[] => [...new Set(foes.flatMap((e) => peopleOf(e.enemy)))];

/**
 * Who stands in a scene as it is drawn (`who`): the bystanders, Augie and the foes in their own bodies, whoever waits to
 * come in, and the faces. `light`: the reliefs a body or a painting is lit by, which come once everybody stands.
 */
function whoStands(enc: EncounterView): { readonly who: readonly string[]; readonly light: readonly string[] } {
  const { people, waiting } = enc.stage;
  const foes = each([...enc.enemies, ...waiting]);
  const stand = [
    ...people.flatMap((p) => stands("person", figureIn(enc.case.id, p))),
    ...waiting.flatMap((w, i) => (w.cast !== null && WAITING_FIGURES[w.cast] !== undefined ? stands("person", WAITING_FIGURES[w.cast]!.figure) : stands("char", foes[enc.enemies.length + i]!))),
    ...bodies(artIdOf(DRESSED_IN[enc.case.id] ?? "augie"), true),
    ...foes.slice(0, enc.enemies.length).flatMap((id) => bodies(artIdOf(id), true)),
  ];
  const isLight = (k: string) => k.startsWith("relief/");
  return {
    who: [...stand.filter((k) => !isLight(k)), ...people.flatMap((p) => face(p.who)), ...enc.enemies.flatMap((e) => face(e.enemy))],
    light: stand.filter(isLight),
  };
}

/** A case's scene from the content alone, before it is dealt: its place and who stands in it; then what its later beats and waves bring. */
export function sceneKeys(content: Content, id: string): { readonly opens: readonly string[]; readonly later: readonly string[] } {
  const c: CaseDef | undefined = content.cases[id as CaseId];
  if (c === undefined) return { opens: [], later: [] };
  const people = (l: CaseDef["people"]) => l.flatMap((p) => [...stands("person", figureIn(id, p)), ...face(p.who)]);
  const foes = (l: CaseDef["enemies"]) => l.flatMap((e) => face(e.enemy));
  const first = [c.enemies, ...c.waves.filter((w) => w.waits !== undefined).map((w) => w.enemies)].flat();
  const waits = each(first).slice(c.enemies.length).flatMap((id) => stands("char", id));
  const come = c.waves.flatMap((w) => w.enemies);
  // Whoever is called to speak stands there for his line (cast.ts `SPEAKS_FROM`).
  const called = SPEAKS_FROM[id] === undefined ? [] : everyBeat(c).flatMap((b) => b.steps).flatMap((s) => (s.line?.who.by === "person" ? [{ who: s.line.who.person, at: SPEAKS_FROM[id]! }] : []));
  return {
    opens: [c.place.plate, ...people(c.people), ...augieIn(content, c, true), ...each(c.enemies).flatMap((id) => bodies(artIdOf(id), true)), ...foes(c.enemies), ...waits],
    later: [...augieIn(content, c, false), ...c.people.filter((p) => figureIn(id, p) !== awakeIn(id, p)).flatMap((p) => stands("person", awakeIn(id, p))), ...each(c.enemies).flatMap((id) => bodies(artIdOf(id), false)), ...c.beats.flatMap((b) => [...(b.place === undefined ? [] : [b.place.plate]), ...people(b.people ?? []), ...people(called), ...(b.panel === undefined ? [] : [b.panel.replace(".", "/")])]), ...any(come).flatMap((who) => bodies(who, true)), ...foes(come)],
  };
}

const cards = (ids: readonly string[]): string[] => [...new Set(ids)].map((c) => `card/${c}`);
/** The same at the size the hand draws them (small-copy.ts). */
export const inHand = (ids: readonly string[]): string[] => cards(ids).map((k) => `small/${k}`);

/** A card by its small copy, which stands under its painting until that has come (small-copy.ts); anything else as it is. */
export const smallCard = (key: string): string => (key.startsWith("card/") ? `small/${key}` : key);

/** What the office and the map stand on before their paintings, a megabyte each, are here: the small copies (small-copy.ts). */
export const homeAt = (act: ActNo): { readonly office: readonly string[]; readonly map: readonly string[] } => ({
  office: [noirCity.office.picture, noirCity.acts[act].office.window, "office/prop/blotter", WAY_OUT].map((k) => `small/${k}`),
  map: [noirCity.map, noirCity.acts[act].lights].map((k) => `small/${k}`),
});
/** Home between cases: the office and its window, then the map and its lights. */
const home = (act: ActNo): string[] => [...homeAt(act).office, ...homeAt(act).map, noirCity.office.picture, noirCity.acts[act].office.window, noirCity.map, noirCity.acts[act].lights];
/** Where whoever he asks on the telephone sits, and herself (run/hub/Exchange.tsx). */
const exchange = ({ informant }: Content): readonly string[] => (informant === undefined ? [] : [informant.at, informant.by]);
/** The shop's room and whoever keeps it. */
export const shopAt = (act: ActNo): readonly [string, string] => (act === 1 ? ["shop/pawnshop", "bust/sorkin"] : ["shop/gilded_bell", "bust/rosa"]);

/** A lead as the board shows it, and the cases it leads to. */
function leadKeys(content: Content, id: string): { readonly card: readonly string[]; readonly cases: readonly string[] } {
  const def = content.leads[id as keyof Content["leads"]];
  if (def === undefined) return { card: [], cases: [] };
  const cases: readonly string[] = def.target.kind === "case" ? [def.target.case] : def.target.routes.map((r) => r.case);
  const by = leadBringers[def.id];
  return { card: [leadPictures[def.id], leadCorners[def.id], by !== undefined && by.startsWith("bust/") ? by : undefined, ...cases.map((c) => content.cases[c as CaseId]?.place.plate)].filter((k) => k !== undefined), cases };
}

/** Whoever may bring a lead in an act. Which of them stand on the board is not known until the last page is left, and each came into his card a second after it. */
const bringers = (content: Content, act: ActNo): string[] => [...new Set(Object.values(content.leads).filter((l) => l.act === act).map((l) => leadBringers[l.id] as string | undefined))].filter((by) => by !== undefined && by.startsWith("bust/")) as string[];

/** What an act's card is painted from (run/ActCard.tsx). */
export const actCardKeys = (act: number): readonly string[] => [`bg/act/${act}`, "char/augie/idle"];

/** The pictures an act ends on, and the next begins with or the run's end stands on (`won`), while its last case is fought; none in any other case. */
function actEnd(content: Content, act: ActNo, caseId: string, won: readonly string[]): string[] {
  const at = content.acts.findIndex((a) => a.act === act);
  const here = content.acts[at];
  if (here === undefined || !bossesOf(here).flatMap(casesOfBoss).some((id) => id === caseId)) return [];
  const next = content.acts[at + 1];
  const panels = (slots: typeof here.closing) => (slots ?? []).flatMap((slot) => slot.map((p) => p.panel.replace(".", "/")));
  return [...panels(here.closing), ...panels(here.ending), ...(next === undefined ? won : [...actCardKeys(next.act), ...panels(next.opening)])];
}

/** The face at the head of a case's receipt (run/Reward.tsx). */
export const receiptHead = (id: string): string | null => {
  const head = noirStory.cases.find((c) => c.case === id)?.head ?? null;
  return head !== null && catalogRow(head) !== null ? head : null;
};

/** The tag on an open file's string: the way out of it (run/Reward.tsx). */
const WAY_OUT = "office/prop/tag";
/** What a case's close can show in front: its pictures, however it is closed. */
function closeKeys(id: string): string[] {
  const p = pageStory.cases.find((c) => c.case === id)?.picture;
  return p === undefined ? [] : [p.cracked, p.passed, ...(p.when ?? []).map((w) => w.then)].filter((k) => k !== undefined);
}

/** The picture each kind of day off is closed on. */
const nights = (act: ActNo): string[] => noirStory.daysOff.filter((d) => d.act === act).flatMap((d) => [d.picture, ...(d.pictureWhen ?? []).map((w) => w.then)]).filter((k) => k !== undefined);

/** The beats of a run's opening that are drawn with pictures (run/hub/Prologue.tsx). */
type Beat = { readonly phase: "black" } | { readonly phase: "act" } | { readonly phase: "panel"; readonly panel: number };
const spoken = (by: string | undefined): string[] => (by === "augie" ? ["bust/augie"] : by?.startsWith("bust/") === true ? [by] : []);
/** What one of them is drawn with: its picture, and the faces of whoever speaks on it. */
export function beatKeys(b: Beat): readonly string[] {
  if (b.phase === "act") return actCardKeys(1);
  if (b.phase === "black") return spoken(noirStory.opening.by);
  const p = noirStory.intro[b.panel];
  return p === undefined ? [] : [p.panel, ...(p.line === undefined ? [] : spoken(p.by ?? "augie")), ...spoken(p.then?.by)];
}
/** All of a run's opening in its order (shared/app/store.ts `advancePrologue`); its panels only for whoever is `shown` them. */
const opening = (shown = true): string[] => [...(shown ? noirStory.intro.map((_, panel) => ({ phase: "panel", panel }) as const) : []), { phase: "black" } as const, { phase: "act" } as const].flatMap(beatKeys);
/** Whether this one is shown the panels: until he has seen them once. */
const shownPanels = (here: Pick<Here, "prologue" | "profile">): boolean => here.prologue?.replay === true || here.profile.introSeen < INTRO_VERSION;
/** What the first beat of a run he begins is drawn with. */
export const firstBeatKeys = (profile: ClientProfile): readonly string[] => beatKeys(shownPanels({ prologue: null, profile }) ? { phase: "panel", panel: 0 } : { phase: "black" });

/** The fights a page can open on: the tutorial's, and the first act's cold opens, one of which is a run's first. */
export const openingCases = (content: Content): readonly string[] => [...new Set([LESSON_CASE, ...content.acts[0].coldOpens, ...(content.acts[0].firstRun === undefined ? [] : [content.acts[0].firstRun])])];

/**
 * Everything a run can show up to the end of its first fight, whichever that is: what the page knows from the start
 * (scripts/tables.ts), before the rest of its tables has come.
 */
export function openingKeys(content: Content): readonly string[] {
  const scenes = openingCases(content).flatMap((id) => {
    const c = content.cases[id as CaseId]!;
    const { opens, later } = sceneKeys(content, id);
    const foes = [c.enemies, ...c.waves.map((w) => w.enemies)].flat();
    // A foe under somebody's name is that person's own figure (resolve.ts `castFigure`).
    const named = foes.flatMap((e) => (e.cast?.cast !== "fixed" ? [] : [castFigure(e.enemy, e.cast.name, []), CAST_AS[e.cast.name]])).filter((f) => f != null);
    return [...opens, ...later, ...[...foes.map((e) => e.enemy), ...any(foes).filter((who) => firstOf(who) !== null), ...named].flatMap((e) => [`char/${e}/idle`, `bust/${e}`]), ...c.people.flatMap((p) => [`person/${p.who}`, `bust/${p.who}`])];
  });
  return [...scenes, "char/augie/idle", "bust/augie", "bg/act/1", ...cards([...content.starterDeck, content.hardJunk]), ...opening()];
}

/** What comes next from here. */
export function nextFrom(game: Game, here: Here): Next {
  const content = game.content;
  // The run's first scene as the rules will deal it: a new run's cold open is the profile's, whatever its seed.
  const firstFight = () => observe(game, newRun(game, { seed: 0 as Seed, difficulty: "regular", profile: here.profile })).screen;
  const placeOf = (enc: EncounterView): string => enc.stage.place.plate;
  if (here.screen === "title" || here.screen === "over" || here.screen === "room9") {
    // Somebody who has never played may press either: the tutorial, which is lit, or a run.
    const tutorial = () => {
      const at = lessonsOf(game)[0]!.start();
      return observe(at.game, at.state).screen;
    };
    const opens = [...(here.lesson ? [tutorial()] : []), firstFight()].flatMap((s) => (s.view === "encounter" ? [s] : []));
    const stand = opens.map(whoStands);
    // From a run's end the next goes straight in, past the opening's pictures.
    const told = here.screen === "title" ? opening(shownPanels(here)) : [];
    return {
      now: [],
      near: [...(here.screen === "over" ? (here.after?.won ?? []) : []), ...opens.map(placeOf), ...stand.flatMap((s) => s.who), "bust/augie", ...inHand([...content.starterDeck, content.hardJunk]), ...stand.flatMap((s) => s.light)],
      soon: [],
      far: [...told, ...opens.flatMap((s) => sceneKeys(content, s.case.id).later), ...home(1)],
    };
  }
  const evening = here.tomorrow === undefined ? [] : [here.tomorrow];
  /** His page is waited for with its small copy (app/page-needs.ts), which comes while he still chooses what the fight pays. */
  const met = evening.map((k) => `small/${k}`);
  const stock = here.stock ?? [];
  /** A shelf stands whole: the small copies of its cards come first (small-copy.ts), and go before any fight's paintings. */
  const shelf = stock.map(smallCard);
  if (here.encounter !== null) {
    const scene = sceneKeys(content, here.encounter.case.id);
    const story = here.prologue === null ? [] : opening(shownPanels(here));
    const { who, light } = whoStands(here.encounter);
    if (here.lesson) {
      const first = firstFight();
      const then = first.view === "encounter" ? [placeOf(first), ...whoStands(first).who] : [];
      return { story, now: who, near: [...inHand(here.deck), ...light], soon: [], far: [...scene.later, ...then, ...opening(shownPanels(here))] };
    }
    // The page after it stands for some seconds from now, whatever the fight pays: its own pictures come with the fight's.
    const head = receiptHead(here.encounter.case.id);
    const close = [...(head === null ? [] : [head]), ...closeKeys(here.encounter.case.id), WAY_OUT];
    // Its last blow plays, and the page after it is what he takes: a card with no picture yet was an empty frame.
    if (here.offered.length > 0) return { now: [], near: [...here.offered.map(smallCard), ...met, ...here.offered, ...close], soon: [], far: [...evening, ...actEnd(content, here.act, here.encounter.case.id, here.after?.won ?? []), ...home(here.act), ...bringers(content, here.act)] };
    return { story, now: who, near: [...inHand(here.deck), ...light], soon: [...close, ...homeAt(here.act).office, ...homeAt(here.act).map], far: [...scene.later, ...evening, ...actEnd(content, here.act, here.encounter.case.id, here.after?.won ?? []), ...home(here.act), ...bringers(content, here.act), ...(here.after?.lost ?? []), ...shelf, ...cards(here.deck)] };
  }
  const leads = here.leads.map((l) => ({ id: l, ...leadKeys(content, l) }));
  // Each lead's fight, the one he is reading about first: its place and whoever stands in it are here before he goes.
  const scenes = [...leads].sort((a, b) => Number(b.id === here.reading) - Number(a.id === here.reading)).flatMap((l) => l.cases.map((c) => sceneKeys(content, c)));
  const shop = shopAt(here.act);
  return {
    now: [],
    near: [...here.seam, ...here.offered, ...met, ...(here.dayOff ? nights(here.act) : []), ...home(here.act), ...leads.flatMap((l) => l.card)],
    // The card he has just taken may be dealt in the very next fight: 12 KB, and no picture of a day off goes before it.
    soon: [...shelf, ...scenes.slice(0, 1).flatMap((s) => s.opens), ...inHand(here.deck), ...scenes.slice(1).flatMap((s) => s.opens), ...(leads.length > 0 ? [] : bringers(content, here.act))],
    far: [...evening, ...[...shop, "duty/study"].map((k) => `small/${k}`), ...exchange(content), ...shop, ...stock, "duty/study", ...nights(here.act), ...scenes.flatMap((s) => s.later), ...cards(here.deck)],
  };
}

/** The painted files of some keys, each once, in order; a key drawn in code or not in the catalog has none. */
export function filesOf(keys: readonly string[], act: number): string[] {
  const out = new Set<string>();
  for (const at of keys) {
    const small = at.startsWith("small/");
    const face = at.startsWith(FACE);
    const k = small ? at.slice("small/".length) : face ? at.slice(FACE.length) : at;
    if (k.startsWith("relief/") || k.startsWith("bodies/")) {
      const file = k.startsWith("relief/") ? `${k}.webp` : k;
      if (carries(file)) out.add(fileAt(file));
      continue;
    }
    // A place a case names without a row of its own is its act's (resolve.ts `plateKeyOf`).
    const key = catalogRow(k) !== null ? k : k.startsWith("bg/case/") ? plateKeyOf(k.slice("bg/case/".length), act) : null;
    if (key === null || catalogRow(key) === null) continue;
    const r = resolveAsset(key, act);
    if (r !== null && r.status !== "drawn" && r.url !== null) out.add((small ? smallCopyOf(r.url) : face ? faceCopyOf(r.url) : null) ?? r.url);
  }
  return [...out];
}
