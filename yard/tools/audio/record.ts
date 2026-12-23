// `node tools/audio/record.ts --game <id> --url <the game's dev server>` (from yard/): plays a session on the real page and
// writes every call the page made of the shell's player into games/<id>/audio/session.json, for session.ts to mix. What is
// played is that file's own `plan` (session.ts `Step`), which stays in it: to record again is to run this again.
//
// Every bed of the game is to be built first (build.ts), or its page would ask for none. The session is played in real
// time, sound on; what the player's hand does beside the acts (a pointer over the hand) is there in part only.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ManifestError, gameArg, readManifest } from "../../packages/core/node/manifest.ts";
import { launch } from "../../packages/shell/gfx/browser.ts";
import { loadAudio } from "./report.ts";
import { CALLS, type Call, type Played, type Step } from "./session.ts";

type Page = Awaited<ReturnType<Awaited<ReturnType<typeof launch>>["newPage"]>>;
type Hooks = {
  ready(): Promise<void>;
  idle(): boolean;
  frames(): readonly { readonly id: string; readonly save: unknown }[];
  loadSave(save: unknown): Promise<void>;
  legal(): readonly { readonly key: string }[];
  act(key: string): Promise<unknown>;
  audio(): { readonly errors: readonly string[] } | null;
};
type Seen = Window & { __yard: Hooks; __session: { from: number | null; settings: unknown; readonly calls: Call[] } };

/** Writes down each call of the player from the press that unlocks its sound on. It runs in the page, before that press. */
async function listen(methods: readonly string[]): Promise<void> {
  const at = "/src/audio/player.ts", { AudioPlayer } = (await import(at)) as { AudioPlayer: { prototype: Record<string, (...given: unknown[]) => unknown> } };
  const player = AudioPlayer.prototype, seen = window as unknown as Seen, copy = <T>(x: T): T => (x === undefined ? x : (JSON.parse(JSON.stringify(x)) as T));
  const session: Seen["__session"] = (seen.__session = { from: null, settings: null, calls: [] });
  const unlock = player["unlock"]!;
  player["unlock"] = function (this: { readonly wanted: string[]; readonly settings: unknown }, ...given) {
    if (session.from === null) {
      session.from = performance.now();
      session.settings = copy(this.settings);
      session.calls.push([0, "setBeds", copy(this.wanted)]);
    }
    return unlock.apply(this, given);
  };
  for (const m of methods) {
    const was = player[m]!;
    player[m] = function (...given) {
      // Of a cue its player reads whether it is skipped, and which it is.
      const cue = given[1] as { readonly snap: boolean; readonly replay: number; readonly seq: number };
      const told = m === "ask" ? [copy(given[0]), { snap: cue.snap, replay: cue.replay, seq: cue.seq }, ...given.slice(2).map((x) => Math.round((x as number) * 100) / 100)] : given.map(copy);
      if (session.from !== null) session.calls.push([Math.round(performance.now() - session.from), m, ...told] as unknown as Call);
      return was.apply(this, given);
    };
  }
}

/** The calls without those that ask again for what is so already: the page says where it stands at each of its steps. */
export function short(calls: readonly Call[]): readonly Call[] {
  const stands = new Map<string, string>([["setHush", "[0]"], ["setMuffled", "[false]"]]);
  return calls.filter(([, what, ...given]) => {
    if (!what.startsWith("set")) return true;
    const now = JSON.stringify(given), same = stands.get(what) === now;
    stands.set(what, now);
    return !same;
  }).map(([ms, what, ...given]) => [ms, what, ...(given.at(-1) == null ? given.slice(0, -1) : given)]);
}

/** One act of a step: the first of its patterns that names a legal one, `n` counting those of its first. */
async function act(page: Page, acts: NonNullable<Step["acts"]>, n: number): Promise<{ readonly key: string; readonly first: boolean } | null> {
  return page.evaluate(({ acts, n }) => {
    const { __yard: yard } = window as unknown as Seen, legal = yard.legal().map((l) => l.key);
    for (const [i, [pattern, most]] of acts.entries()) {
      const of = legal.filter((key) => new RegExp(pattern).test(key)), key = of[(n * 7 + 3) % (of.length || 1)];
      if (key === undefined || (most !== undefined && n >= most)) continue;
      void yard.act(key);
      return { key, first: i === 0 };
    }
    return null;
  }, { acts, n });
}

