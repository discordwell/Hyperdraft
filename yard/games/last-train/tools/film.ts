// Films a moment of the game on the page's own time and lays it out to be judged: what is seen, when, and what is heard
// with it. One command, one moment. From yard/:
//
//   pnpm yard play --game last-train --port 4931                                  build and serve; it stays up
//   node games/last-train/tools/film.ts --list                                    the moments there are
//   node games/last-train/tools/film.ts turn-ends-three --url http://127.0.0.1:4931/index.html --out /tmp/films
//
// writes /tmp/films/turn-ends-three/:
//   sheet.png (sheet-2.png ...)  the frames where something changes, each with its time, what the hand did and what began to sound
//   sounds.txt                   each sound that starts: its frame, its time, its name, how loud it leaves the page
//   moves.txt                    what jumps and where nothing moves, then a line for each frame: how much of the picture changed
//   film.mp4                     the film with its sound, thirty pictures a second, as fast as a player sees it
//   film.json                    all of that as data
//   crop.png (crop-2.png ...)    the part of the page the moment is about, closer, where its row or --crop names one
//
// More: several moments by name, or `all`; --view phone; --speed fast; --crop x,y,w,h (that part of the page, in its pixels,
// laid out by itself too, as crop.png); --build <folder> in place of --url (a built page's folder, served by this tool);
// --twice (films it again and says whether the two look and sound the same); --only 3/1 (the second third of the moments,
// for three machines); --sheet (no filming: a film there already laid out again, with --crop too); --still 12 (no filming:
// frame 12 as still-12.jpg); --look (what of the page can be named where the moment starts).
//
// The page's time stands still and is moved 1/60 s at a time (film/held.ts), so a slow machine films what a fast one does.
// What moves by itself (smoke, wheels, the land) is told from the moment by a second film of the same start with nobody's
// hand on it, and by the page: while it writes nothing, no figure moves and nothing eases, no change is the moment's.
// Every moment is a row of film/moments.ts. Needs Chrome and ffmpeg. It draws without the machine's graphics card unless
// --gpu is given.
//
// What a film cannot show:
// - Waiting. Time stands while a file is fetched, a picture decoded or a sound drawn, so whatever a slow line or a slow
//   machine shows a player late is there at once; so is a frame dropped. How fast the page is has to be measured elsewhere.
// - The letters of the player's own machine: the game asks for the machine's faces, and this one has its own.
// - What lies between two frames: a film has 30 pictures a second, a player's screen 60 to 120.
// - When the light under a pointer begins, closer than a frame: two machines had it 1/60 s apart, and nothing else apart.
// - A scroll the browser itself eases (a wheel, `behavior: smooth`): it runs on the machine's time.
// - How long a finger's tap lasts: it lands and lifts at once, or Chrome would take it for a hold.
// - What the fights tell a new player once, in a moment that starts from a frame or a state: only a run begun from the
//   title is taught (the moments under "the first minute").
// - The music's beginning: it starts as the page first asks for it, where a player's waits for the pictures and its file.

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import type { Browser, View } from "./film/camera.ts";
import { Camera, FRAME, VIEWS, openBrowser, serve } from "./film/camera.ts";
import type { Moment } from "./film/moments.ts";
import { MOMENTS } from "./film/moments.ts";
import { drawHand, mp4, pictures, reel, stills } from "./film/pictures.ts";
import type { Box, Change, Dead, Picture } from "./film/reading.ts";
import { Reading, STILL, deadStretches, unlike } from "./film/reading.ts";
import { secs, sheets } from "./film/sheet.ts";
import type { Take } from "./film/take.ts";
import { reach, sizeOf, take } from "./film/take.ts";

/** A sound of a film: `db` null for one the page asked for that did not sound, for the reason `outcome` gives. `ms`: when it starts, `loudest`: how long after that it is loudest. */
export type Sound = { readonly name: string; readonly outcome: string; readonly ms: number; readonly db: number | null; readonly loudest: number; readonly lasts: number };
export type FilmFrame = Change & { readonly at: number; readonly busy: boolean; readonly easing: boolean; /** Whether anything of the page was written, moved or eased. */ readonly stirs: boolean; readonly did: string | null; readonly cursor: string; readonly hand: { readonly x: number; readonly y: number; readonly down: boolean }; readonly sounds: readonly Sound[] };
export type Film = {
  readonly id: string;
  readonly says: string;
  readonly view: View;
  readonly speed: "normal" | "fast";
  readonly frameMs: number;
  readonly w: number;
  readonly h: number;
  readonly scale: number;
  readonly rested: boolean;
  /** What the page raised, and what went wrong with the film itself. */
  readonly errors: readonly string[];
  readonly waited: readonly string[];
  readonly dead: readonly Dead[];
  readonly frames: readonly FilmFrame[];
};

