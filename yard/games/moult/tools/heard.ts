/// <reference lib="dom" />
// What sounds, beside what moves, to the millisecond: every fight of an act fought until each beast in it has struck, been
// hit and gone down, and each step's cues laid out as the page lays them, with the stage's own times (its blows, its
// falls, her moult) and each sound's own loudest moment. A line with a "!" is one to look into:
//   silent   a blow lands, or a beast meets the ground, and no sound of it is at its loudest within 90 ms
//   twice    the same sound begins twice within 50 ms
//   crowd    more than six sounds begin within 40 ms
//   the page counts wrong: the log does not say something that changed (every replay must end where the rules did)
//   (page)   a sound the page was asked for and did not play
//
//   node games/moult/tools/heard.ts [--acts 2,3] [--fights a2_men,a3_loy] [--turns 7] [--brief] [--moults]
//   node games/moult/tools/pages.mjs --with heard.ts --page --fights a2_men,a2_nine       in the page, as it plays
//   node games/moult/tools/pages.mjs --with heard.ts --page --music                       what plays from an act's first page on
//
// --moults: four moults in one turn, one after another. --brief: only the lines with a "!", and what each beast has.

import { parseArgs } from "node:util";
import { join } from "node:path";
import { no3d } from "../../../loops/no-3d.ts";
import { openUp } from "../../../loops/page-up.ts";
import type { Page } from "../../../loops/whole.ts";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cardId, createLog, legalAction, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { launch } from "../../../packages/shell/gfx/browser.ts";
import { serve } from "../../../packages/shell/gfx/serve.ts";
import { loadShellClient } from "../../../packages/shell/node/load.ts";
import { takeSeed } from "../../../packages/shell/src/audio/synth.ts";
import type { CueTable, Engine, GameShape } from "../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../packages/shell/src/stage/timeline.ts";
import { RATE, Take } from "../client/audio/matter.ts";
import { MADE } from "../client/audio/table.ts";
import type { SoundName } from "../client/audio/table.ts";
import { beastOf } from "../client/stage/beasts.ts";
import { lead } from "../client/stage/blows.ts";
import { CATCH_MS, MOULT, cardBlow, moveBlow, readMove } from "../client/stage/told.ts";
import { game } from "../content/index.ts";
import { fumble } from "../players/blind.ts";

const { values: v } = parseArgs({ options: { acts: { type: "string", default: "2,3" }, fights: { type: "string" }, turns: { type: "string", default: "7" }, brief: { type: "boolean", default: false }, moults: { type: "boolean", default: false }, page: { type: "boolean", default: false }, music: { type: "boolean", default: false }, site: { type: "string" } } });

// ---- the sounds -----------------------------------------------------------------------------------------------------

const loudest = new Map<string, number>();
/** When a sound is first nearly at its loudest, ms. */
function knock(name: string): number {
  const had = loudest.get(name);
  if (had !== undefined) return had;
  const m = MADE[name as SoundName], t = new Take(m.ms / 1000, takeSeed(`moult/${name}`, 0), RATE);
  m.draw(t);
  t.press();
  const hop = RATE / 100, e = Array.from({ length: Math.floor(t.x.length / hop) }, (_, i) => t.x.subarray(i * hop, (i + 1) * hop).reduce((s, x) => s + x * x, 0));
  const most = Math.max(...e), at = 10 * e.findIndex((x) => x > 0.5 * most);
  loudest.set(name, at);
  return at;
}

// ---- a step, laid out -----------------------------------------------------------------------------------------------

type Beat = { readonly beat: string; readonly who?: string | null; readonly move?: string; readonly sound?: string; readonly after?: number; readonly rate?: number; readonly gain?: number; readonly amount?: number; readonly how?: string; readonly n?: number };
type Laid = { readonly beats: readonly Beat[]; readonly at: number };
/** `lands`: something meets something, and is heard to. */
type Row = { readonly t: number; readonly seen?: string; readonly lands?: boolean; readonly sound?: string; readonly loud?: number; readonly gain?: number };