async function step(page: Page, s: Step): Promise<void> {
  if (s.press !== undefined) await page.mouse.click(s.press[0], s.press[1]);
  if (s.click !== undefined) await page.getByRole("button", { name: new RegExp(s.click, "i") }).first().click();
  if (s.frame !== undefined)
    await page.evaluate(async ({ frame, set }) => {
      const { __yard: yard } = window as unknown as Seen, found = yard.frames().find((f) => f.id === frame);
      if (found === undefined) throw new Error(`no frame ${frame}`);
      const save = structuredClone(found.save);
      for (const [path, v] of Object.entries(set)) {
        const names = path.split("."), last = names.pop()!;
        (names.reduce((o, k) => o[k] as Record<string, unknown>, save as Record<string, unknown>))[last] = v;
      }
      await yard.loadSave(save);
    }, { frame: s.frame, set: s.set ?? {} });
  const until = Date.now() + s.seconds * 1000;
  for (let n = 0; Date.now() < until; ) {
    await page.waitForTimeout(Math.min(s.pause ?? 1200, Math.max(0, until - Date.now())));
    if (s.acts === undefined || Date.now() >= until || !(await page.evaluate(() => (window as unknown as Seen).__yard.idle()))) continue;
    const did = await act(page, s.acts, n);
    n = did?.first === true ? n + 1 : 0;
    const card = await page.locator('[data-card-zone="hand"]').nth(n).boundingBox({ timeout: 200 }).catch(() => null);
    if (card !== null) await page.mouse.move(card.x + card.width / 2, card.y + card.height / 3);
  }
}

async function main(argv: readonly string[]): Promise<void> {
  const game = readManifest(gameArg(argv)), url = argv[argv.indexOf("--url") + 1], file = join("games", game.id, "audio", "session.json");
  if (!argv.includes("--url") || url === undefined) throw new ManifestError("--url <address>: where the game's dev server is (YARD_GAME=<id> vite, in packages/shell)");
  if (!existsSync(file)) throw new ManifestError(`${file}: write it with the session's plan first, {"plan": [...]} (tools/audio/session.ts Step)`);
  const table = await loadAudio(game), unbuilt = (table?.beds ?? []).filter((b) => table?.bedDir == null || !existsSync(join(table.bedDir, `${b.file}.webm`)));
  if (unbuilt.length > 0) throw new ManifestError(`not built: ${unbuilt.map((b) => b.id).join(", ")}. node tools/audio/build.ts --game ${game.id}`);
  const { plan } = JSON.parse(readFileSync(file, "utf8")) as { readonly plan: readonly Step[] };
  const browser = await launch(["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]);
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), wrong: string[] = [];
    page.setDefaultTimeout(120_000);
    page.on("pageerror", (e) => wrong.push(e.message));
    await page.goto(`${url.replace(/\/$/, "")}/index.html?variant=as-decided&hooks=1`);
    await page.waitForFunction(() => (window as unknown as Partial<Seen>).__yard !== undefined);
    await page.evaluate(() => (window as unknown as Seen).__yard.ready());
    await page.evaluate(listen, CALLS);
    const now = () => page.evaluate(() => ((from) => (from === null ? 0 : Math.round(performance.now() - from)))((window as unknown as Seen).__session.from));
    const marks: [number, string][] = [];
    for (const s of plan) {
      marks.push([await now(), s.name]);
      console.log(`${s.name}, at ${marks.at(-1)![0]} ms`);
      await step(page, s);
    }
    const ms = await now(), heard = await page.evaluate(() => (window as unknown as Seen).__session);
    wrong.push(...(await page.evaluate(() => (window as unknown as Seen).__yard.audio()?.errors ?? [])));
    if (wrong.length > 0) throw new Error(`the page was not well: ${wrong.join("; ")}`);
    const played: Played = { plan, ms, marks, settings: heard.settings as Played["settings"], calls: short(heard.calls) };
    const lines = (x: readonly unknown[]) => `[\n${x.map((v) => JSON.stringify(v)).join(",\n")}\n]`;
    writeFileSync(file, `{\n"plan": ${lines(plan)},\n"ms": ${ms},\n"marks": ${JSON.stringify(marks)},\n"settings": ${JSON.stringify(played.settings)},\n"calls": ${lines(played.calls)}\n}\n`);
    console.log(`${file}: ${played.calls.length} calls in ${Math.round(ms / 1000)} s; beds ${[...new Set(played.calls.flatMap(([, what, ids]) => (what === "setBeds" ? (ids as string[]) : [])))].join(", ")}`);
  } finally {
    await browser.close();
  }
}

if (import.meta.filename === process.argv[1])
  await main(process.argv.slice(2)).catch((e: unknown) => {
    if (!(e instanceof ManifestError)) throw e;
    console.error(e.message);
    process.exitCode = 2;
  });
