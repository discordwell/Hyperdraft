// A first run's screens, in order, with the words each shows at rest. The run is the owner's own: run r-a7cea61f in
// yard/playtests/runlogs, his first run on this build (2026-12-09, a new profile, Hard, seed 2841260480), whose content
// hash is this content's. His first ten minutes were the cold open, Sorkin, the fire on Tar Street and a Study on day 4;
// from day 5 the route follows the rules' own order of need (the midpoint, the elites before their last day, the
// follow-ups, a day off every few days), and Acts 2 and 3 go on by that rule, so a whole won run can be counted.
//
// No fight is played: each case is closed by its steps as it starts (the rules then pay it and turn the day as for any
// victory), so the leads that arrive are the ones the seed gives this route, and every passage between cases is the
// story's own `tell`, as the client calls it. What a fight shows is read from its first turn.

import type { Action, ActNo, EndingPanel, Game, GameState, LeadId, LogEntry, Observation } from "../../packages/core/src/index.ts";
import { NEW_PROFILE, cloneState, seed, createLog, encSim, finishEncounter, legalActions, newRun, observe, step } from "../../packages/core/src/index.ts";
import type { Arrival, Did, Story, Told } from "../../packages/content-noir/src/index.ts";
import { DISTRICT_IDS, arrivalsOf, leadHooks, noirCity, openingFor, tell } from "../../packages/content-noir/src/index.ts";
import { readFileSync } from "node:fs";
import type { Pictures } from "./pictures.ts";
import type { Kind, Row } from "./rows.ts";
import { tableEntries } from "./table.ts";

/** How a line counts: the story's words, the screen's own, a name, rules text, or a pencil note that teaches once. */
export type Class = "story" | "screen" | "name" | "rules" | "note";
/** `key` is the census row the string is, where the walk knows it (a label the screen computes has none). */
export type Shown = { readonly text: string; readonly kind: Kind; readonly cls: Class; readonly who: string | null; readonly key?: string };
export type Screen = { readonly title: string; readonly what: string; readonly words: readonly Shown[]; readonly act: ActNo; readonly day: number };

export type FirstRun = {
  readonly seed: number;
  readonly difficulty: "hard";
  /** The board's choice each day, in order (Act 1, then Acts 2 and 3). */
  readonly choices: readonly string[];
  readonly screens: readonly Screen[];
  /** The index of the last screen of the owner's first ten minutes, and of Act 1's. */
  readonly tenMinutes: number;
  readonly act1: number;
};

const SEED = 2841260480;
/** The owner's choices in r-a7cea61f (days 2 to 4), then this route's to the end of Act 1. */
const ACT1 = [
  "follow:a1_8_sorkin_writes_everything_down",
  "follow:a1_7b_the_fire_bell",
  "offDuty:study",
  "follow:a1_midpoint_the_jungle_under_the_viaduct",
  "follow:a1_9_big_sal",
  "follow:a1_1b_the_cook_wont_go_down",
  "follow:a1_10_twelve_dollars_and_a_watch",
  "follow:a1_11_the_school_on_cable_street",
  "offDuty:rest",
  "follow:a1_3_chalk_on_the_water_tower",
] as const;
/** The day the owner's study ended his first ten minutes (9.8 minutes in r-a7cea61f). */
const TEN_MINUTES_DAY = 4;

const ORDINAL = ["", "ONE", "TWO", "THREE"] as const;

type Ctx = { readonly game: Game; readonly story: Story; readonly rows: readonly Row[]; readonly pics: Pictures };

/** The table's new text for each old one, by client file, so the route reads the client after apply.ts. */
const NEW_IN_FILE: ReadonlyMap<string, string> = new Map(
  tableEntries.flatMap((e) => {
    const file = /^yard\/packages\/client\/src\/([^:]+):/.exec(e.key)?.[1];
    return file !== undefined && e.old !== null && e.new !== null ? [[`${file}\u0000${e.old}`, e.new] as const] : [];
  }),
);

/** A client string as the census lists it: its text (or the table's new text for it) must stand in the client's file
 *  (the first of several that holds it, for a string a branch moves to a file of its own), or the route is out of date. */
function ui(ctx: Ctx, files: string | readonly string[], text: string, cls: Class = "screen"): Shown {
  for (const file of typeof files === "string" ? [files] : files) {
    const inFile = (r: Row) => r.key.startsWith(`yard/packages/client/src/${file}:`);
    const now = NEW_IN_FILE.get(`${file}\u0000${text}`);
    const row = ctx.rows.find((r) => inFile(r) && r.text === text) ?? ctx.rows.find((r) => inFile(r) && now !== undefined && r.text === now);
    if (row !== undefined) return { text: row.text, kind: row.kind, cls, who: null, key: row.key };
  }
  throw new Error(`route: "${text}" is not in client/src/${typeof files === "string" ? files : files.join(" or ")} any more; the first run's screens need updating`);
}

