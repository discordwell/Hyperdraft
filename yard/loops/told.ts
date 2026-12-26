// `node loops/told.ts --game ID`: does the interface tell what the page tells? Some forty states of the game are chosen
// (told-states.ts), the page is opened on each and read with all its explanations (told-page.ts), the session's own
// command line is asked about the same state (told-text.ts), and what the one says and the other lacks is written down
// both ways (told-match.ts), the same gap once with how many states show it. Language models judge a game by what its
// interface tells them (docs/yard/players/README.md), so a rule it leaves out is a run lost for nothing. Run it when a
// game's page or its words have changed much. It advises, and holds nothing back.
//
//   node loops/told.ts --game ID [--out FILE] [--states N] [--text TREE] [--again] [--plant FILE] [--told FILE] [--every FILE] [--pages N]
//
//   --text TREE    the session of another checkout beside this page: an older one, to see its faults found
//   --again        reads the page and the text anew where this build was read before
//   --every FILE   every sentence that is lacking, under its finding: the report shows the first few of each
//   --told FILE    what was taken as told, both ways, each with the line it was found in, the weakest first: for whoever checks the matching
//   --plant FILE   sentences put into the page's side, a line each, to see them found (what was planted is said)
//
// Exits 1 where part of the page could not be read, and 0 otherwise, whatever it found.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../packages/client/gfx/browser.ts";
import { readManifest } from "../packages/core/node/manifest.ts";
import { wordsOf } from "../packages/core/src/index.ts";
import { serve } from "../packages/shell/gfx/serve.ts";
import { coreIn } from "./heads.ts";
import { reportOf } from "./told-report.ts";
import type { Report, StateRead } from "./told-report.ts";
import { appHooks } from "./told-app.ts";
import { type BoardRead, boardPage, readBoard, withBoard } from "./told-board.ts";
import { type PageRead, Seen, readPage, toldPage } from "./told-page.ts";
import { silentActs } from "./told-silent.ts";
import { atHand } from "./told-states.ts";
import { readWindow } from "./told-window.ts";
import { Interface, OwnInterface, triedLines } from "./told-text.ts";
import type { E } from "./own-player.ts";
import { openPage } from "./touch-state.ts";
import type { Page } from "./whole.ts";

const { values: v } = parseArgs({ options: { game: { type: "string" }, out: { type: "string" }, states: { type: "string", default: "50" }, text: { type: "string" }, again: { type: "boolean", default: false }, plant: { type: "string" }, pages: { type: "string", default: "2" }, told: { type: "string" }, every: { type: "string" } } });
if (v.game === undefined) throw new Error("usage: node loops/told.ts --game ID [--out FILE] [--states N] [--text TREE] [--again] [--plant FILE]");
const m = readManifest(v.game);
const say = (s: string): void => console.error(`told: ${s}`);
const t0 = performance.now();
const since = (): string => `${Math.round((performance.now() - t0) / 1000)} s`;

const most = Number(v.states);
const { dist, build, kept, pack, app, e, stands, runs, won, missing } = await atHand(m, most, say);
say(`${stands.length} states out of ${runs} runs (${since()})`);

// The text first: it takes seconds, and a game whose session does not start says so before a browser is opened.
const asked = { tree: v.text ?? m.root, at: join(kept, v.text === undefined ? "sessions" : "sessions-other"), id: m.id };
const text = m.rules === "own" ? null : new Interface({ ...asked, game: pack });
const own = m.rules === "own" ? new OwnInterface(asked) : null;
const coreAt = (i: number) => coreIn(e, stands[i]!.state);
const show = (i: number): Promise<string> => {
  const core = coreAt(i), s = stands[i]!;
  return own !== null ? own.show(name(i), e.pack === undefined ? s.state : e.pack.state(s.state), s.seed, s.keys ?? []) : text!.show(name(i), core!);
};
const name = (i: number): string => `a${i.toString(16)}`;
const texts: string[] = [];
for (let i = 0; i < stands.length; i += 4) texts.push(...(await Promise.all(stands.slice(i, i + 4).map((_, k) => show(i + k)))));
say(`the interface was asked about each (${since()})`);