const { values: o, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    url: { type: "string" },
    build: { type: "string" },
    out: { type: "string", default: "/tmp/films" },
    view: { type: "string" },
    speed: { type: "string" },
    crop: { type: "string" },
    only: { type: "string" },
    still: { type: "string" },
    twice: { type: "boolean", default: false },
    sheet: { type: "boolean", default: false },
    look: { type: "boolean", default: false },
    list: { type: "boolean", default: false },
    gpu: { type: "boolean", default: false },
    quick: { type: "boolean", default: false },
  },
});

const oneOf = <T extends string>(what: string, given: string | undefined, of: readonly T[]): T | undefined => {
  if (given !== undefined && !of.includes(given as T)) throw new Error(`--${what} is ${of.join(" or ")}, not ${given}`);
  return given as T | undefined;
};

/** How many frames a film has so far, for another that keeps behind it. */
class Counter {
  private n = 0;
  private over = false;
  private asked: { readonly n: number; readonly say: (has: boolean) => void }[] = [];
  /** Whether it has a frame `n`, as soon as that is known. */
  has = (n: number): Promise<boolean> => (n < this.n || this.over ? Promise.resolve(n < this.n) : new Promise((say) => this.asked.push({ n, say })));
  more = (): void => (this.n++, this.tell());
  end = (): void => ((this.over = true), this.tell());
  private tell(): void {
    for (const a of this.asked) if (a.n < this.n || this.over) a.say(a.n < this.n);
    this.asked = this.asked.filter((a) => a.n >= this.n && !this.over);
  }
}

/** The sounds of a film by the frame each belongs to, the one nearest its beginning: what a press sets off is on the press's own frame. */
function byFrame(sounds: readonly Sound[], frames: number): readonly (readonly Sound[])[] {
  const by: Sound[][] = Array.from({ length: frames }, () => []);
  for (const s of sounds) by[Math.max(0, Math.min(frames - 1, Math.round(s.ms / FRAME)))]!.push(s);
  return by;
}

const soundsOf = (t: Take): readonly (readonly Sound[])[] =>
  byFrame(
    t.frames.flatMap((f) => f.heard.map(({ sound: name, outcome, start }): Sound => ({ name, outcome, ms: start === null ? f.at : start.at - t.began, db: start?.db ?? null, loudest: start?.loudest ?? 0, lasts: start?.ms ?? 0 }))),
    t.frames.length,
  );

/** Where two films do not look the same, of their first `n` frames. */
async function apart(a: string, b: string, w: number, h: number, n = Infinity): Promise<readonly { readonly frame: number; readonly share: number }[]> {
  const out: { frame: number; share: number }[] = [];
  const other = pictures(b, w, h);
  let frame = 0;
  for await (const p of pictures(a, w, h)) {
    const q = (await other.next()).value as Picture | undefined;
    if (q === undefined || frame === n) break;
    const share = unlike(p, q);
    if (share >= STILL) out.push({ frame, share });
    frame++;
  }
  await other.return(undefined);
  return out;
}

const pad = (x: string | number, n: number): string => String(x).padStart(n);

function soundsText(f: Film): string {
  const rows = f.frames.flatMap((x, i) => x.sounds.map((s) => ({ ...s, i }))).sort((a, b) => a.ms - b.ms);
  const said = rows.map((s) => (s.db === null ? `${pad(s.i, 5)} ${pad(secs(s.ms), 8)}  ${s.name}  did not sound: ${s.outcome}` : `${pad(s.i, 5)} ${pad(secs(s.ms), 8)}  ${s.name.padEnd(22)} ${pad(s.db.toFixed(1), 6)} dB, loudest ${pad(secs(s.loudest), 7)} after it starts, ${secs(s.lasts)} long`));
  return [`${f.id}: ${f.says}`, "Frame, time and name of each sound that starts; its loudness as it leaves the page, its loudest 50 ms, where 0 is the most a speaker plays.", "", ...(said.length > 0 ? said : ["Nothing sounds."]), ""].join("\n");
}