/** What a step's cues show and sound, in order of time. `foes`: who is who as it begins. */
function rowsOf(cues: readonly Laid[], foes: ReadonlyMap<string, string>): Row[] {
  const rows: Row[] = [], now = new Map(foes), fell = new Set<string>();
  const name = (who: string | null | undefined): string => (who == null ? "?" : who === "player" ? "she" : `${now.get(who) ?? who}`);
  for (const { beats, at } of cues) for (const b of beats) {
    if (b.beat === "sound") {
      const rate = b.rate ?? 1, t = at + (b.after ?? 0);
      rows.push({ t, sound: b.sound!, loud: t + knock(b.sound!) / rate, gain: b.gain ?? 0 });
    } else if (b.beat === "hit") rows.push({ t: at, seen: `${name(b.who)} is hit, ${b.amount}`, lands: true });
    else if (b.beat === "arrive") rows.push({ t: at, seen: `a ${b.who} comes in` });
    else if (b.beat === "defeat" || (b.beat === "own" && (b.move === "falls" || b.move === "ends"))) {
      // The blow it falls to holds both still, and then it goes, before its own cue.
      if (fell.has(b.who!)) continue;
      fell.add(b.who!);
      const id = now.get(b.who!), f = id === undefined ? undefined : beastOf(id).falls, t = at + (b.beat === "own" && b.move === "ends" ? CATCH_MS + (b.n ?? 0) : 0);
      rows.push({ t, seen: b.how === "flee" ? `${name(b.who)} goes` : `${name(b.who)} begins to fall` });
      if (f !== undefined && b.how !== "flee") rows.push({ t: t + f.ms * f.lands, seen: `${name(b.who)} is down`, lands: id !== "loy" });
    } else if (b.beat === "own") {
      const m = b.move!, act = readMove(m);
      if (act !== null) {
        const blow = moveBlow(act);
        rows.push({ t: at, seen: `${act.foe} begins: ${act.move}` });
        if (blow.mark !== "none") rows.push({ t: at + lead(blow), seen: `${act.foe}: ${act.move} is there` });
      } else if (m.startsWith("blow:")) rows.push({ t: at, seen: `she begins: ${m.slice(5)}` }, { t: at + lead(cardBlow(m.slice(5))), seen: `${m.slice(5)} is there` });
      else if (m === "moult" || m === "moult.first") {
        const k = m === "moult" ? MOULT.again : MOULT.first;
        rows.push({ t: at, seen: m }, { t: at + k.splits, seen: "it splits" }, { t: at + k.out, seen: "she is out" }, { t: at + k.home + 60, seen: "her cast lands", lands: true });
      } else if (m.startsWith("becomes:")) {
        const id = m.slice(8), was = now.get(b.who!) ?? "";
        rows.push({ t: at, seen: `${was} breaks: ${id}` });
        // The shell he was in stands there, leaning, till she ends her turn.
        if (was === "loy_open") rows.push({ t: at + beastOf(was).falls.ms * beastOf(was).falls.lands, seen: `${was} is down`, lands: true });
        now.set(b.who!, id);
      } else {
        if (m.startsWith("puts:")) now.set(b.who!, m.slice(5));
        if (m !== "last") rows.push({ t: at, seen: `${name(b.who)}: ${m}` });
      }
    }
  }
  return rows.sort((p, q) => p.t - q.t);
}

type Fault = { readonly t: number; readonly says: string };
function faultsOf(rows: readonly Row[]): Fault[] {
  const out: Fault[] = [], heard = rows.filter((r) => r.sound !== undefined);
  for (const r of rows) if (r.lands === true && !heard.some((h) => Math.abs(h.loud! - r.t) <= 90 && h.gain! > -8)) out.push({ t: r.t, says: `silent: ${r.seen}` });
  for (const [i, h] of heard.entries()) {
    if (heard.slice(0, i).some((x) => x.sound === h.sound && Math.abs(x.t - h.t) < 50)) out.push({ t: h.t, says: `twice: ${h.sound}` });
    if (heard.filter((x) => x.t >= h.t && x.t < h.t + 40).length > 6 && !(i > 0 && h.t - heard[i - 1]!.t < 40)) out.push({ t: h.t, says: `crowd: ${heard.filter((x) => x.t >= h.t && x.t < h.t + 40).map((x) => x.sound).join(" ")}` });
  }
  return out;
}