/** A client string as `ui` finds it, or none once a unit has taken it out where the table cuts it (the ending's fold line). */
function uiUnlessCut(ctx: Ctx, files: readonly string[], text: string): Shown[] {
  const cut = tableEntries.some((e) => e.old === text && e.new === null && files.some((f) => e.key.startsWith(`yard/packages/client/src/${f}:`)));
  if (cut && !ctx.rows.some((r) => r.text === text && files.some((f) => r.key.startsWith(`yard/packages/client/src/${f}:`)))) return [];
  return [ui(ctx, files, text)];
}

/**
 * The census key of a string the story tells (a close, a passage, a name in a fight), found by its text among the rows
 * under the first of these prefixes that holds it, this act's first; none when no row holds it.
 */
function keyOf(ctx: Ctx, text: string, prefixes: readonly string[], act: ActNo | null = null): string | undefined {
  for (const p of prefixes) {
    const hits = ctx.rows.filter((r) => r.text === text && r.key.startsWith(p));
    const hit = hits.find((r) => r.act === act) ?? hits[0];
    if (hit !== undefined) return hit.key;
  }
  return undefined;
}

const story = (text: string, kind: Kind, who: string | null, key?: string): Shown => ({ text, kind, cls: "story", who, ...(key === undefined ? {} : { key }) });
const name = (text: string, kind: Kind, key?: string): Shown => ({ text, kind, cls: "name", who: null, ...(key === undefined ? {} : { key }) });
const rules = (text: string): Shown => ({ text, kind: "rules", cls: "rules", who: null });
/** The pencil notes that teach each new thing once a profile, read from the client's own table (run/hub/Margin.tsx). */
const NOTES: ReadonlyMap<string, string> = new Map(
  [...readFileSync(new URL("../../packages/client/src/run/hub/Margin.tsx", import.meta.url), "utf8").matchAll(/\{ id: "([\w-]+)", line: "([^"]+)"/g)].map((m) => [m[1]!, m[2]!]),
);
const note = (ctx: Ctx, id: string): Shown => {
  const line = NOTES.get(id);
  if (line === undefined) throw new Error(`route: no pencil note ${id} in run/hub/Margin.tsx`);
  const key = keyOf(ctx, line, ["yard/packages/client/src/run/hub/Margin.tsx:"]);
  return { text: line, kind: "notice", cls: "note", who: null, ...(key === undefined ? {} : { key }) };
};

/** What stands beside a passage that comes by a channel with no face of its own. */
const CHANNEL_THING: Readonly<Record<string, string>> = {
  door: "a note under the door",
  phone: "the telephone ringing",
  paper: "the evening paper on the floor",
  chalk: "chalk on the door frame",
  tag: "a toe tag at the letter slot",
  window: "the window",
  cobbler: "a shape behind the door's glass",
};

/** A name as it reads inside a sentence: "the landlady", not "The landlady". */
const inSentence = (n: string): string => n.replace(/^The /, "the ");

/** The speaker of a passage, as its face shows them. */
function speaker(ctx: Ctx, s: string): string {
  if (s === "augie") return "Augie";
  const ch = ctx.story.channels.find((c) => c.id === s);
  if (ch !== undefined) return ch.speaker !== undefined ? speaker(ctx, ch.speaker) : `by the ${s}`;
  const id = s.replace(/^bust\//, "");
  return Object.values(ctx.game.content.people).find((p) => p.id === id)?.name ?? ctx.pics.person(id);
}

/** Walks the run: each day's choice, the case closed as it starts, the rewards skipped, the day turned. */
export function firstRun(game: Game, st: Story, rows: readonly Row[], pics: Pictures): FirstRun {
  const ctx: Ctx = { game, story: st, rows, pics };
  const content = game.content;
  const screens: Screen[] = [];
  const choices: string[] = [];
  const seenCards = new Set<string>();
  const taught = new Set<string>();
  const once = (id: string): Shown[] => (taught.has(id) ? [] : (taught.add(id), [note(ctx, id)]));
  let tenMinutes = -1;
  let act1End = -1;
  let state: GameState = newRun(game, { seed: seed(SEED), difficulty: "hard", profile: NEW_PROFILE });
  let followed: LeadId | null = null;
  let walked = false;
  let lastOff: number = 0;
  const act1 = [...ACT1];

  const push = (s: Omit<Screen, "act" | "day">) => screens.push({ ...s, act: state.run.act as ActNo, day: state.run.day });
  const cardWords = (c: { readonly card: string; readonly name: string; readonly type: string; readonly text: string }): Shown[] => {
    const first = !seenCards.has(c.card);
    seenCards.add(c.card);
    // A card's name and type show on every face; its text is counted the first time it is read.
    return [name(`${c.name} · ${c.type.toUpperCase()}`, "card name", `content.cards[${c.card}].name`), ...(first ? [rules(c.text)] : [])];
  };

  // ---------------------------------------------------------------------------------------------- Before the run
  push({
    title: "The title screen",
    what: `${pics.of("bg/district/flats")}, Augie under a street lamp at the right; at the left a dark panel holds the title and the menu.`,
    words: [ui(ctx, "shared/theme/skin-a.ts", "HYPERDRAFT YARD"), ui(ctx, "shared/theme/skin-a.ts", "Her Mark", "name"), ui(ctx, "shared/theme/skin-a.ts", "Harrow, 1931"), ui(ctx, "run/Title.tsx", "NEW RUN"), ui(ctx, "run/Title.tsx", "THE WINE CELLAR, GUIDED"), ui(ctx, "run/Title.tsx", "WIKI"), ui(ctx, "run/Title.tsx", "SETTINGS"), ui(ctx, "run/Title.tsx", "CREDITS")],
  });
  const eco = content.economy;
  push({
    title: "The new-run screen",
    what: `The same picture; the panel now holds a quotation, three symbols with numbers (a heart ${eco.maxHp}, a coin ${eco.startGold}, a deck ${content.starterDeck.length}), two buttons for the difficulty, a link marked with a question mark, and BACK.`,
    words: [
      ui(ctx, "shared/theme/skin-a.ts", "HYPERDRAFT YARD"),
      ui(ctx, "run/NewRun.tsx", "NEW RUN"),
      { ...ui(ctx, "run/NewRun.tsx", rows.find((r) => r.key.startsWith("yard/packages/client/src/run/NewRun.tsx:") && r.text.startsWith("The Flats smell"))!.text), cls: "story", who: "Augie (narration)" },
      ui(ctx, "run/NewRun.tsx", "A death starts the whole run again."),
      ui(ctx, "run/NewRun.tsx", "REGULAR"),
      ui(ctx, "run/NewRun.tsx", "HARD"),
      { text: rows.find((r) => r.key.startsWith("yard/packages/protocol/src/runlog/words.ts:11"))!.text, kind: "notice", cls: "screen", who: null, key: rows.find((r) => r.key.startsWith("yard/packages/protocol/src/runlog/words.ts:11"))!.key },
      ui(ctx, "run/NewRun.tsx", "BACK"),
    ],
  });

  // ---------------------------------------------------------------------------------------------- The run's opening
  const first = observe(game, state);
  const firstEnc = first.screen.view === "encounter" ? first.screen : null;
  if (firstEnc === null) throw new Error("route: the run does not open on its cold open");
  const coldOpen = content.cases[firstEnc.case.id]!;
  push({ title: "The first frame of the first case, frozen", what: `${pics.of(coldOpen.place.plate)}, held still and grey; a speech bubble over the person who speaks.`, words: coldOpen.opening === null ? [] : [story(coldOpen.opening.says, "case line", speakerOfLine(ctx, coldOpen.opening), `content.cases[${coldOpen.id}].opening.says`)] });
  push({ title: "Black", what: "A black screen with one line in the middle.", words: [story(st.black, "black line", "Augie", "noirStory.black")] });
  st.intro.forEach((p, i) => push({ title: `A painted panel (${i + 1} of ${st.intro.length})`, what: `${pics.of(p.panel)}; one line under it.`, words: [story(p.line, "intro panel", "Augie (narration)", `noirStory.intro[${i}].line`)] }));
  const actCard = (a: ActNo, line: string | null) => {
    const idx = content.acts.findIndex((x) => x.act === a);
    const def = content.acts[idx]!;
    // The card's kicker as the client writes it ("ACT {ORDINAL[c.act] ?? c.act}"), checked to stand there still.
    const kicker = ui(ctx, "run/ActCard.tsx", "ACT {ORDINAL[c.act] ?? c.act}");
    push({
      title: "The act card",
      what: `${pics.of(`bg/act/${a}`)}, Augie standing in it; the act's number and name at the left${line === null ? "" : ", with one quoted line under them"}.`,
      words: [{ text: `ACT ${ORDINAL[a]}`, kind: "heading", cls: "screen", who: null, ...(kicker.key === undefined ? {} : { key: kicker.key }) }, { text: def.name.toUpperCase(), kind: "act card", cls: "name", who: null, key: `content.acts[${idx}].name` }, ...(line === null ? [] : [story(`“${line}”`, "act card", null, `content.acts[${idx}].card.line`)])],
    });
  };
  actCard(1, null);

  // ---------------------------------------------------------------------------------------------- The days
  let guard = 0;
  while (guard++ < 2000) {
    const scr = state.screen.screen;
    if (scr === "over") break;
    if (scr === "encounter") {
      fight(ctx, state, push, followed, walked, cardWords, once);
      followed = null;
      walked = false;
      // Closed by its steps as it starts: the rules then pay it and turn the day as after any victory.
      const s = cloneState(state);
      const sim = { game, state: s, log: createLog(true) };
      const enc = s.screen.screen === "encounter" ? s.screen.enc : null;
      if (enc === null) throw new Error("route: no encounter");
      // Every step filled, so the rules read the case as cracked, as the story's close is told (a step's own on-fill
      // effect is not run: no step was worked).
      for (const b of enc.progress.beats) for (const st2 of b.steps) st2.filled = true;
      enc.outcome = "victory";
      finishEncounter(encSim(sim));
      // The last boss wins the run as it closes: its close, then the ending's panels.
      if (s.screen.screen === "over") {
        const closed = tell(st, { kind: "case", case: enc.caseId, way: "cracked" }, [], s.run.flags, s.run.act as ActNo, s.run.day).scene;
        if (closed !== null) closeAndHome(ctx, { scene: closed, office: [] }, content.cases[enc.caseId]?.place.plate ?? null, push, s.run.act as ActNo, true);
        const ending = flat(sim.log.take()).find((e) => e.e === "ending") as { readonly panels: readonly EndingPanel[] } | undefined;
        // The Ledger's front page is painted blank, and the client sets its masthead and headlines on it.
        const ledger = (panel: string): Shown[] => (panel !== "panel.ledger" ? [] : ["THE HARROW LEDGER", "MAYOR HALE DEAD AT 71", "HEART FAILURE", "LEAGUE NAMES NEW CHAIRMAN"].flatMap((t) => uiUnlessCut(ctx, ["run/Over.tsx", "run/Ledger.tsx"], t)));
        for (const p of ending?.panels ?? []) push({ title: "The ending: a painted panel", what: `${pics.of(p.panel)}.`, words: [...ledger(p.panel), ...p.lines.map((l) => story(l.says, "ending", l.narrated === true ? "Augie (narration)" : l.name, keyOf(ctx, l.says, ["content.acts["])))] });
      }
      state = s;
      continue;
    }
    const obs = observe(game, state);
    const legal = legalActions(game, state);
    let action: Action;
    if (scr === "reward") {
      reward(ctx, obs, push, cardWords);
      action = legal.find((l) => l.action.t === "skipCard")?.action ?? legal[0]!.action;
    } else if (scr === "study") {
      if (obs.screen.view === "study")
        push({
          title: "Study",
          what: "The desk under the lamp; the cards that can be upgraded, each with what upgrading changes struck through and highlighted.",
          words: [ui(ctx, "run/Study.tsx", "STUDY"), ui(ctx, "run/hub/dayoff.tsx", "LOOKING"), ...obs.screen.upgrades.flatMap((c) => cardWords(c)), ui(ctx, "run/hub/dayoff.tsx", "BACK"), ui(ctx, "run/Study.tsx", "DONE")],
        });
      // The owner's clock passed ten minutes on this Study's upgrades (r-a7cea61f: 9.8 minutes at its last).
      if (state.run.act === 1 && state.run.day === TEN_MINUTES_DAY && tenMinutes === -1) tenMinutes = screens.length - 1;
      action = legal.find((l) => l.action.t === "finishStudy")!.action;
    } else if (scr === "fence") {
      if (obs.screen.view === "fence")
        push({
          title: "The Fence",
          what: "The counter: cards and relics with their prices as symbols, and a card to remove.",
          words: [...obs.screen.cards.flatMap((c) => cardWords(c.card)), ...obs.screen.relics.flatMap((r) => [name(r.name, "relic name", `content.relics[${r.relic}].name`), rules(r.text)]), ui(ctx, "run/Fence.tsx", "LEAVE")],
        });
      action = legal.find((l) => l.action.t === "leaveFence")!.action;
    } else {
      // The board: the office, then the choice.
      const want = state.run.act === 1 ? act1.shift() : choose(game, state, obs, lastOff);
      if (want === undefined) throw new Error(`route: no choice for act ${state.run.act} day ${state.run.day}`);
      const l = legal.find((x) => x.key === want);
      if (l === undefined) throw new Error(`route: ${want} is not legal on act ${state.run.act} day ${state.run.day}`);
      choices.push(want);
      action = l.action;
      board(ctx, obs, action, push, once);
      if (action.t === "follow") followed = action.lead;
      if (action.t === "walkBeat") walked = true;
      if (action.t === "offDuty") {
        lastOff = state.run.day;
        if (action.what === "rest") push({ title: "Rest", what: "The cot under the map; the heal as a heart and a number.", words: [ui(ctx, "run/hub/dayoff.tsx", "BACK"), ui(ctx, "run/hub/dayoff.tsx", "REST")] });
      }
    }
    const before = observe(game, state);
    const r = step(game, state, action);
    if (!r.ok) throw new Error(`route: ${JSON.stringify(r.rejected)}`);
    const after = observe(game, r.state);
    // What the step told: the close of the case or day off just done, and what arrived (the client's toldOf, with the
    // case closed by its steps).
    const told = toldCracked(ctx, before, after, action, r.events, state);
    const started = flat(r.events).find((e) => e.e === "actStarted") as { readonly act: ActNo; readonly name: string; readonly line: string | null } | undefined;
    if (told !== null) closeAndHome(ctx, told.told, told.place, push, before.run.act as ActNo, started !== undefined);
    state = r.state;
    if (started !== undefined) {
      if (act1End === -1) {
        actCard(started.act, started.line);
        act1End = screens.length - 1;
      } else actCard(started.act, started.line);
      pendingCall = told?.told.office.find((p) => p.leads.length === 0)?.lines ?? null;
    }
    if (r.state.screen.screen === "board" && told !== null) office(ctx, told.told, observe(game, r.state), push, once);
  }
  // The summary of a won run, a profile's first: Strand's line counts one telling.
  push({
    title: "The summary",
    what: "The run's days as a list of small pictures at the right; at the left the verdict, Strand's line and the buttons.",
    words: [ui(ctx, "run/Over.tsx", "CASE CLOSED"), ui(ctx, "run/Over.tsx", "The run is won."), story("“One telling, Mr. Sloane. This is the one we'll keep.”", "won screen", "Lt. Strand", rows.find((r) => r.key.startsWith("yard/packages/client/src/run/Over.tsx:") && r.text.endsWith("This is the one we'll keep."))?.key), ui(ctx, "run/Over.tsx", "LT. ABEL STRAND"), { text: `SEED ${SEED}`, kind: "label", cls: "screen", who: null }, ui(ctx, "run/Over.tsx", "COPY"), ui(ctx, "run/Over.tsx", "NEW RUN"), ui(ctx, "run/Over.tsx", "TITLE")],
  });
  if (tenMinutes === -1 || act1End === -1) throw new Error("route: the run did not pass its marks");
  return { seed: SEED, difficulty: "hard", choices, screens, tenMinutes, act1: act1End };
}

/** The act's call, carried from the boss's step to the next act's first case card. */
let pendingCall: readonly string[] | null = null;

function flat(es: readonly LogEntry[]): { readonly e: string; readonly [k: string]: unknown }[] {
  const out: { readonly e: string; readonly [k: string]: unknown }[] = [];
  for (const x of es) {
    if ("block" in x) out.push(...flat(x.children));
    else out.push(x as unknown as { readonly e: string });
  }
  return out;
}

function speakerOfLine(ctx: Ctx, l: { readonly who: { readonly by: string; readonly person?: string; readonly enemy?: string; readonly cast?: string } }): string {
  if (l.who.by === "augie") return "Augie";
  if (l.who.by === "person") return ctx.game.content.people[l.who.person as never]?.name ?? String(l.who.person);
  return l.who.cast ?? ctx.game.content.enemies[l.who.enemy as never]?.name ?? String(l.who.enemy);
}

/** The step's telling as the client builds it (content-noir telling.ts toldOf), with the case closed by its steps. */
function toldCracked(ctx: Ctx, before: Observation, after: Observation, action: Action, events: readonly LogEntry[], was: GameState): { told: Told; place: string | null } | null {
  const es = flat(events);
  const turned = es.some((e) => e.e === "day");
  const started = es.find((e) => e.e === "actStarted") as { readonly act: ActNo } | undefined;
  if (!turned && started === undefined) return null;
  const content = ctx.game.content;
  const last = was.run.lastEncounter;
  const did: Did | null =
    before.screen.view === "reward" && last !== null && last.result === "victory"
      ? { kind: "case", case: last.case, way: "cracked" }
      : before.screen.view === "study"
        ? { kind: "dayOff", off: "study" }
        : before.screen.view === "fence"
          ? { kind: "dayOff", off: "fence" }
          : action.t === "offDuty"
            ? { kind: "dayOff", off: action.what }
            : action.t === "walkBeat"
              ? { kind: "beat" }
              : null;
  const flags = after.run.flags;
  const arrivals: Arrival[] = arrivalsOf(content, events);
  const place = did === null ? null : did.kind === "case" ? (content.cases[did.case]?.place.plate ?? null) : did.kind === "dayOff" ? noirCity.buildings[dayOffBuildingOf(before.run.act as ActNo, did.off)].scene : null;
  if (started !== undefined) {
    // As the client tells it (content-noir telling.ts): the close on the day it was played, the call on the new act's.
    const close = did === null ? null : tell(ctx.story, did, [], flags, before.run.act as ActNo, before.run.day).scene;
    const call = tell(ctx.story, { kind: "actStart" }, arrivals, flags, started.act, after.run.day);
    return { told: { scene: close, office: [...call.office] }, place };
  }
  const t = did === null ? { ...tell(ctx.story, { kind: "actStart" }, arrivals, flags, after.run.act as ActNo, after.run.day), scene: null } : tell(ctx.story, did, arrivals, flags, after.run.act as ActNo, after.run.day);
  return { told: did === null ? { scene: null, office: t.office.filter((p) => p.leads.length > 0) } : t, place };
}

function dayOffBuildingOf(act: ActNo, off: "rest" | "study" | "fence"): keyof typeof noirCity.buildings {
  const c = noirCity.acts[act];
  const b = off === "rest" ? c.rest : off === "study" ? c.study : c.fence;
  return (b === "cot" || b === "desk" ? "office" : b) as keyof typeof noirCity.buildings;
}

type Push = (s: Omit<Screen, "act" | "day">) => void;

/** The case card, then the fight as its first turn shows it, and the words its later beats and waves bring. */
function fight(ctx: Ctx, state: GameState, push: Push, followed: LeadId | null, walked: boolean, cardWords: (c: { card: string; name: string; type: string; text: string }) => Shown[], once: (id: string) => Shown[]): void {
  const { game, pics } = ctx;
  const content = game.content;
  const obs = observe(game, state);
  if (obs.screen.view !== "encounter") return;
  const enc = obs.screen;
  const def = content.cases[enc.case.id]!;
  const act = obs.run.act as ActNo;
  const day = obs.run.day;
  const firstOfRun = act === 1 && day === 1;
  const district = noirCity.where[def.id]?.district ?? null;
  const kicker = firstOfRun ? `HARROW, 1931 · DAY ${day}` : walked ? `ON THE BEAT · DAY ${day}` : `DAY ${day}${district !== null ? ` · ${noirCity.districts[district].name.toUpperCase()}` : ""}`;
  const leadTitle = followed === null ? null : (content.leads[followed]?.title ?? null);
  const title = leadTitle ?? def.name;
  const under = leadTitle !== null && leadTitle.toLowerCase() !== def.name.toLowerCase() ? def.name : null;
  const boss = enc.enemies.find((e) => content.enemies[e.enemy]?.role === "boss") ?? null;
  const call = firstOfRun ? (ctx.story.acts.find((a) => a.act === 1)?.call?.words ?? null) : day === 1 && act > 1 ? pendingCall : null;
  const opening = openingFor(ctx.story, def.id, followed);
  // The census keys of this case's strings: its own first, then the enemy kinds', the story's and the plan's.
  const inCase = [`content.cases[${def.id}].`];
  const named = (text: string, kind: Kind) => name(text, kind, keyOf(ctx, text, [...inCase, "content.enemies["], act));
  push({
    title: `The case card: ${title}`,
    what: `${pics.of(def.place.plate)}, framed at the left; at the right the case's name, its words, its steps as symbols${followed !== null ? " and what it pays as symbols" : ""}.`,
    words: [
      { text: kicker, kind: "heading", cls: "screen", who: null },
      name(title, "case card", leadTitle !== null ? `content.leads[${followed}].title` : `content.cases[${def.id}].name`),
      ...(under !== null ? [name(under, "case card", `content.cases[${def.id}].name`)] : []),
      ...(boss !== null ? [named(boss.cast ?? boss.name, "enemy name")] : []),
      ...(call ?? []).map((l, i) => story(l, "act call", speakerOfCall(ctx, act), firstOfRun ? `noirStory.acts[1].call.words[${i}]` : keyOf(ctx, l, ["noirStory.acts[", "noirStory."], act))),
      ...opening.map((l) => story(l, "case opening", "Augie (narration)", keyOf(ctx, l, [`noirStory.cases[${def.id}].`]))),
    ],
  });

  // The fight at its first turn: the run bar, the line, the open steps, the enemies, the hand, END TURN.
  const open = enc.beats.find((b) => b.state === "open");
  const words: Shown[] = [
    { text: `ACT ${act}`, kind: "label", cls: "screen", who: null },
    ...(obs.run.difficulty === "hard" ? [ui(ctx, "shared/ui/RunBar.tsx", "HARD")] : []),
    ...(enc.stage.line !== null ? [story(enc.stage.line.says, "case line", enc.stage.line.name, keyOf(ctx, enc.stage.line.says, inCase))] : []),
    ...(open?.steps ?? []).map((s) => name(s.name, "step name", `content.cases[${def.id}].beats[${enc.beats.indexOf(open!)}].steps[${s.key}].name`)),
    ...uniq(enc.enemies.map((e) => e.cast ?? e.name)).map((n) => named(n, "enemy name")),
    ...enc.hand.flatMap((c) => cardWords(c)),
    ui(ctx, "encounter/SpendClip.tsx", "END TURN"),
    ...once("step"),
    ...once("spend"),
    ...(def.waves.length > 0 ? once("wave") : []),
    ...(def.optional !== null ? [name(def.optional.name, "step name", `content.cases[${def.id}].optional.name`), ...once("optional")] : []),
    ...(def.rival !== null ? [name(def.rival.name, "step name", `content.cases[${def.id}].rival.name`), ...once("rival")] : []),
  ];
  push({ title: `The fight: ${def.scene.name}`, what: `${pics.of(def.place.plate)}; Augie at the left, the enemies at the right with their moves as symbols and numbers over them; the case's steps across the top, the hand of cards along the bottom, END TURN at the lower right.`, words });

  // What the fight brings later: each beat's steps and line, and the enemies of its waves.
  const later: Shown[] = [];
  def.beats.forEach((b, i) => {
    if (i === 0 && open !== undefined) return;
    if (b.line !== undefined) later.push(story(b.line.says, "case line", speakerOfLine(ctx, b.line), `content.cases[${def.id}].beats[${i}].line.says`));
    for (const s of b.steps) later.push(name(s.name, "step name", `content.cases[${def.id}].beats[${i}].steps[${s.key}].name`));
  });
  const waveNames = uniq(def.waves.flatMap((w) => w.enemies.map((s) => (s.cast?.cast === "fixed" ? s.cast.name : (content.enemies[s.enemy]?.name ?? s.enemy)))));
  for (const n of waveNames) if (!enc.enemies.some((e) => (e.cast ?? e.name) === n)) later.push(named(n, "enemy name"));
  if (later.length > 0) push({ title: `The fight, later turns`, what: "The same fight as its next steps open and more people come in.", words: later });
}

const uniq = <T,>(xs: readonly T[]): T[] => [...new Set(xs)];

function speakerOfCall(ctx: Ctx, act: ActNo): string {
  const c = ctx.story.acts.find((a) => a.act === act)?.call;
  return c === undefined ? "Augie (narration)" : speaker(ctx, c.channel);
}

/** The reward screen: what the case paid, as symbols, and each choice it offers. */
function reward(ctx: Ctx, obs: Observation, push: Push, cardWords: (c: { card: string; name: string; type: string; text: string }) => Shown[]): void {
  if (obs.screen.view !== "reward") return;
  const c = obs.screen.choice;
  if (c.choice === "card")
    push({ title: "The reward", what: `The case's picture dimmed behind a receipt: gold and the heal as symbols with numbers, then cards to choose from.${c.take !== null ? " No heading over the cards: the portrait of whose take it is at the receipt's head." : ""}`, words: [ui(ctx, "run/Reward.tsx", "CASE CLOSED"), ...c.options.flatMap((o) => cardWords(o)), ui(ctx, "run/Reward.tsx", "SKIP")] });
  else push({ title: c.choice === "bossRelic" ? "The reward: a boss's relic" : "The reward: a relic", what: "Relics to choose from, each its picture, its name and its text.", words: c.options.flatMap((o) => [name(o.name, "relic name", `content.relics[${o.relic}].name`), rules(o.text)]) });
}

/** The close scene and the walk home. */
function closeAndHome(ctx: Ctx, told: Told, place: string | null, push: Push, act: ActNo, actEnds: boolean): void {
  const sc = told.scene;
  if (sc !== null) {
    const pic = place === null ? ctx.pics.of(`bg/act/${act}`) : ctx.pics.of(place);
    // BUILD-WORDS W6: the found thing in front of the dimmed place, each speech beside its speaker's portrait, and a lead
    // handed on as a pin and its name under a thin rule.
    const answer = sc.answer;
    const handed = sc.handed === undefined ? undefined : ctx.game.content.leads[sc.handed.lead];
    push({
      title: "The close",
      what: `${pic}, dimmed${sc.picture !== undefined ? `; in front, ${ctx.pics.of(sc.picture)}` : ""}${sc.lines.length === 0 ? "" : sc.speaker === "augie" ? "; Augie's portrait beside his line" : `; ${inSentence(speaker(ctx, sc.speaker))}'s portrait beside the words`}${answer !== undefined ? `, then ${inSentence(speaker(ctx, answer.speaker))}'s beside the next` : ""}${handed !== undefined ? ", and under a thin rule a pin with the next lead's name" : ""}.`,
      words: [
        ...sc.lines.map((l) => story(l, sc.where === "scene" ? "case close" : "office passage", speaker(ctx, sc.speaker), keyOf(ctx, l, TOLD, act))),
        ...(answer?.lines ?? []).map((l) => story(l, "case close", speaker(ctx, answer!.speaker), keyOf(ctx, l, TOLD, act))),
        ...(handed !== undefined ? [name(handed.title, "lead card", `content.leads[${handed.id}].title`)] : []),
      ],
    });
  }
  if (!actEnds) push({ title: "The walk home", what: "The city map, a dotted line from the case to the office.", words: [ui(ctx, "run/hub/Close.tsx", "OFFICE")] });
}

/** Where the story's told lines are kept (closes, days off, passages, calls), for finding a told line's census key. */
const TOLD = ["noirStory.cases[", "noirStory.daysOff[", "noirStory.leads[", "noirStory.channels[", "noirStory.acts["] as const;

/** The office: each passage a page, then the room at rest. */
function office(ctx: Ctx, told: Told, obs: Observation, push: Push, once: (id: string) => Shown[]): void {
  const act = obs.run.act as ActNo;
  for (const p of told.office) {
    const who = speaker(ctx, p.speaker);
    const beside = CHANNEL_THING[p.speaker] ?? `${inSentence(who)}'s face`;
    push({ title: "The office: a passage", what: `Augie's office; a page rises from the notebook, ${beside} beside it.`, words: p.lines.map((l, i) => story(l, p.leads.length === 0 ? "act call" : i === 0 && p.lines.length > 1 ? "channel passage" : "channel passage", who, keyOf(ctx, l, TOLD, act))) });
  }
  if (obs.screen.view !== "board") return;
  const caption = obs.run.day === 2 ? (ctx.story.acts.find((a) => a.act === act)?.caption ?? null) : null;
  const onlyWalk = obs.legal.length === 1 && obs.legal[0]!.action.t === "walkBeat";
  const restOpen = obs.legal.some((l) => l.action.t === "offDuty" && l.action.what === "rest");
  const studyOpen = obs.legal.some((l) => l.action.t === "offDuty" && l.action.what === "study");
  const city = noirCity.acts[act];
  push({
    title: `The office, day ${obs.run.day}`,
    what: `${ctx.pics.of("office/base")}; in the window, ${ctx.pics.of(city.office.window)}; each thing that can be pressed has its name on a small plaque.`,
    words: [
      { text: `ACT ${act} ${ctx.game.content.acts.find((a) => a.act === act)!.name.toUpperCase()}`, kind: "label", cls: "screen", who: null },
      ...(obs.run.difficulty === "hard" ? [ui(ctx, "shared/ui/RunBar.tsx", "HARD")] : []),
      ...(caption !== null ? [story(caption, "office caption", "Augie (narration)", `noirStory.acts[${act}].caption`)] : []),
      ui(ctx, "run/hub/Office.tsx", "THE MAP"),
      onlyWalk ? ui(ctx, "run/hub/Office.tsx", "WALK THE BEAT") : ui(ctx, "run/hub/Office.tsx", "GO OUT"),
      ui(ctx, "run/hub/Office.tsx", "CALENDAR"),
      { text: `${obs.run.day} OF 12`, kind: "label", cls: "screen", who: null },
      ...(city.rest === "cot" ? [restOpen ? ui(ctx, "run/hub/Office.tsx", "REST") : ui(ctx, "run/hub/Office.tsx", "CLOSED")] : []),
      ...(city.study === "desk" ? [studyOpen ? ui(ctx, "run/hub/Office.tsx", "STUDY") : ui(ctx, "run/hub/Office.tsx", "CLOSED")] : []),
      ui(ctx, "run/hub/Office.tsx", "DECK"),
      ui(ctx, "run/hub/Office.tsx", "NOTEBOOK"),
      ui(ctx, "run/hub/Office.tsx", "CASE FILE"),
      ui(ctx, "run/hub/Office.tsx", "A. SLOANE"),
      ui(ctx, "run/hub/Office.tsx", "INQUIRIES"),
      ...once("office"),
      ...(onlyWalk ? once("beat") : []),
      ...(restOpen || studyOpen ? once("day-off") : once("day-off-closed")),
    ],
  });
}

/** The board's choice: the map with today's leads, and the card of the lead followed, or a day off's look. */
function board(ctx: Ctx, obs: Observation, action: Action, push: Push, once: (id: string) => Shown[]): void {
  if (obs.screen.view !== "board") return;
  const act = obs.run.act as ActNo;
  const content = ctx.game.content;
  const city = noirCity.acts[act];
  const leads = obs.screen.leads;
  const fence = noirCity.buildings[city.fence].name;
  // A day off is taken in the office (Act 1's cot and lamp) or at its sign on the map; a lead is followed from the map.
  if (action.t !== "follow" && !(action.t === "offDuty" && action.what === "fence")) return;
  push({
    title: "The map",
    what: `${ctx.pics.of(noirCity.map)}; closed districts in haze; a pin for each lead with its case's picture; the day strip along the top; the office's sign.`,
    words: [
      ...DISTRICT_IDS.map((d) => name(noirCity.districts[d].name, "map", `noirCity.districts[${d}].name`)),
      name(fence, "map", `noirCity.buildings[${city.fence}].name`),
      ui(ctx, "run/hub/CityMap.tsx", "OFFICE"),
      ...once("map"),
      ...(leads.some((l) => l.redPencil) ? once("red-pencil") : []),
      ...(leads.some((l) => l.lastDay === obs.run.day) ? once("last-day") : []),
      ...(leads.some((l) => l.routes.length > 0) ? once("red-string") : []),
    ],
  });
  if (action.t === "follow") {
    const l = leads.find((x) => x.lead === action.lead)!;
    const hook = (content.leads[l.lead] === undefined ? null : leadHookOf(l.lead)) ?? null;
    push({
      title: `A lead's card: ${l.title}`,
      what: `The lead's card over the map: its case's picture, its title${l.redPencil ? " ringed in red pencil" : ""}, a line, its days as dots, its pay as symbols, and FOLLOW.`,
      words: [name(l.title, "lead card", `content.leads[${l.lead}].title`), ...(hook !== null ? [story(hook, "lead card", "Augie (narration)", `leadHooks[${l.lead}]`)] : []), ui(ctx, "run/LeadCard.tsx", "FOLLOW")],
    });
  }
}

const leadHookOf = (id: string): string | null => (leadHooks as Readonly<Record<string, string>>)[id] ?? null;

/** The choice for a day of Acts 2 and 3: what must be followed, else a day off every third day, else a lead by need. */
function choose(game: Game, state: GameState, obs: Observation, lastOff: number): string | undefined {
  const legal = legalActions(game, state).map((l) => l.key as string);
  if (obs.screen.view !== "board") return legal[0];
  const b = obs.screen;
  if (b.mustFollow !== null && b.mustFollow !== undefined) return legal.find((k) => k.startsWith(`follow:${b.mustFollow!.lead}`));
  const day = state.run.day;
  const off = legal.find((k) => k === "offDuty:study") ?? legal.find((k) => k === "offDuty:rest");
  if (off !== undefined && day % 3 === 0 && lastOff !== day - 1) return off;
  const kinds = ["midpoint", "elite", "followUp", "pool", "street"] as const;
  const byNeed = [...b.leads].sort((x, y) => x.lastDay - y.lastDay || kinds.indexOf(game.content.leads[x.lead]!.kind) - kinds.indexOf(game.content.leads[y.lead]!.kind));
  for (const l of byNeed) {
    const k = legal.find((key) => key === `follow:${l.lead}` || key === `follow:${l.lead}:0`);
    if (k !== undefined) return k;
  }
  return legal.find((k) => k === "walkBeat") ?? off ?? legal[0];
}

