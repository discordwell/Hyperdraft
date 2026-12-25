
import type { Action, CaseDef, EncounterState, Game, GameState, Observation, PartView } from "../../../packages/core/src/index.ts";
import { cardUid, createLog, dealsOf, encounterKey, gameForRun, legalAction, newRun, observe, rngKeys, seed, startEncounter, stateUnder, step } from "../../../packages/core/src/index.ts";
import type { FactsTable, FrameRecord, FrameSource } from "../../../packages/shell/src/game.ts";
import { DEALS_TAG, INTRO_SCREEN_TAG, INTRO_TAG, MOMENT_TAG, MOTION_TAG, STAGING_TAG, encounterTag } from "../../../packages/shell/src/page.ts";
import { cuesOf, introScreens } from "../../../packages/shell/src/game.ts";
import { INTRO } from "./intro.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { game } from "../content/index.ts";
import { flameOf } from "../mechanics/wick.ts";
import { cardKey } from "../content/cards.ts";
import type { Shape } from "./engine.tsx";
import { behindCount } from "./behind.ts";
import { HERO, enemyId, marksOf, orChips, signsOf } from "./table.tsx";

const SCENE_TAG = "scene";

function heldChip(p: PartView, stopped: boolean): { readonly glyph: string; readonly n: number | null; readonly times: number } {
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
      return { glyph: "junk", n: stopped ? 0 : 1, times: 1 };
    case "mech":
      return { glyph: p.ev === "steal" ? "foe-thief" : "foe-asleep", n: null, times: 1 };
    default:
      return { glyph: "act", n: null, times: 1 };
  }
}

export const facts: FactsTable<Shape> = {
  // His wins in a row (2026-12-22): 8 words on the title, and 18 on an
  // ending with what beat Pip and the ways to another run.
  budgets: { title: 24, newRun: 30, run: 40, reward: 30, service: 40, rest: 20, ending: 30 },
  paid: (field, log) => {
    if (field !== "energy") return undefined;
    for (const cue of cuesOf(log)) {
      if (cue.t !== "event") continue;
      if (cue.event.e === "energy") return Math.max(0, -cue.event.delta);
      // What a card's words spend is no part of its cost.
      if (cue.event.e === "mech" && cue.event.ev === "spent") return 0;
    }
    return 0;
  },
  truth: (o) => {
    const t: Record<string, number> = { [valueField.hp(HERO)]: o.run.hp, [valueField.maxHp(HERO)]: o.run.maxHp, gold: o.run.gold, deck: o.owned.length, lantern: flameOf(o.lantern.lit) };
    const behind = behindCount(game, o);
    if (behind !== null) t["left-behind"] = behind;
    if (o.screen.view === "board") t["rest-heal"] = o.screen.restHeals;
    if (o.screen.view === "encounter") {
      const e = o.screen;
      Object.assign(t, {
        [valueField.block(HERO)]: e.block, energy: e.energy,
        draw: e.unseenCount + e.window.length, discard: e.discard.length, exhausted: e.exhausted.length,
        "next-turn": e.nextTurn.length,
      });
      if (e.pending !== null && e.pending.choice !== "scryPlace") t["choice-left"] = e.pending.remaining;
      for (const x of e.enemies) Object.assign(t, { [valueField.hp(enemyId(x.uid))]: x.hp, [valueField.maxHp(enemyId(x.uid))]: x.maxHp, [valueField.block(enemyId(x.uid))]: x.block });
    }
    return t;
  },
  where: (o) => {
    if (o.screen.view !== "encounter") return {};
    const e = o.screen;
    const standing = new Set<number>((e.standing ?? []) as readonly number[]);
    const at: Record<string, string> = {};
    for (const c of e.hand) at[`card:${c.uid}`] = "hand";
    for (const c of e.window) at[`card:${c.uid}`] = "draw";
    for (const c of e.habits) at[`card:${c.uid}`] = "habits";
    for (const c of e.discard) at[`card:${c.uid}`] = "discard";
    for (const c of e.exhausted) at[`card:${c.uid}`] = standing.has(c.uid as number) ? "board" : "exhausted";
    return at;
  },
  reach: ["hand"],
  figures: (o) => {
    if (o.screen.view !== "encounter") return [];
    const held = (s: Readonly<Record<string, number>>) => Object.fromEntries(Object.entries(s).filter(([, n]) => n !== 0));
    const e = o.screen;
    return [
      { figure: HERO, statuses: held(e.statuses), intent: null },
      ...e.enemies.map((x) => ({
        figure: enemyId(x.uid),
        statuses: { ...held(x.statuses), ...Object.fromEntries(signsOf(marksOf(o, x.uid as unknown as number), x.intentHidden === true ? null : x.intent).flatMap((k) => (k.n === null || k.n === 0 ? [] : [[`foe-${k.id}`, k.n]]))) },
        intent: x.intentHidden === true ? { unread: true, chips: [] } : x.intent === null ? null : {
          unread: false,
          chips: x.intent.hesitate ? [{ glyph: "hesitate", n: null, times: 1 }] : x.intent.nothing === "falls" ? [{ glyph: "goes-under", n: null, times: 1 }] : [...x.intent.parts.map(p => heldChip(p, x.intent!.nothing !== null)), ...orChips(marksOf(o, x.uid as unknown as number), x.intent).map(({ glyph, n, times }) => ({ glyph, n, times }))],
        },
      })),
    ];
  },
  pending: (o) => (o.screen.view === "encounter" ? (o.screen.pending?.choice ?? null) : null),
  scenes: (o) => (o.run.map?.scenes ?? []).map((x) => ({ id: x.id, lines: x.panels.flatMap((p) => p.lines.map((l) => l.says)) })),
  staging: (o) =>
    o.screen.view !== "encounter"
      ? null
      : { actor: "Pip", on: [...new Set(o.screen.enemies.map((e) => game.content.enemies[e.enemy as keyof typeof game.content.enemies]?.name ?? String(e.enemy)))], by: [] },
};