// ---- the fights -----------------------------------------------------------------------------------------------------

type Client = { readonly engine: Engine<GameShape>; readonly cues: CueTable<GameShape> };
const client = (await loadShellClient(readManifest("moult"))) as unknown as Client;
const CARDS = ["cut", "cut", "cut", "crusher", "plate", "plate", "plate", "plate", "plate"];
const foesOf = (s: GameState): Map<string, string> => new Map((s.screen.screen === "encounter" ? s.screen.enc.enemies : []).map((e) => [`e${e.uid}`, e.enemy as string]));

function fightOf(caseId: string, cards: readonly string[] = CARDS): GameState {
  const state = structuredClone(newRun(game, { seed: seed(7), difficulty: "regular" })), one = Object.values(state.run.deck)[0]!, act = game.content.cases[caseId as never]!.act;
  Object.assign(state.run, { act, hp: 400, maxHp: 400, deck: Object.fromEntries(cards.map((c, i) => [100 + i, { ...one, uid: 100 + i, card: cardId(c) }])) });
  if (state.run.map?.scenes) delete (state.run.map as { scenes?: unknown }).scenes;
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId as never, soured: false, street: null });
  return state;
}

/** One blow a turn, a moult now and then, and no more health than one blow takes once a beast has shown what it does. */
function nextOf(state: GameState, turns: number, done: Set<string>): string {
  if (state.screen.screen !== "encounter") return "done";
  const { enc } = state.screen, turn = `${enc.turn}`;
  state.run.hp = state.run.maxHp;
  if (enc.turn >= turns) for (const e of enc.enemies) Object.assign(e, { hp: Math.min(e.hp, 1), block: 0 });
  const legal = observe(game, state).legal;
  const play = (type: string) => legal.find(({ action: a }) => a.t === "play" && game.content.cards[state.run.deck[a.card]!.card]?.type === type)?.key;
  const once = (what: string, key: string | undefined): string | undefined => { if (key === undefined || done.has(what + turn)) return undefined; done.add(what + turn); return key; };
  const must = legal.find((l) => l.action.t !== "play" && l.action.t !== "endTurn" && l.action.t !== "mech")?.key;
  if (!legal.some((l) => l.action.t === "endTurn")) return must ?? fumble(game, state, observe(game, state), () => 0);
  return (enc.turn >= turns ? play("attack") : undefined) ?? once("hits", play("attack")) ?? (enc.turn % 3 === 2 ? once("moults", legal.find((l) => l.key.startsWith("mech:") && l.key.includes("moult"))?.key) : once("plates", play("skill"))) ?? "endTurn:";
}

const shows = (rows: readonly Row[], faults: readonly Fault[]): string => {
  const line = (r: Row): string => `${String(Math.round(r.t)).padStart(7)}  ${(r.seen ?? "").padEnd(46)}${r.sound === undefined ? "" : `${r.sound}${r.gain! < 0 ? ` ${r.gain!.toFixed(0)} dB` : ""}${r.loud! - r.t > 30 ? `, loudest at ${Math.round(r.loud!)}` : ""}`}`;
  return [...rows.map((r) => [r.t, line(r)] as const), ...faults.map((f) => [f.t + 0.5, `${String(Math.round(f.t)).padStart(7)}! ${f.says}`] as const)].sort((p, q) => p[0] - q[0]).map(([, l]) => l).join("\n");
};

function lay(before: GameState, key: string): { readonly after: GameState; readonly cues: readonly Laid[]; readonly wrong: string | null } {
  const e = client.engine, r = e.step(before as never, key as never);
  if (!r.ok) throw new Error(`${key}: refused`);
  const from = e.observe(before as never), to = e.observe(r.state);
  const laid = layoutReplay(e.present(before as never), { shown: e.shown(r.log, from, to), panels: [] }, { engine: e, cues: client.cues, obs: to, before: from, timing: { level: "lively", reach: () => 0, going: () => null } }, "normal");
  const wrong = laid.cues.length === 0 ? null : e.differ(laid.cues.at(-1)!.view, e.present(r.state));
  return { after: r.state as unknown as GameState, cues: laid.cues as unknown as readonly Laid[], wrong };
}