function movesText(f: Film): string {
  const share = (x: number): string => `${(x * 100).toFixed(2)}%`;
  const jumps = f.frames.flatMap((x, i) => x.jumps.map((j) => `  frame ${i}, ${secs(x.at)}: ${share(j.share)} of the picture at once, ${Math.round(j.w / f.scale)} by ${Math.round(j.h / f.scale)} at ${Math.round(j.x / f.scale)}, ${Math.round(j.y / f.scale)}`));
  const dead = f.dead.map((d) => `  frames ${d.from} to ${d.to}, ${secs(f.frames[d.from]!.at)} to ${secs(f.frames[d.to]!.at)}: ${secs(f.frames[d.to]!.at - f.frames[Math.max(0, d.from - 1)]!.at)}`);
  return [
    `${f.id}: ${f.says}`,
    `${f.frames.length} frames of ${f.frameMs.toFixed(1)} ms, ${secs(f.frames.length * f.frameMs)}. ${f.rested ? "It ends with the page at rest." : "THE PAGE HAD NOT COME TO REST when the film stopped."}`,
    ...f.errors.map((e) => `TROUBLE: ${e}`),
    ...f.waited.map((e) => `NOT WAITED FOR TO THE END: ${e}`),
    "",
    `Jumps (a part of the picture changes in one frame, with nothing before or after it): ${jumps.length === 0 ? "none" : ""}`,
    ...jumps,
    `Dead stretches (nothing is seen for 300 ms and more while the page is at work): ${dead.length === 0 ? "none" : ""}`,
    ...dead,
    "",
    "Each frame: its time; how much of the picture is not as it was; how much of that the moment did, what moves by itself left out; whether the page is at work by its own word, or only a transition or an animation of its style runs on (easing).",
    ...f.frames.map((x, i) => `${pad(i, 5)} ${pad(secs(x.at), 8)} ${pad(share(x.changed), 8)} ${pad(share(x.fresh), 8)}  ${x.busy ? "at work" : x.easing ? "easing " : "at rest"}${x.did === null ? "" : `  the hand ${x.did}`}${x.jumps.length > 0 ? "  JUMP" : ""}${x.fresh < STILL && x.busy ? "  nothing seen" : ""}`),
    "",
  ].join("\n");
}

/** Writes what a film says in words and as data. */
function said(dir: string, f: Film): void {
  writeFileSync(join(dir, "film.json"), JSON.stringify(f));
  writeFileSync(join(dir, "sounds.txt"), soundsText(f));
  writeFileSync(join(dir, "moves.txt"), movesText(f));
}

/** The part of the page a moment is about, on the page its row was written for. */
const nearOf = (m: Moment, view: View): Box | null => (view === (m.view ?? "desk") ? (m.near ?? null) : null);

/** Its sheets: of the whole page, and of a part of it. */
const lay = async (browser: Browser, f: Film, dir: string, part: Box | null): Promise<readonly string[]> => [...(await sheets(browser, f, dir, null, "sheet")), ...(part === null ? [] : await sheets(browser, f, dir, part, "crop"))];

