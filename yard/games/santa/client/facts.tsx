// What a page says that the DOM does not (packages/shell/src/game.ts `FactsTable`): the words at rest each kind of
// page may show (the fight's is the owner's, never the game's), every number the screen may show by the field its
// `data-value-of` names, the card zones a pending choice must leave uncovered, and the pending choice's name.
// And the scripted frames (`FrameSource`): states played from the pack by a fixed policy, which need no player, and the
// first turn of every encounter of the pack. A frame of an encounter is tagged `case:<id>` (page.ts `encounterTag`): the
// wiring check holds every encounter of the acts built to a frame so tagged.

import { CREDITS } from "./credits.ts";
import type { Action, CaseDef, EncounterState, Game, GameState, IntentView, Observation, PartView } from "../../../packages/core/src/index.ts";
import { createLog, gameForRun, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { FactsTable, FrameRecord, FrameSource } from "../../../packages/shell/src/game.ts";
import { INTRO_SCREEN_TAG, INTRO_TAG, MOMENT_TAG, MOTION_TAG, STAGING_TAG, encounterTag } from "../../../packages/shell/src/page.ts";
import { introScreens } from "../../../packages/shell/src/game.ts";
import { INTRO } from "./intro.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { EVENTS } from "../content/events.ts";
import { game } from "../content/index.ts";
import { neverSaid, partsShown } from "../content/signs.ts";
import type { Shape, Tried } from "./engine.tsx";
import { engine } from "./engine.tsx";
import { behindCount } from "./behind.ts";
import { wordGlyph } from "./glyphs.tsx";
import { eventOf } from "./event.tsx";
import { HERO, countChips, countField, enemyId } from "./table.tsx";

/** `scene:<n>`: a frame of a scene the run plays, with n of its pictures gone on from (views.tsx `SceneOver`). */
const SCENE_TAG = "scene";

/** An intent's part as the state holds it, by the glyph the screen draws it with (table.tsx chipOf). */
function heldChip(p: PartView): { readonly glyph: string; readonly n: number | null; readonly times: number } {
  switch (p.part) {
    case "hit":
      return { glyph: "hit", n: p.perHit, times: p.hits };
    case "block":
      return { glyph: "guard", n: p.amount, times: 1 };
    case "status":
      return { glyph: p.status, n: p.stacks, times: 1 };
    case "arrives":
    case "call":
      return { glyph: "arrive", n: p.arrivals.reduce((n, a) => n + a.count, 0), times: 1 };
    case "flees":
      return { glyph: "flee", n: null, times: 1 };
    case "heal":
      return { glyph: "act", n: p.amount, times: 1 };
    case "mend":
      return { glyph: "health", n: p.amount, times: 1 };
    case "junk":
      return { glyph: "junk", n: null, times: 1 };
    case "mech":
      return { glyph: wordGlyph(p.ev, p.by), n: p.n === 0 ? null : p.n, times: 1 };
    default:
      return { glyph: "act", n: null, times: 1 };
  }
}

/** A foe's moves of this turn as the state holds them: one that does not get to its move has the one sign for that, and what comes to nothing no number. */
const heldMoves = (i: IntentView, also: IntentView | undefined): readonly ReturnType<typeof heldChip>[] =>
  neverSaid(i) !== null ? [{ glyph: "gone", n: null, times: 1 }] : [i, ...(also === undefined ? [] : [also])].flatMap((x) => partsShown(x).map(heldChip).map((c) => (x.nothing === "noEffect" && c.n === 0 ? { ...c, n: null, times: 1 } : c)));

export const facts: FactsTable<Shape> = {
  budgets: { title: 16, run: 40, reward: 30, service: 40, rest: 20, ending: 30 },
  truth: (o) => {
    const t: Record<string, number> = { [valueField.hp(HERO)]: o.run.hp, [valueField.maxHp(HERO)]: o.run.maxHp, gold: o.run.gold, deck: o.run.deck.length };
    const behind = behindCount(game, o);
    if (behind !== null) t["left-behind"] = behind;
    if (o.screen.view === "board") t["rest-heal"] = o.screen.restHeals;
    if (o.screen.view === "encounter") {
      const e = o.screen;
      Object.assign(t, { [valueField.block(HERO)]: e.block, energy: e.energy, draw: e.window.length + e.unseenCount, discard: e.discard.length });
      if (e.pending !== null && e.pending.choice !== "scryPlace") t["choice-left"] = e.pending.remaining;
      for (const c of (o as Tried).counts ?? []) if (typeof c.n === "number") t[countField(c.id)] = c.n;
      for (const x of e.enemies) Object.assign(t, { [valueField.hp(enemyId(x.uid))]: x.hp, [valueField.maxHp(enemyId(x.uid))]: x.maxHp, [valueField.block(enemyId(x.uid))]: x.block });
    }
    return t;
  },
  // Where each card the page can name is (page.ts `Says`: a claim of what stays or leaves names `card:<uid>`): the
  // engine's piles, a card a module stands on its board apart from the spent.
  where: (o) => {
    if (o.screen.view !== "encounter") return {};
    const e = o.screen;
    const standing = new Set<number>((e.standing ?? []) as readonly number[]);
    const at: Record<string, string> = {};
    for (const c of e.hand) at[`card:${c.uid}`] = "hand";
    for (const c of e.discard) at[`card:${c.uid}`] = "discard";
    for (const c of e.exhausted) at[`card:${c.uid}`] = standing.has(c.uid as number) ? "board" : "exhausted";
    return at;
  },
  reach: ["hand"],
  // Each figure as the observation holds it: its statuses, and its intent's parts as the chips the screen draws them
  // with (a hit, a guard, a status by its id), or unread when hidden.
  figures: (o) => {
    if (o.screen.view !== "encounter") return [];
    const held = (s: Readonly<Record<string, number>>) => Object.fromEntries(Object.entries(s).filter(([, n]) => n !== 0));
    const e = o.screen;
    return [
      { figure: HERO, statuses: held(e.statuses), intent: null },
      ...e.enemies.map((x) => ({
        figure: enemyId(x.uid),
        statuses: { ...held(x.statuses), ...Object.fromEntries(countChips((o as Tried).counts ?? [], x.uid).map((c) => [c.glyph, c.n])) },
        intent: x.intentHidden === true ? { unread: true, chips: [] } : x.intent === null ? null : { unread: false, chips: heldMoves(x.intent, (o as Tried).ahead?.[0]?.also[x.uid]) },
      })),
    ];
  },
  pending: (o) => (o.screen.view === "encounter" ? (o.screen.pending?.choice ?? null) : null),
  // The scenes the run plays as it comes to a row of its map (core MapView.scenes), each with every line said in it.
  scenes: (o) => (o.run.map?.scenes ?? []).map((x) => ({ id: x.id, lines: x.panels.flatMap((p) => p.lines.map((l) => l.says)) })),
  // The step's cast (L78): on the player's turn the hero acts, on the enemies of the room; the pack's cases declare no
  // bystander. A game's names are those its screen draws: the hero, and each enemy by its kind's name.
  staging: (o) =>
    o.screen.view !== "encounter"
      ? null
      : { actor: "the hero", on: [...new Set(o.screen.enemies.map((e) => game.content.enemies[e.enemy as keyof typeof game.content.enemies]?.name ?? String(e.enemy)))], by: [] },
};

/** A fixed policy: in a fight the first card a play has, else the turn's end with nothing spent; a card taken; else the first legal action. */
function next(o: Observation): Action | null {
  const legal = o.legal;
  const play = legal.find((l) => l.action.t === "play");
  const end = legal.find((l) => l.action.t === "endTurn" && l.action.payload === "");
  const take = legal.find((l) => l.action.t === "takeCard");
  return (play ?? end ?? take ?? legal[0])?.action ?? null;
}

/** The game a frame's state plays under: the pack, or the pack under a variant (core `gameForRun`). */
const under = (variant: string | null): Game => (variant === null ? game : gameForRun(game, { tuning: variant }));

/** A new run's first state, under a variant when one is named (the run names it, as a save does). */
const firstState = (variant: string | null): GameState => newRun(game, { seed: seed(1), difficulty: "regular", ...(variant === null ? {} : { tuning: variant }) });

/** The state after one action, or null when the engine refuses it. */
function after(g: Game, s: GameState, a: Action): GameState | null {
  const r = step(g, s, a);
  return r.ok ? r.state : null;
}

/** A state with its encounter changed: a frame of a moment the pack's few cards never reach (a status, a choice). */
function withEncounter(s: GameState, change: (enc: EncounterState) => void): GameState {
  const out = structuredClone(s);
  if (out.screen.screen === "encounter") change(out.screen.enc);
  return out;
}

/**
 * A state as it stands once the player has gone on from the scenes it plays: the page under them. The core keeps a scene
 * until the next action; a frame of the page itself is drawn without it, and the scene has frames of its own.
 */
function pastScenes(s: GameState): GameState {
  if (s.run.map?.scenes === undefined) return s;
  const out = structuredClone(s);
  delete out.run.map!.scenes;
  return out;
}

/**
 * A state whose fight's hand holds `n` cards: the deck's, then copies of them past its size, every other pile empty. A
 * frame of a hand larger than the pack deals (the fan of a game whose hand is half its deck).
 */
export function withHand(s: GameState, n: number): GameState {
  const out = structuredClone(s);
  if (out.screen.screen !== "encounter") return out;
  const deck = out.run.deck as unknown as Record<number, { readonly uid: number }>;
  const all = Object.values(deck);
  const top = Math.max(...all.map((c) => c.uid));
  for (let i = 1; all.length + i <= n; i++) deck[top + i] = { ...all[i % all.length]!, uid: top + i };
  const piles = out.screen.enc.piles;
  piles.hand = Object.values(deck)
    .slice(0, n)
    .map((c) => ({ uid: c.uid as never, paired: false }));
  piles.unseen = [];
  piles.window = [];
  piles.discard = [];
  return out;
}

/** A tag for every frame of a page reached by an action of the run layer (`run:<kind>`), so a reader can find them. */
const kindTag = (o: Observation): string => (o.screen.view === "encounter" ? "page:fight" : `page:${o.screen.view}`);

/** A fight's encounter and its act (`case:<id>`, `act:<n>`), so the wiring check and a reader find it; none off a fight. */
const caseTags = (s: GameState): readonly string[] => (s.screen.screen === "encounter" ? [encounterTag(s.screen.enc.caseId), `act:${s.run.act}`] : []);

/** The first turn of an encounter, entered from a new run's first day as the run layer enters it; null when it ends as it starts. */
/** Whether a play takes health off a foe: a card with a target may only mark it. */
function hurts(at: GameState, key: string): boolean {
  const o = engine.observe(at) as Tried;
  return o.screen.view === "encounter" && o.screen.enemies.some((e) => (o.tries?.[key]?.[e.uid] ?? e.hp) < e.hp);
}

function atEncounter(variant: string | null, c: CaseDef): GameState | null {
  const state = structuredClone(pastScenes(firstState(variant)));
  startEncounter({ game: under(variant), state, log: createLog(false) }, { caseId: c.id, soured: false, street: c.street ? { act: state.run.act, day: 2 } : null });
  return state.screen.screen === "encounter" && state.screen.enc.outcome === null ? state : null;
}

/**
 * The frames: the title and its settings; then a seeded run played by the fixed policy, with the
 * first state of each page it meets (the fight, a card played, the deck, the reward, each row of the run layer, the
 * fight of two, of three, the ending), every off-duty cell of the run layer taken from its row (a rest, the Fence,
 * Study), and two fights changed to show what the pack never deals: statuses under the figures, a choice from the hand.
 * Under a variant (the graphics loop's `--variant`), every state is that variant's: its run names it, and each step and
 * observation is the variant's game's.
 */
function scripted(variant: string | null = null): readonly FrameRecord[] {
  const g = under(variant);
  const out: FrameRecord[] = [
    { id: "title", tags: [], save: null },
    { id: "title-settings", tags: ["drawer:settings"], save: null },
    // The credits page, for a game that credits what it takes (credits.ts).
    ...(CREDITS.length > 0 ? [{ id: "title-credits", tags: ["drawer:credits"], save: null }] : []),
  ];
  // The run's introduction over its first page, as a new run opens it, one frame of each of its screens in order (page.ts
  // INTRO_TAG and INTRO_SCREEN_TAG; the intro question reads the last).
  const first = firstState(variant);
  introScreens(INTRO).forEach((_, i) => out.push({ id: i === 0 ? "intro" : `intro-${i + 1}`, tags: [kindTag(observe(g, first)), INTRO_TAG, `${INTRO_SCREEN_TAG}:${i + 1}`], save: first }));
  const push = (id: string, s: GameState, tags: readonly string[] = []) => out.push({ id, tags: [kindTag(observe(g, s)), ...caseTags(s), ...tags], save: s });
  let s: GameState = firstState(variant);
  const seen = new Set<string>();
  let onRoad: GameState | null = null;
  // A relic offered (a harder fight's, a boss's, a prize's), once, and the page the run goes on to once it is taken.
  const relicFrames = (at: GameState) => {
    const o = observe(g, at);
    if (seen.has("reward-relic") || o.screen.view !== "reward" || o.screen.choice.choice === "card") return;
    seen.add("reward-relic");
    push("reward-relic", at);
    const take = o.legal.find((l) => l.action.t === "takeRelic");
    const t = take === undefined ? null : after(g, at, take.action);
    if (t !== null) push("relic-taken", pastScenes(t));
  };
  for (let i = 0; i < 600 && s.screen.screen !== "over"; i++) {
    // A scene the run plays as it comes to a row of its map, over the page the step left: a frame of each of its
    // pictures (`scene:<n>`, the pictures gone on from), the first time it plays; the page's own frames are past it.
    const scenes = observe(g, s).run.map?.scenes ?? [];
    const sceneId = scenes.map((x) => x.id).join("+");
    if (scenes.length > 0 && !seen.has(`scene:${sceneId}`)) {
      seen.add(`scene:${sceneId}`);
      const pictures = scenes.reduce((n, x) => n + x.panels.length, 0);
      for (let k = 0; k < pictures; k++) push(`scene-${sceneId}${k === 0 ? "" : `-${k + 1}`}`, s, [`${SCENE_TAG}:${k}`]);
    }
    s = pastScenes(s);
    const o = observe(g, s);
    const v = o.screen.view;
    if (o.screen.view === "encounter") {
      const enemies = o.screen.enemies.length;
      const id = enemies === 1 ? "fight" : `fight-${enemies}`;
      if (!seen.has(id)) {
        seen.add(id);
        push(id, s);
        if (enemies === 1) push("fight-deck", s, ["drawer:deck"]);
        // The act's map opened over a fight, as it opens from any page of a run on a map.
        if (enemies === 1 && o.run.map !== undefined) push("fight-map", s, ["drawer:map"]);
        // A hand of fifteen, fanned (ask T3-hand-fan: a hand of half the deck); its cards shown whole when pointed at,
        // focused or touched are the input specs' (packages/shell/gfx/input/hand.spec.ts).
        if (enemies === 1) push("fight-hand-15", withHand(s, 15));
        if (enemies === 2) {
          // Statuses under the figures: the classic four, on the hero and on each enemy.
          push("fight-statuses", withEncounter(s, (enc) => {
            enc.player.statuses = { ...enc.player.statuses, grit: 2 };
            enc.enemies.forEach((e, k) => (e.statuses = { ...e.statuses, exposed: 2 + k, bleeding: k === 0 ? 3 : 0, shaken: k === 1 ? 1 : 0 }));
          }));
          // A choice from the hand the engine waits on: one card to exhaust, or none.
          push("fight-choice", withEncounter(s, (enc) => void (enc.pending = { choice: { choice: "exhaustFromHand", remaining: 1 }, stack: [] })));
        }
      } else if (!seen.has("fight-played") && o.screen.hand.length < 5) {
        seen.add("fight-played");
        push("fight-played", s);
      }
    } else if (v === "board" && o.run.map !== undefined) {
      // A run on a map (core run/map.ts): the act's map from every stop the run stands on, the whole act travelled. At an
      // event the board is the event's page, on the day of the map before it, and has its own frame (below).
      if (eventOf({ obs: o as Tried, shown: null }) === null) push(`run-map-${o.run.act}-${o.run.day}`, s);
      // A prize stop on the way, taken aside once: its relic offered, and the run bar once it is taken.
      const kinds = game.content.map?.kinds ?? {};
      const prize = o.legal.find((l) => l.action.t === "travel" && kinds[o.run.map!.stops.find((x) => x.id === (l.action as { stop: string }).stop)?.kind ?? ""]?.does.does === "prize");
      const at = prize === undefined || seen.has("reward-relic") ? null : after(g, s, prize.action);
      if (at !== null) relicFrames(pastScenes(at));
      // Each event a stop on the way holds, once.
      for (const l of o.legal) {
        const there = l.action.t === "travel" ? after(g, s, l.action) : null;
        const id = there === null ? null : (eventOf({ obs: observe(g, pastScenes(there)) as Tried, shown: null })?.def.id ?? null);
        if (id === null || seen.has(`event-${id}`)) continue;
        seen.add(`event-${id}`);
        push(`event-${id}`, (onRoad = pastScenes(there!)));
      }
    } else if (v === "board") {
      // Each row of the run layer by what its cells hold; from the row of days off, each cell taken.
      const kinds = [...new Set(o.legal.map((l) => l.action.t))].sort().join("+");
      const id = `run-${kinds}`;
      if (!seen.has(id)) {
        seen.add(id);
        push(id, s);
        // Each day off once, from the first row that offers it: a run may meet days off on rows of other kinds.
        for (const what of ["rest", "fence", "study"] as const) {
          if (seen.has(what)) continue;
          const l = o.legal.find((x) => x.action.t === "offDuty" && x.action.what === what);
          const t = l === undefined ? null : after(g, s, l.action);
          if (t === null) continue;
          seen.add(what);
          if (what === "rest") push("rest", t, [`rest:${t.run.hp - s.run.hp}`]);
          else push(what, t);
        }
      }
    } else if (v === "reward" && o.screen.view === "reward" && o.screen.choice.choice !== "card") {
      relicFrames(s);
    } else if (!seen.has(v)) {
      seen.add(v);
      push(v, s);
    }
    const a = next(o);
    if (a === null) break;
    const t = after(g, s, a);
    if (t === null) break;
    s = t;
  }
  push("ending", s);
  // The events the policy never came by, each at a stop it did: every other one is met already.
  for (const e of onRoad === null ? [] : EVENTS.filter((x) => !seen.has(`event-${x.id}`))) {
    const at = structuredClone(onRoad!);
    Object.assign(at.run, { act: e.acts?.[0] ?? at.run.act, gold: Math.max(at.run.gold, 60) });
    at.run.mech = { ...at.run.mech, limit: { ...(at.run.mech?.["limit"] as object), met: EVENTS.filter((x) => x.id !== e.id).map((x) => ({ act: 0, stop: "", event: x.id })) } };
    push(`event-${e.id}`, at);
  }
  // Every encounter of the pack, by act: its first turn, entered from a new run, whether or not the fixed policy met it.
  // Its staging (page.ts STAGING_TAG): the turn's first blow, held where it lands (MOMENT_TAG), at each motion level; a
  // frame at rest shows nobody acting, so it is not asked who acts.
  const cases = Object.values(game.content.cases).sort((a, b) => a.act - b.act || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  for (const c of cases) {
    const at = atEncounter(variant, c);
    if (at === null) continue;
    push(`encounter-${c.id}`, at);
    const blow = observe(g, at).legal.find((l) => l.action.t === "play" && l.action.target !== null && hurts(at, l.key as string));
    if (blow !== undefined) for (const level of ["light", "off", "lively"]) push(`encounter-${c.id}-blow-${level}`, at, [STAGING_TAG, `${MOMENT_TAG}:${blow.key}`, `${MOTION_TAG}:${level}`]);
  }
  return out;
}

export const frames: FrameSource<Shape> = {
  scripted,
  vocabulary: [],
  // The shell opens a drawer (`drawer:<name>`) itself; `rest:<n>` opens the rest
  // page a rest of n opens; `scene:<n>` goes on from n pictures of the scenes the run plays.
  place: (tags, send) => {
    const rest = tags.find((t) => t.startsWith("rest:"));
    if (rest !== undefined) send({ kind: "local", msg: { t: "rested", heal: Number(rest.slice(5)) } });
    const scene = tags.find((t) => t.startsWith(`${SCENE_TAG}:`));
    for (let k = Number(scene?.slice(SCENE_TAG.length + 1) ?? 0); k > 0; k--) send({ kind: "local", msg: { t: "scene" } });
  },
};