function next(o: Observation): Action | null {
  const legal = o.legal;
  const play = legal.find((l) => l.action.t === "play");
  const end = legal.find((l) => l.action.t === "endTurn" && l.action.payload === "");
  const take = legal.find((l) => l.action.t === "takeCard");
  return (play ?? end ?? take ?? legal[0])?.action ?? null;
}

const under = (variant: string | null): Game => (variant === null ? game : gameForRun(game, { tuning: variant }));

const firstState = (variant: string | null): GameState => newRun(game, { seed: seed(1), difficulty: "regular", ...(variant === null ? {} : { tuning: variant }) });

function after(g: Game, s: GameState, a: Action): GameState | null {
  const r = step(g, s, a);
  return r.ok ? r.state : null;
}

function withEncounter(s: GameState, change: (enc: EncounterState) => void): GameState {
  const out = structuredClone(s);
  if (out.screen.screen === "encounter") change(out.screen.enc);
  return out;
}

function pastScenes(s: GameState): GameState {
  if (s.run.map?.scenes === undefined) return s;
  const out = structuredClone(s);
  delete out.run.map!.scenes;
  return out;
}

function withHand(s: GameState, n: number): GameState {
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

const kindTag = (o: Observation): string => (o.screen.view === "encounter" ? "page:fight" : `page:${o.screen.view}`);

const caseTags = (s: GameState): readonly string[] => (s.screen.screen === "encounter" ? [encounterTag(s.screen.enc.caseId), `act:${s.run.act}`] : []);

function atEncounter(variant: string | null, c: CaseDef): GameState | null {
  const state = structuredClone(pastScenes(firstState(variant)));
  startEncounter({ game: under(variant), state, log: createLog(false) }, { caseId: c.id, soured: false, street: c.street ? { act: state.run.act, day: 2 } : null });
  return state.screen.screen === "encounter" && state.screen.enc.outcome === null ? state : null;
}

/** Both choices a play can stop for, a line set for next turn, the wick alight and a foe's move lost, each by real cards. */
function choiceFrames(g: Game, push: (id: string, s: GameState) => void) {
  const coldOpen = g.content.acts[0].coldOpens[0]!;
  const shuffle = rngKeys.shuffle(encounterKey(coldOpen, null), 1);
  const play = (s: GameState, key: string) => {
    const entry = legalAction(g, s, key);
    const result = entry && after(g, s, entry.action);
    if (!result) throw new Error(`Mothlight frame could not take ${key}`);
    return result;
  };
  /** The first fight, drawing `cards` in this order, with no lantern to change the count. */
  const fightWith = (cards: readonly string[]) => {
    const state = play(newRun(g, {
      seed: seed(1), difficulty: "hard",
      deck: cards.map(key => ({ card: cardKey(key), upgraded: false })),
      forced: { [shuffle]: { forced: "order", uids: cards.map((_, i) => cardUid(i + 1)) } },
    }), "leaveRelic");
    startEncounter({ game: g, state, log: createLog(false) }, { caseId: coldOpen, soured: false, street: null });
    return state;
  };
  const fight = fightWith(["anchor", "dusk", "kiln", "soundings", "soot", "fold", "shellback", "beam", "wake", "dust"]);
  const choose = play(fight, "play:3");
  push("fight-choice", choose);
  push("fight-exhausted", play(play(choose, "chooseCard:5"), "doneChoosing"));
  const top = play(fight, "play:4");
  push("fight-topdeck", top);
  push("fight-draw", play(top, "chooseCard:6"));
  push("fight-effects", play(play(fight, "play:1"), "play:2"));
  push("fight-wick", ["play:1", "endTurn:", "play:6", "play:7"].reduce(play, fightWith(["anchor", "soot", "soot", "soot", "soot", "third", "dust", "soot", "soot", "soot"])));
  push("fight-hesitate", play(fightWith(["hush", "fold", "beam", "wake", "dust", "soot"]), "play:1:e1"));
}

/** A cove as someone hurt comes to it, with gold for its bed and without. The walk below meets one only where its cards lead it. */
function coveFrames(g: Game, push: (id: string, s: GameState) => void) {
  const s = after(g, newRun(g, { seed: seed(1), difficulty: "hard" }), { t: "leaveRelic" })!;
  const map = s.run.map!;
  const cove = map.stops.find((x) => x.kind === "cove")!;
  for (const [id, gold] of [["cove", 200], ["cove-poor", 20]] as const) {
    push(id, { ...s, run: { ...s.run, hp: 30, gold, day: cove.row + 1, map: { ...map, at: cove.id, taken: [cove.id] } } });
  }
}

/** A shop as a full purse comes to it. The walk below met one until the charts dealt other fights (2026-12-23). */
function shopFrame(g: Game, push: (id: string, s: GameState) => void) {
  const s = after(g, newRun(g, { seed: seed(1), difficulty: "hard" }), { t: "leaveRelic" })!;
  const map = s.run.map!, shop = map.stops.find((x) => x.kind === "shop")!, before = map.stops.find((x) => x.to.includes(shop.id))!;
  const near = { ...s, run: { ...s.run, gold: 40, day: before.row + 2, map: { ...map, at: before.id, taken: [before.id] } } };
  const go = observe(g, near).legal.find((l) => l.action.t === "travel" && l.key.endsWith(`:${shop.id}`));
  const there = go === undefined ? null : after(g, near, go.action);
  if (there?.screen.screen !== "fence") throw new Error("no way to the shop");
  push("fence", there);
}

function scripted(variant: string | null = null): readonly FrameRecord[] {
  const g = under(variant);
  const out: FrameRecord[] = [
    { id: "title", tags: [], save: null },
    { id: "title-settings", tags: ["drawer:settings"], save: null },
  ];
  const first = firstState(variant);
  introScreens(INTRO).forEach((_, i) => out.push({ id: i === 0 ? "intro" : `intro-${i + 1}`, tags: [kindTag(observe(g, first)), INTRO_TAG, `${INTRO_SCREEN_TAG}:${i + 1}`], save: first }));
  const push = (id: string, s: GameState, tags: readonly string[] = []) => out.push({ id, tags: [kindTag(observe(g, s)), ...caseTags(s), ...tags], save: s });
  let s: GameState = firstState(variant);
  const seen = new Set<string>(["fence"]);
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
        if (enemies === 1) push("fight-hand-15", withHand(s, 15));
        if (enemies === 2) {
          push("fight-statuses", withEncounter(s, (enc) => {
            enc.player.statuses = { ...enc.player.statuses, grit: 2 };
            enc.enemies.forEach((e, k) => (e.statuses = { ...e.statuses, exposed: 2 + k, bleeding: k === 0 ? 3 : 0, shaken: k === 1 ? 1 : 0 }));
          }));
        }
      } else if (!seen.has("fight-played") && o.screen.hand.length < 5) {
        seen.add("fight-played");
        push("fight-played", s);
      }
    } else if (v === "board" && o.run.map !== undefined) {
      const chart = `run-map-${o.run.act}-${o.run.day}`;
      // A stop that asks something first, and a cove, are pages of their day too.
      const pages = out.filter((f) => f.id === chart || f.id.startsWith(`${chart}+`)).length;
      push(pages === 0 ? chart : `${chart}+${pages}`, s);
      const kinds = game.content.map?.kinds ?? {};
      const prize = o.legal.find((l) => l.action.t === "travel" && kinds[o.run.map!.stops.find((x) => x.id === (l.action as { stop: string }).stop)?.kind ?? ""]?.does.does === "prize");
      const at = prize === undefined || seen.has("reward-relic") ? null : after(g, s, prize.action);
      if (at !== null) relicFrames(pastScenes(at));
    } else if (v === "board") {
      const kinds = [...new Set(o.legal.map((l) => l.action.t))].sort().join("+");
      const id = `run-${kinds}`;
      if (!seen.has(id)) {
        seen.add(id);
        push(id, s);
        for (const what of ["rest", "fence", "study"] as const) {
          const l = o.legal.find((x) => x.action.t === "offDuty" && x.action.what === what);
          const t = l === undefined ? null : after(g, s, l.action);
          if (t === null) continue;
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
  // The deals (skin/deals.tsx) as a player who has won on Hard meets them: on their own page, over a run won with none, in a
  // fight under one, and on the last page of a run lost with one.
  const [deal] = dealsOf(game);
  if (deal !== undefined) {
    out.push({ id: "new-run-deals", tags: ["page:newRun", DEALS_TAG], save: null });
    const over = (result: "won" | "lost", tuning: string | null): GameState => ({ ...stateUnder(game, s, tuning, "hard"), screen: { ...(s.screen as Extract<GameState["screen"], { screen: "over" }>), result } });
    if (s.screen.screen === "over") {
      push("ending-won-deals", over("won", null), [DEALS_TAG]);
      push("ending-lost-deal", over("lost", deal.tuning));
    }
    const first = out.find((f) => f.id === "fight")?.save;
    if (first !== undefined && first !== null) push("fight-deal", stateUnder(game, first as GameState, deal.tuning, "hard"));
  }
  coveFrames(g, push);
  shopFrame(g, push);
  choiceFrames(g, push);
  const cases = Object.values(game.content.cases).sort((a, b) => a.act - b.act || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  for (const c of cases) {
    const at = atEncounter(variant, c);
    if (at === null) continue;
    push(`encounter-${c.id}`, at);
    const blow = observe(g, at).legal.find((l) => l.action.t === "play" && l.action.target !== null);
    if (blow !== undefined) for (const level of ["light", "off", "lively"]) push(`encounter-${c.id}-blow-${level}`, at, [STAGING_TAG, `${MOMENT_TAG}:${blow.key}`, `${MOTION_TAG}:${level}`]);
  }
  return out;
}

export const frames: FrameSource<Shape> = {
  scripted,
  vocabulary: [],
  place: (tags, send) => {
    const rest = tags.find((t) => t.startsWith("rest:"));
    if (rest !== undefined) send({ kind: "local", msg: { t: "rested", heal: Number(rest.slice(5)) } });
    const scene = tags.find((t) => t.startsWith(`${SCENE_TAG}:`));
    for (let k = Number(scene?.slice(SCENE_TAG.length + 1) ?? 0); k > 0; k--) send({ kind: "local", msg: { t: "scene" } });
  },
};