async function film(browser: Browser, url: string, m: Moment, dir: string, crop: Box | null): Promise<Film> {
  const view = oneOf("view", o.view, ["desk", "phone"] as const) ?? m.view ?? "desk";
  const speed = oneOf("speed", o.speed, ["normal", "fast"] as const) ?? m.speed ?? "normal";
  const set = { url, view, speed };
  const { w, h } = sizeOf(view);
  const { scale } = VIEWS[view];
  mkdirSync(dir, { recursive: true });
  const tmp = mkdtempSync(join(tmpdir(), "film-"));
  try {
    const shoot = async (name: string, onto: (shot: Buffer) => void, untouched: ((frame: number) => Promise<boolean>) | null): Promise<{ readonly file: string; readonly take: Take }> => {
      const file = join(tmp, name);
      const r = reel(file);
      const t = await take(browser, m, set, { add: (shot) => (onto(shot), r.add(shot)) }, untouched).catch(async (e: unknown) => {
        await r.end().catch(() => undefined);
        throw e;
      });
      await r.end();
      return { file, take: t };
    };
    if (o.quick) {
      const own = await shoot("own.mkv", () => undefined, null);
      const wav = own.take.pcm === null ? null : join(tmp, "sound.pcm");
      if (wav !== null) writeFileSync(wav, own.take.pcm!);
      const out = mp4(join(dir, "film.mp4"), w, h, wav);
      let i = 0;
      for await (const p of pictures(own.file, w, h)) {
        drawHand(p, own.take.frames[i++]!.hand, { finger: view === "phone", scale });
        await out.add(p);
      }
      await out.end();
      const sounds = soundsOf(own.take);
      const f = { id: m.id, says: m.says, view, speed, frameMs: FRAME, w, h, scale, rested: own.take.rested, errors: own.take.errors, waited: own.take.waited, dead: [], frames: own.take.frames.map(({ heard: _, ...x }, k) => ({ changed: 0, fresh: 0, jumps: [], ...x, sounds: sounds[k]! })) } as unknown as Film;
      said(dir, f);
      return f;
    }
    const lead = m.lead ?? 4;
    // The untouched film is taken beside the moment's own, a frame behind it.
    const taken = new Counter();
    const ownShots: Buffer[] = [];
    const filming = shoot("own.mkv", (shot) => (ownShots.length < lead && ownShots.push(shot), taken.more()), null).finally(() => taken.end());
    const untouched = (name: string): ReturnType<typeof shoot> => shoot(name, () => undefined, (n) => taken.has(n));
    // What the page does by itself, from the same start: only where it does anything.
    const beside = (async () => ((await taken.has(lead - 1)) && ownShots.some((x) => !x.equals(ownShots[0]!)) ? await untouched("alone.mkv") : null))();
    const [own, first] = await Promise.all([filming, beside]);
    const alike = async (x: typeof first): Promise<boolean> => x === null || (await apart(own.file, x.file, w, h, lead)).length === 0;
    const alone = (await alike(first)) ? first : await untouched("alone-2.mkv");
    const trouble = alone === first || (await alike(alone)) ? [] : ["the same start twice looked different, so what the page does by itself is counted as the moment's too"];
    const reading = new Reading();
    const wav = own.take.pcm === null ? null : join(tmp, "sound.pcm");
    if (wav !== null) writeFileSync(wav, own.take.pcm!);
    const out = mp4(join(dir, "film.mp4"), w, h, wav);
    const still = alone === null ? null : pictures(alone.file, w, h);
    let i = 0;
    for await (const p of pictures(own.file, w, h)) {
      reading.add(p, still === null ? null : ((await still.next()).value as typeof p));
      drawHand(p, own.take.frames[i++]!.hand, { finger: view === "phone", scale });
      await out.add(p);
    }
    await still?.return(undefined);
    await out.end();
    const [changes, sounds] = [reading.changes(), soundsOf(own.take)];
    if (changes.length !== own.take.frames.length) throw new Error(`${own.take.frames.length} pictures were taken and ${changes.length} came back of ${w} by ${h}`);
    // What changes while nothing of the page stirs is scenery the two films do not share: the ground where a foe stood.
    const frames = own.take.frames.map(({ heard: _, ...x }, k): FilmFrame => ({ ...changes[k]!, ...(x.stirs ? {} : { fresh: 0 }), ...x, sounds: sounds[k]! }));
    const f: Film = { id: m.id, says: m.says, view, speed, frameMs: FRAME, w, h, scale, rested: own.take.rested, errors: [...own.take.errors, ...trouble], waited: own.take.waited, dead: deadStretches(frames), frames };
    said(dir, f);
    await lay(browser, f, dir, crop ?? nearOf(m, f.view));
    if (o.twice) {
      const again = await shoot("again.mkv", () => undefined, null);
      const other = await apart(own.file, again.file, w, h);
      const same = other.length === 0 && again.take.frames.length === frames.length;
      const heard = soundsText({ ...f, frames: frames.map((x, k) => ({ ...x, sounds: soundsOf(again.take)[k] ?? [] })) }) === soundsText(f);
      const seen = `${other.length} of ${frames.length} pictures differ (${other.slice(0, 12).map((x) => `${x.frame}: ${(x.share * 100).toFixed(2)}%`).join(", ")}), ${again.take.frames.length} the second time`;
      console.log(`  filmed twice: ${same ? `the same ${frames.length} pictures` : seen}, ${heard ? "the same sounds" : "other sounds"}`);
      if (!same || !heard) process.exitCode = 1;
    }
    return f;
  } finally {
    rmSync(tmp, { recursive: true });
  }
}