const fights = v.fights?.split(",") ?? (Object.values(game.content.cases) as { readonly id: string; readonly act: number }[]).filter((c) => v.acts.split(",").includes(String(c.act))).map((c) => c.id as string);
let wrong = 0;
const heardOf = new Map<string, Set<string>>();

/** Four moults in one turn: Shell put on by hand before each, since how she comes by it is not what is asked. */
function moulting(): readonly (readonly [GameState, string])[] {
  let state = fightOf("a2_men", CARDS.map(() => "already"));
  const out: (readonly [GameState, string])[] = [];
  for (let i = 0; i < 4 && state.screen.screen === "encounter"; i++) {
    Object.assign(state.screen.enc.player, { block: 14, energy: 9 });
    // Every other one past the turn's own, which costs her health.
    if (i % 2 === 0) Object.assign((state.screen.enc.mech as unknown as { readonly moult: object }).moult, { own: 0 });
    const key = observe(game, state).legal.find((l) => l.key.startsWith("mech:") && l.key.includes("moult"))?.key;
    if (key === undefined) break;
    out.push([state, key]);
    const went = step(game, state, legalAction(game, state, key as never)!.action);
    if (!went.ok) break;
    state = went.state;
  }
  return out;
}

if (!v.page) {
  if (v.moults) {
    // One after another as fast as the page takes them: the next is pressed as the one before has been played.
    let from = 0;
    const rows: Row[] = [];
    for (const [state, key] of moulting()) {
      const { cues } = lay(state, key), mine = rowsOf(cues, foesOf(state));
      rows.push(...mine.map((r) => ({ ...r, t: r.t + from, ...(r.loud === undefined ? {} : { loud: r.loud + from }) })));
      from += Math.max(...cues.map((c) => c.at + (c as unknown as { dur: number }).dur));
    }
    rows.sort((p, q) => p.t - q.t);
    console.log(shows(rows, faultsOf(rows)));
    process.exit(0);
  }
  for (const id of fights) {
    let state = fightOf(id);
    const done = new Set<string>();
    console.log(`\n== ${id}`);
    for (let k = 0; k < 160; k++) {
      const key = nextOf(state, Number(v.turns), done);
      if (key === "done") break;
      const { after, cues, wrong: page } = lay(state, key), rows = rowsOf(cues, foesOf(state)), faults = [...faultsOf(rows), ...(page === null ? [] : [{ t: 0, says: `the page counts wrong: ${page}` }])];
      wrong += faults.length;
      for (const e of foesOf(state).values()) heardOf.set(e, heardOf.get(e) ?? new Set());
      if (!v.brief || faults.length > 0) console.log(`-- ${key}\n${v.brief ? faults.map((f) => `${String(Math.round(f.t)).padStart(7)}! ${f.says}`).join("\n") : shows(rows, faults)}`);
      state = after;
    }
  }
  console.log(`\n${fights.length} fights, ${wrong} lines to look into`);
  process.exit(wrong > 0 ? 1 : 0);
}

// ---- in the page ----------------------------------------------------------------------------------------------------

const server = await serve(0, v.site ?? join(import.meta.dirname, "../../../packages/shell/dist/moult")), browser = await launch();
type Heard = { readonly log: readonly { readonly sound: string; readonly outcome: string }[]; readonly beds: readonly { readonly id: string; readonly playing: boolean }[]; readonly errors: readonly string[]; readonly context: string };
const y = <T>(page: Page, body: string, arg: unknown = null): Promise<T> => page.evaluate(`(async (arg) => { const y = window.__yard; ${body} })(${JSON.stringify(arg)})`) as Promise<T>;
async function opened(): Promise<Page> {
  const page = (await (await browser.newContext({ viewport: { width: 1728, height: 934 } })).newPage()) as unknown as Page;
  await page.addInitScript(no3d);
  await openUp(page as never, `${server.url}index.html?hooks=1`, 90_000);
  // Sound begins with a press.
  await page.mouse.click(5, 500);
  return page;
}
const playing = async (page: Page): Promise<string> => (await y<Heard>(page, "return y.audio();")).beds.filter((b) => b.playing).map((b) => b.id).join(" + ");

