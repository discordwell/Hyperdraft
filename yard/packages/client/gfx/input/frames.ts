// The states gfx:input opens: frames from the frame files (gfx/frames.ts: the gameplay loop's and the client's own),
// found by their tags, loaded through the hooks as a save. Never a whole game: a test that needs a board, Study or
// Room 9 loads one.

import type { Page } from "@playwright/test";
import type { Action, CardId, GameState, Observation } from "@yard/core";
import { contentHash, migrateSave, observe, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Frame } from "../frames.ts";
import { framePaths, hasTags, readFrames } from "../frames.ts";

let frames: readonly Frame[] | null = null;

/** The first frame carrying every tag (frames.ts hasTags), or its id. */
export function frame(tags: readonly string[]): Frame {
  frames ??= readFrames(framePaths(process.env["YARD_FRAMES"]));
  const f = frames.find((x) => (tags.length === 1 && x.id === tags[0]) || hasTags(x, tags));
  if (tags.length === 0) return frames[0]!;
  if (f === undefined) throw new Error(`no frame tagged ${tags.join(" ")}`);
  return f;
}

/** Opens a frame's save in the page; with `save`, as a run the player continues (written to the slot). */
export async function loadFrame(page: Page, tags: readonly string[], opts: { readonly save?: boolean } = {}): Promise<GameState> {
  const f = frame(tags);
  await page.evaluate(([s, o]) => (window as unknown as { __yard: { loadSave(s: unknown, o: unknown): Promise<void> } }).__yard.loadSave(s, o), [f.save as unknown, opts] as const);
  return f.save;
}

/** The first frame carrying every tag whose save has a legal action `want` takes. */
export function frameWhere(tags: readonly string[], want: (a: Action) => boolean): Frame {
  frame(tags);
  const f = frames!.find((x) => hasTags(x, tags) && observe(noir, x.save).legal.some((l) => want(l.action)));
  if (f === undefined) throw new Error(`no frame tagged ${tags.join(" ")} with that action`);
  return f;
}

/** The first frame carrying every tag whose observation `want` takes. */
export function frameObs(tags: readonly string[], want: (o: Observation) => boolean): Frame {
  frame(tags);
  const f = frames!.find((x) => hasTags(x, tags) && want(observe(noir, x.save)));
  if (f === undefined) throw new Error(`no frame tagged ${tags.join(" ")} like that`);
  return f;
}

/**
 * A fight of the case `tag` names (`case:<id>`) at the start of a turn, a wave just in and another still to come, with
 * `habits` in play: a recorded turn of it at full health, played on by ends of turn that spend nothing until the wave
 * comes, and as many cards of its draw pile made those Habits. The doubled pool's record (2026-12-20) keeps the last
 * act's coal cellar only before its waves, or after the last of them.
 */
export function waveInBeside(tag: string, habits: readonly string[]): GameState {
  frame([tag]);
  for (const f of frames!.filter((x) => hasTags(x, [tag, "turn-start"]))) {
    let s: GameState = { ...f.save, run: { ...f.save.run, hp: f.save.run.maxHp } };
    for (let turns = 0; turns < 6; turns++) {
      const end = observe(noir, s).legal.find((l) => l.action.t === "endTurn");
      const r = end === undefined ? null : step(noir, s, end.action);
      if (r === null || !r.ok || r.state.screen.screen !== "encounter") break;
      const came = wavesIn(r.state) > wavesIn(s);
      s = r.state;
      const { run, screen } = r.state;
      if (!came || screen.enc.waves.every((w) => w.came > 0) || screen.enc.piles.unseen.length < habits.length) continue;
      for (const h of habits) {
        const uid = screen.enc.piles.unseen.pop()!;
        run.deck[uid] = { ...run.deck[uid]!, card: h as CardId };
        screen.enc.piles.habits.push(uid);
      }
      return r.state;
    }
  }
  throw new Error(`no recorded turn of ${tag} comes to a wave with another to come`);
}

/** How many waves have come in, in the fight on the screen. */
const wavesIn = (s: GameState): number => (s.screen.screen === "encounter" ? s.screen.enc.waves.reduce((n, w) => n + w.came, 0) : 0);

/** Every frame of the file. */
export function allFrames(): readonly Frame[] {
  frame([]);
  return frames!;
}

/** Opens a save in the page as loadFrame does, from a frame's save a spec has edited. */
export async function loadState(page: Page, save: GameState, opts: { readonly save?: boolean; readonly taught?: readonly string[] } = {}): Promise<void> {
  await page.evaluate(([s, o]) => (window as unknown as { __yard: { loadSave(s: unknown, o: unknown): Promise<void> } }).__yard.loadSave(s, o), [save as unknown, opts] as const);
}

/**
 * An act's office with every day off open (Rest, Study and the Fence): its first office frame, on day 8 at the latest
 * (before every forced day: rule 132's day 10, or 9 in an act with a late case, and rule 120's last free day), a lead
 * followed this act, a day off left and none yesterday; read as this build's save (migrated, this content's hash), so a
 * spec opens the office it checks whatever the record keeps. Her Mark 4c: the record of 2026-12-10 kept no Act 1 office
 * with a day off open, and its first Act 1 office is Hard's forced day 10.
 */
export function officeWithDaysOff(act: number): GameState {
  const s = migrateSave(frameObs(["screen:office", `act:${act}`], (o) => o.screen.view === "board").save);
  const run = { ...s.run, day: Math.min(s.run.day, 8), offDutyLeft: Math.max(1, s.run.offDutyLeft), actLog: { followed: Math.max(1, s.run.actLog.followed), lastOffDuty: 0 } };
  return { ...s, contentHash: contentHash(noir.content), run };
}

/**
 * A frame's office on a day no day off may be taken yet (rule 109: no lead followed yet this act), made from the first
 * office frame `want` takes by setting its act's log to no lead followed, so a spec does not wait for a record to keep
 * such a board (the record of 2026-12-09, Her Mark 4a, kept four offices, none of them closed).
 */
export function closedDayOffice(tags: readonly string[], want: (o: Observation) => boolean = () => true): GameState {
  const f = frameObs(tags, (o) => o.screen.view === "board" && o.screen.offDutyLeft > 0 && want(o));
  const save = structuredClone(f.save) as GameState;
  save.run.actLog = { ...save.run.actLog, followed: 0, lastOffDuty: 0 };
  return save;
}

/** One state of each kind of page of a run. */
export function pages(): { readonly kind: string; readonly id: string }[] {
  const wants: Readonly<Record<string, (o: Observation) => boolean>> = {
    case: (o) => o.screen.view === "encounter" && o.screen.pending === null,
    "card reward": (o) => o.screen.view === "reward" && o.screen.choice.choice === "card",
    "boss's relics": (o) => o.screen.view === "reward" && o.screen.choice.choice === "bossRelic",
    "a thing to keep": (o) => o.screen.view === "reward" && o.screen.choice.choice === "thing",
    fence: (o) => o.screen.view === "fence",
    study: (o) => o.screen.view === "study",
    morning: (o) => o.screen.view === "board",
    caller: (o) => o.screen.view === "board" && o.screen.caller !== undefined,
    "at the door": (o) => o.screen.view === "board" && o.screen.door !== undefined,
  };
  return Object.entries(wants).flatMap(([kind, want]) => {
    const f = allFrames().find((x) => want(observe(noir, x.save)));
    return f === undefined ? [] : [{ kind, id: f.id }];
  });
}
