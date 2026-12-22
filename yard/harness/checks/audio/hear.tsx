// A game's page heard in Node (the heard check, heard.check.ts; asks G5-shell-plays, G5-shell-audio-shape): the shell's
// store over the game's own client, its sound installed as the page installs it (`install`, the shell's
// src/audio/install.ts, or a planted shell's), on a recording stand-in for Web Audio (packages/shell/node/audio-world.ts).
// It takes a step before any press, then presses once, then opens each scripted frame and takes a step on each fight,
// and reads the graph the page built: no context before the press, the table's own take started and heard for every
// sound the table names for a cue, and the table's bed heard under every page. What the table names is read here from
// the table itself, by the rule game.ts `GameAudio` states, never from the shell's own choice of it.
//
// It is loaded with the client in one module graph (packages/shell/node/load.ts `loadClientWith`), so one React and one
// shell serve both.

import { pageKindOf } from "../../../packages/shell/src/app/App.tsx";
import { Store } from "../../../packages/shell/src/app/store.ts";
import type { AudioBed, AudioTable, Delivered, EventOf, GameAudio, GameClient, GameShape, PageKind } from "../../../packages/shell/src/game.ts";
import type { BedNamed, Heard, Install, PageHeard, StepHeard } from "./hear-types.ts";
import { playable } from "../../../packages/shell/src/game.ts";
import { PAGE_KINDS } from "../../../packages/shell/src/page.ts";
import { ManualClock } from "../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../packages/shell/src/stage/timeline.ts";
import { RecordingWorld } from "../../../packages/shell/node/audio-world.ts";

const NO_RUN = { act: null, boss: false } as const;

/**
 * The sounds the table names for a cue: those its cue table asks for, and its event's, else each of its beats'. A rule that throws names none: the shell
 * catches it and plays nothing for that cue (src/audio/install.ts), so it is told in `threw`, by what it was asked of
 * (the HV check, 2026-12-12: the second game's `soundOf` threw on the game's own row event, and the check threw with it).
 */
function askedOf<G extends GameShape>(a: GameAudio<G>, d: Delivered<EventOf<G>>, threw: string[]): string[] {
  const asked = (what: string, rule: () => string | null): string | null => {
    try {
      return rule();
    } catch (err) {
      const said = `${what}: ${err instanceof Error ? err.message : String(err)}`;
      if (!threw.includes(said)) threw.push(said);
      return null;
    }
  };
  const ev = d.cue.t === "event" ? d.cue.event : null;
  const e = ev !== null && a.event !== undefined ? asked(`event rule threw on the event ${String((ev as { readonly e?: unknown }).e)}`, () => a.event!(ev)) : null;
  const out: string[] = [...new Set(d.beats.flatMap((b) => (b.beat === "sound" ? [b.sound] : [])))];
  if (e !== null) return [...out, e];
  for (const b of d.beats) {
    const s = asked(`beat rule threw on the beat ${b.beat}`, () => a.beat?.(b) ?? null);
    if (s !== null && !out.includes(s)) out.push(s);
  }
  return out;
}

/** Whether a bed the world says it hears is the table's bed `b`. */
const isBed = (heard: string | object, b: AudioBed): boolean => ("files" in b ? typeof heard === "string" && b.files.includes(heard) : heard === b);

const bedsOf = (b: string | readonly string[] | null): readonly string[] => (b === null ? [] : typeof b === "string" ? [b] : b);

const tick = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