if (v.music) {
  // To the last action of each act by the rules, and that one in the page.
  let state = structuredClone(newRun(game, { seed: seed(3), difficulty: "regular" })) as GameState;
  const page = await opened();
  await page.waitForTimeout(6000);
  console.log(`the title: ${await playing(page)}`);
  await y(page, "await y.loadSave(arg);", state);
  for (const act of [1, 2, 3]) {
    if (act > 1) {
      for (let k = 0; k < 4000 && state.run.act < act; k++) {
        const o = observe(game, state);
        if (state.screen.screen === "encounter") { state.run.hp = state.run.maxHp; for (const e of state.screen.enc.enemies) Object.assign(e, { hp: 1, block: 0 }); }
        const blow = o.legal.find(({ action: a }) => a.t === "play" && a.target !== null && game.content.cards[state.run.deck[a.card]!.card]?.type === "attack");
        const key = state.screen.screen === "encounter" ? (blow?.key ?? fumble(game, state, o, () => 0)) : (o.legal.find((l) => l.action.t === "leaveFence") ?? o.legal[0]!).key;
        const went = step(game, state, legalAction(game, state, key as never)!.action);
        if (!went.ok) throw new Error(`${key}: ${went.rejected.reason}`);
        if (went.state.run.act >= act) {
          // As long on the page before it as she takes to choose a card.
          await y(page, "await y.loadSave(arg);", state);
          await page.waitForTimeout(9000);
          console.log(`act ${act - 1}, its last page: ${await playing(page)}`);
          void y(page, "void y.act(arg);", key);
        }
        state = went.state;
      }
    }
    const from = performance.now();
    let was = "";
    while (performance.now() - from < 12_000) {
      const now = await playing(page), kind = await page.evaluate(() => `${document.body.getAttribute("data-page-kind")}${document.body.getAttribute("data-page-over") ?? ""}`);
      if (now !== was) console.log(`act ${act}, ${((performance.now() - from) / 1000).toFixed(1)} s, ${kind}: ${now || "nothing"}`);
      was = now;
      await page.waitForTimeout(200);
    }
  }
} else {
  const page = await opened();
  const drive = async (state: GameState, key: string, load: boolean): Promise<void> => {
    if (load) { await y(page, "await y.loadSave(arg);", state); await page.waitForTimeout(700); }
    const n = await y<number>(page, "y.audio(); return y.cues().length;");
    const did = await y<{ readonly ok: boolean; readonly reason?: string }>(page, "return y.act(arg);", key);
    if (!did.ok) throw new Error(`${key}: ${did.reason}`);
    const cues = await y<Laid[]>(page, "return y.cues().slice(arg);", n), heard = await y<Heard>(page, "return y.audio();");
    const rows = rowsOf(cues, foesOf(state)), faults = [...faultsOf(rows), ...heard.log.filter((l) => l.outcome !== "played").map((l) => ({ t: 0, says: `the page did not play ${l.sound}: ${l.outcome}` })), ...heard.errors.map((x) => ({ t: 0, says: x }))];
    wrong += faults.length;
    console.log(`-- ${key}   [${heard.beds.map((b) => b.id).join(" + ")}]\n${v.brief ? faults.map((f) => `${Math.round(f.t)}! ${f.says}`).join("\n") : shows(rows, faults)}`);
  };
  if (v.moults) for (const [state, key] of moulting()) await drive(state, key, true);
  else for (const id of fights) {
    let state = fightOf(id), load = true;
    const done = new Set<string>();
    console.log(`\n== ${id}`);
    for (let k = 0; k < 160; k++) {
      const was = JSON.stringify(state), key = nextOf(state, Number(v.turns), done);
      if (key === "done") break;
      await drive(state, key, load || JSON.stringify(state) !== was);
      state = lay(state, key).after;
      load = false;
    }
  }
  console.log(`\n${wrong} lines to look into`);
}
await browser.close();
server.close();
process.exit(wrong > 0 ? 1 : 0);