/** PONDEROUS alone draws its fights and its map in a window inside the shell's page. */
const inWindow = m.id === "broadside";
/** HOLD FAST alone draws its fights on canvases. */
const onCanvas = m.id === "viviston";
/**
 * What `read` reads of each state that is `wanted`, each on a page of its own: what the one before it drew still goes
 * away on the next, and was read as that one's (2026-12-25). Kept after each by the build and by who read it: a run that
 * was cut off goes on from there.
 */
async function eachRead<T>(called: string, by: readonly string[], made: (page: Page) => void, wanted: (i: number) => boolean, reader: (had: readonly T[]) => (page: Page, i: number) => Promise<T>): Promise<readonly (T | null)[]> {
  const who = createHash("sha256");
  for (const f of [...by, "packages/shell/gfx/touch-page.ts"]) who.update(readFileSync(join(m.root, "yard", f)));
  const file = join(kept, `${called}-${build}-${most}-${who.digest("hex").slice(0, 8)}.json`);
  const all: (T | null)[] = !v.again && existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as (T | null)[]) : [];
  const left = stands.flatMap((_, i) => (all[i] == null && wanted(i) ? [i] : []));
  if (left.length === 0) return all;
  const server = await serve(0, dist);
  const browser = await launch();
  try {
    const read = reader(all.filter((x): x is T => x != null));
    const one = async (): Promise<void> => {
      for (let i = left.shift(); i !== undefined; i = left.shift()) {
        // Nothing is looked at, so no 3D is drawn: on a processor Moult's took all of it, and one state minutes.
        const page = await openPage(browser, server.url, { held: false, flat: true, made });
        all[i] = await read(page, i);
        await page.context().close();
        writeFileSync(file, JSON.stringify(all));
        say(`${called} ${i + 1} of ${stands.length}: ${stands[i]!.name} (${since()})`);
      }
    };
    await Promise.all(Array.from({ length: Number(v.pages) }, one));
  } finally {
    await browser.close();
    server.close();
  }
  return all;
}

const plain = await eachRead<PageRead>("page", [inWindow ? "loops/told-window.ts" : "loops/told-page.ts"], (p) => (app && void p.addInitScript(appHooks), void p.addInitScript(toldPage)), () => true, (had) => {
  const seen = new Seen(had);
  return async (page, i) => {
    const read = await (inWindow ? readWindow : readPage)(page, stands[i]!.state, seen);
    // Kept as read, it would be a page that lacks nothing: PONDEROUS stood in a window of its own, and twelve states of it were read as empty (2026-12-25).
    if (read.said.length + read.boxes.length === 0) throw new Error(`nothing of the page of ${m.title} could be read at ${stands[i]!.name}`);
    return read;
  };
});
const boards = !onCanvas ? [] : await eachRead<BoardRead>("board", ["loops/told-board.ts"], (p) => (void p.addInitScript(boardPage), void p.addInitScript(toldPage)), (i) => plain[i]!.kind === "fight", () => (page, i) => readBoard(page, stands[i]!.state));
const pages = plain.map((read, i) => (boards[i] == null ? read! : withBoard(read!, boards[i])));