/** The page heard: `frames` frames at most, a step on each fight among them; and the table's bed for each page of `acts` acts. */
export async function hear(client: GameClient<GameShape>, install: Install, acts: number, frames = 40): Promise<Heard> {
  const table: GameAudio<GameShape> | AudioTable | null = client.audio;
  if (table === null) return { kind: "none" };
  if (!playable(table)) return { kind: "first-shape" };
  const audio = table;
  const world = new RecordingWorld();
  const clock = new ManualClock();
  const store = new Store<GameShape>({ game: client, clock, storage: null, strict: false, randomSeed: () => 1, replayer: createReplayer });
  store.setSettings({ speed: "normal", sound: true, music: 1, effects: 1 });
  let press: (() => void) | null = null;
  install(store, world, (fn) => {
    press = fn;
    return () => undefined;
  });
  let cues: Delivered<EventOf<GameShape>>[] = [];
  store.replayer.subscribe((d) => void cues.push(d));

  const pageNow = (): PageKind => {
    const s = store.getSnapshot();
    return pageKindOf(s.shell, s.shell.screen === "game" ? client.views.route(s.model, s.shell) : { view: "run" });
  };
  const open = async (save: unknown): Promise<void> => {
    store.loadFixture(save as GameShape["state"]);
    store.settleNow();
    await tick();
  };
  /** Takes `key` and plays its replay out on the held clocks. */
  const step = async (key: string): Promise<boolean> => {
    cues = [];
    if (store.press(key) !== null) return false;
    for (let i = 0; i < 4000 && store.getSnapshot().shell.busy; i++) {
      clock.advance(16);
      world.now += 0.016;
      if (i % 8 === 0) await tick();
    }
    await tick();
    return true;
  };
  const scripted = client.frames.scripted(null).filter((f) => f.save !== null).slice(0, frames);
  const fightKey = (): string | null => {
    const legal = store.getSnapshot().legal;
    return (legal[0]?.key as string | undefined) ?? null;
  };

  // A step before any press: nothing may sound, and no context may be made.
  const early: string[] = [];
  for (const f of scripted) {
    await open(f.save);
    const key = pageNow() === "fight" ? fightKey() : null;
    if (key === null || !(await step(key))) continue;
    if (world.contexts > 0) early.push(`a context was made at ${f.id}, before any press`);
    if (world.started.length > 0) early.push(`${world.started.length} sounds started at ${f.id}, before any press`);
    break;
  }
  (press as (() => void) | null)?.();
  await tick();
  // Every take drawn, as a page draws them after its first press.
  for (let i = 0; i < 20; i++) await tick();

  const steps: StepHeard[] = [];
  const threw: string[] = [];
  const pages: PageHeard[] = [];
  for (const f of scripted) {
    await open(f.save);
    const page = pageNow();
    const s = store.getSnapshot();
    const at = s.shell.screen === "game" && s.obs !== null && audio.at !== undefined ? audio.at(s.obs) : NO_RUN;
    const named = bedsOf(audio.bed(page, at));
    const heard = world.bedsHeard();
    const held = named.flatMap((id) => audio.beds[id] ?? []);
    pages.push({ frame: f.id, page, act: at.act, boss: at.boss, wants: named[0] ?? null, heard: named.length === 0 ? heard.length === 0 : held.length === named.length && held.every((b) => heard.some((h) => isBed(h, b))), stray: heard.filter((h) => !held.some((b) => isBed(h, b))).map((h) => (typeof h === "string" ? h : "a drawn bed")) });
    if (page !== "fight") continue;
    const key = fightKey();
    if (key === null) continue;
    const before = world.started.length;
    if (!(await step(key))) continue;
    const named = cues.filter((d) => !d.snap).map((d) => ({ d, asked: askedOf(audio, d, threw) }));
    const asked = [...new Set(named.flatMap((n) => n.asked))];
    const started = world.started.slice(before).filter((x) => x.heard && x.drawn !== null && "sound" in x.drawn);
    const unheard = asked.filter((id) => !started.some((x) => x.drawn !== null && "sound" in x.drawn && x.drawn.sound === audio.sounds[id]));
    const fromBeat = named.filter((n) => n.d.cue.t !== "event" || audio.event === undefined || askedOf(audio, { ...n.d, beats: [] }, threw).length === 0).flatMap((n) => n.asked).length;
    steps.push({ frame: f.id, key, asked, unheard, fromBeat });
  }
  const census: BedNamed[] = [];
  for (const page of PAGE_KINDS)
    for (let act = 1; act <= acts; act++)
      for (const boss of page === "fight" ? [false, true] : [false]) {
        const named = bedsOf(audio.bed(page, { act, boss }));
        census.push({ page, act, boss, wants: named[0] ?? null, held: named.length > 0 && named.every((id) => audio.beds[id] !== undefined) });
      }
  return { kind: "read", early, steps, pages, census, threw };
}