const crop = o.crop === undefined ? null : (([x, y, w, h]) => ({ x: x!, y: y!, w: w!, h: h! }))(o.crop.split(",").map(Number));
const named = positionals.includes("all") ? MOMENTS : positionals.map((id) => MOMENTS.find((m) => m.id === id) ?? id);
const lost = named.filter((m): m is string => typeof m === "string");
if (o.list || named.length === 0 || lost.length > 0) {
  for (const id of lost) console.log(`there is no moment ${id}`);
  for (const m of MOMENTS) console.log(`${m.id.padEnd(26)} ${m.says}`);
  process.exit(lost.length > 0 ? 1 : 0);
}
const [parts, part] = (o.only ?? "1/0").split("/").map(Number) as [number, number];
const todo = (named as readonly Moment[]).filter((_, i) => i % parts === part);

const browser = await openBrowser(o.gpu);
if (o.sheet || o.still !== undefined) {
  for (const m of todo) {
    const dir = join(o.out, m.id);
    const kept = JSON.parse(readFileSync(join(dir, "film.json"), "utf8")) as Film;
    const sounds = byFrame(kept.frames.flatMap((x) => x.sounds), kept.frames.length);
    const f: Film = { ...kept, says: m.says, frames: kept.frames.map((x, i) => ({ ...x, sounds: sounds[i]! })) };
    if (o.still === undefined) {
      said(dir, f);
      console.log(`${m.id}: ${(await lay(browser, f, dir, crop ?? nearOf(m, f.view))).join(", ")}`);
    } else {
      const tmp = mkdtempSync(join(tmpdir(), "film-still-"));
      const cut = crop === null ? null : { x: crop.x * f.scale, y: crop.y * f.scale, w: crop.w * f.scale, h: crop.h * f.scale };
      await stills(join(dir, "film.mp4"), [Number(o.still)], tmp, { box: cut, wide: cut?.w ?? f.w });
      writeFileSync(join(dir, `still-${o.still}.jpg`), readFileSync(join(tmp, "1.jpg")));
      rmSync(tmp, { recursive: true });
      console.log(join(dir, `still-${o.still}.jpg`));
    }
  }
} else {
  const served = o.build === undefined ? null : await serve(o.build);
  const url = served?.url ?? o.url;
  if (url === undefined) throw new Error("say which page: --url <address of index.html>, or --build <a built page's folder>");
  for (const m of todo) {
    const from = Date.now();
    try {
      if (o.look) {
        const cam = await Camera.open(browser, url, m.view ?? "desk", { seed: m.seed ?? 1 });
        await reach(cam, m, m.speed ?? "normal");
        mkdirSync(join(o.out, m.id), { recursive: true });
        writeFileSync(join(o.out, m.id, "start.png"), await cam.picture());
        console.log(`${m.id}: ${join(o.out, m.id, "start.png")}\n${await cam.names()}`);
        await cam.close();
        continue;
      }
      const f = await film(browser, url, m, join(o.out, m.id), crop);
      const jumps = f.frames.filter((x) => x.jumps.length > 0).length;
      console.log(`${m.id}: ${f.frames.length} frames, ${secs(f.frames.length * FRAME)}; ${jumps} jumps, ${f.dead.length} dead stretches, ${f.frames.reduce((n, x) => n + x.sounds.length, 0)} sounds${f.rested ? "" : "; NOT AT REST at its end"}${f.errors.length > 0 ? `; TROUBLE: ${f.errors[0]}` : ""} (${Math.round((Date.now() - from) / 1000)} s to film)`);
    } catch (e) {
      console.log(`${m.id}: NOT FILMED: ${(e as Error).message}`);
      process.exitCode = 1;
    }
  }
  served?.stop();
}
await browser.close();