// What `try` says of each act whose outcome the page foretold, and of ending the turn.
const reads: StateRead[] = [];
for (const [i, s] of stands.entries()) {
  const page = pages[i]!;
  const core = coreAt(i);
  // Of two foes of one name the text says which: its own lines have the names that its acts and answers go by.
  const listed = [...texts[i]!.matchAll(/^ +([^:\n(]+): [\w ]+? (\d+)\/(\d+)(?:, \w+ (\d+))?/gm)].map((x) => ({ name: x[1]!, hp: Number(x[2]), max: Number(x[3]), block: Number(x[4] ?? 0) }));
  const ask = async (key: string): Promise<readonly string[] | null> => {
    const said = text === null || core === null ? null : await text.tried(name(i), core, key);
    return said === null ? null : triedLines(said, core!.run.hp, listed);
  };
  const ends = text === null || core === null || page.kind !== "fight" ? [] : (await text.ends(name(i), core, page.ends ?? [])).map((x) => ({ act: x.act, lines: triedLines(x.said, core.run.hp, listed) }));
  const tried = await Promise.all(page.foretold.map((f) => ask(f.key)));
  reads.push({ name: s.name, how: `seed ${s.seed}, after ${s.after} acts${s.healed ? ", its hero healed on the way" : ""}`, text: texts[i]!, ...(own === null ? {} : { moment: own.momentOf(texts[i]!) }), page, tried, ends, foes: core?.screen.screen === "encounter" ? Object.fromEntries(core.screen.enc.enemies.map((x) => [`e${x.uid}`, pack.content.enemies[x.enemy]?.name ?? ""])) : {}, view: e.observe(s.state) });
}
const silent = text === null ? [] : await silentActs({ text, game: pack, states: stands.map((_, i) => coreAt(i)), name, shown: texts, after: (i, act) => {
  const r = e.step(stands[i]!.state, act.key as unknown as Parameters<E["step"]>[1]);
  return r.ok ? coreIn(e, r.state) : null;
} });
say(`each act of a fight was tried (${since()})`);
const w = m.rules === "own" ? {} as Partial<ReturnType<typeof wordsOf>> : wordsOf(pack);
/** The names of a kind of thing; a game with rules of its own has them in no one place. */
const namesOf = (of: "cards" | "relics" | "enemies"): ReadonlySet<string> => new Set(m.rules === "own" ? [] : Object.values(pack.content[of]).map((x) => x.name.toLowerCase()));
// A foe's own page, and what the map says of who waits at the end of an act: both are a question to the interface's wiki.
const foesNames = namesOf("enemies");
const asksFor = new Set(reads.flatMap((r) => [...r.page.wiki.map((x) => x.text.split("\n")[0]!), ...[...(r.page.kind === "fight" ? [] : r.page.boxes), ...r.page.parts.flatMap((p) => p.boxes)].map((b) => b.title).filter((t) => foesNames.has(t.toLowerCase()))]));
const wiki = new Map(await text?.wiki(name(0), [...asksFor]));
const reported = (): Report => reportOf({
  id: m.id,
  title: m.title,
  root: m.root,
  build,
  reads,
  runs,
  won,
  missing,
  names: { cards: namesOf("cards"), relics: namesOf("relics"), foes: foesNames, fights: new Set(m.rules === "own" ? [] : Object.values(pack.content.cases).map((x) => x.name.toLowerCase())), hero: (w.hero ?? "").toLowerCase() },
  wiki,
  silent,
  same: [["health", w.heroHealth ?? "health"], ["gold", w.money ?? "gold"], ["relic", w.relic ?? "relic"], ["energy", w.energy ?? "energy"]].map(([a, b]) => [a!, b!] as const),
  plant: v.plant === undefined ? [] : readFileSync(v.plant, "utf8").split("\n").filter((l) => l.trim() !== ""),
});
// What is lacking may be one question away, at the wiki's page of what it is said of: then the report says which.
const first = reported();
const more = first.asks.filter((x) => !wiki.has(x));
say(`${more.length} names of what is lacking are asked of the wiki (${since()})`);
for (const [title, said] of (await text?.wiki(name(0), more)) ?? []) wiki.set(title, said);
const report = wiki.size === 0 ? first : reported();
if (v.out === undefined) console.log(report.text);
else writeFileSync(v.out, report.text);
if (v.told !== undefined) writeFileSync(v.told, report.told);
if (v.every !== undefined) writeFileSync(v.every, report.every);
say(`${report.said} (${since()})${v.out === undefined ? "" : `: ${relative(process.cwd(), v.out)}`}`);
process.exitCode = report.whole ? 0 : 1;
