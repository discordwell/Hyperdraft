// A game's fight as a stage built outside its round needs it (game.ts `Theatre`; the slice, T7, writes it into its
// report for whoever builds the stage): the real layout, every figure of the first fight frame's scene at 1440 by 900
// and at 1024 by 768, and the beats of one whole turn (each card play the turn affords, then the turn's end and the foes'
// turn), of one action whose attack is at more than one figure and of one with more than one hit, each cue laid on the
// replay's clock at Normal speed and Light motion as the page lays it. Read through the game's own client and engine,
// in the vite graph `bin/stage-sample.ts` loads it into (node/load.ts `loadClientWith`); nothing is drawn.

import type { Beat, Clock, CueTable, GameClient, GameShape, Rect, StageFigure } from "../src/game.ts";
import type { ActionKey, Legal, StateOf } from "../src/engine.ts";
import { Store } from "../src/app/store.ts";
import { createReplayer, layoutReplay } from "../src/stage/timeline.ts";
import { boxFor } from "../src/layout/screens.ts";

export const SAMPLE_SIZES = [
  { w: 1440, h: 900 },
  { w: 1024, h: 768 },
] as const;

/** A figure as the scene stands it, in design px of the whole box; `box` the square the shell's 3D stage draws it in. */
export type SampleFigure = Pick<StageFigure, "id" | "art" | "faces" | "kind" | "weight" | "dark" | "height"> & { readonly feet: { readonly x: number; readonly y: number }; readonly box: Rect };

export type SampleLayout = { readonly size: { readonly w: number; readonly h: number }; readonly stage: Rect; readonly backdrop: string; readonly bandTop: number | null; readonly acting: string | null; readonly figures: readonly SampleFigure[] };

/** One step's cues: when each starts and how long it lasts, in ms at Normal, and its beats. */
export type SampleStep = { readonly key: string; readonly name: string; readonly cues: readonly { readonly at: number; readonly dur: number; readonly beats: readonly Beat[] }[] };

export type StageSample = {
  readonly game: string;
  /** The fight frame the layout and the turn start from. */
  readonly from: string;
  readonly layout: readonly SampleLayout[];
  readonly turn: readonly SampleStep[];
  readonly multiTarget: SampleStep | { readonly none: string };
  readonly multiHit: SampleStep | { readonly none: string };
};

/** A clock that never moves. */
const still: Clock = { now: () => 0, loop: () => undefined, frozen: () => true };

/** At most this many steps are tried looking for a multi-target and a multi-hit action. */
const SEARCH = 120;
/** At most this many card plays make the sample's turn before its end. */
const PLAYS = 8;

/**
 * Which actions are a card's play and which ends the turn: by the keys' first word, or the chassis's action kind (`play`,
 * `endTurn`). A game whose keys say otherwise names its words (`--play lay --end work` for block world's).
 */
export type TurnWords = { readonly play: string; readonly end: string };
const DEFAULT_WORDS: TurnWords = { play: "play", end: "end" };

const kindOf = (l: Legal<GameShape>): string | undefined => (typeof l.action === "object" && l.action !== null && "t" in l.action ? String((l.action as { readonly t: unknown }).t) : undefined);
const isPlay = (w: TurnWords) => (l: Legal<GameShape>): boolean => l.key.startsWith(w.play) || kindOf(l) === w.play;
const isEnd = (w: TurnWords) => (l: Legal<GameShape>): boolean => l.key.startsWith(w.end) || kindOf(l) === w.end || kindOf(l) === "endTurn";

/** One step taken on the engine and laid as the page lays its replay; null when the engine refuses it. */
function laidStep<G extends GameShape>(client: GameClient<G>, state: StateOf<G>, key: ActionKey): { readonly step: SampleStep; readonly state: StateOf<G> } | null {
  const e = client.engine;
  const before = e.observe(state);
  const got = e.step(state, key);
  if (!got.ok) return null;
  const after = e.observe(got.state);
  const shown = e.shown(got.log, before, after);
  const committed = { key, action: got.action, before, after, shown, lines: [], ended: e.ended(got.log) };
  const laid = layoutReplay(e.present(state), { shown, panels: client.cues.panels(committed) }, { engine: e, cues: client.cues as CueTable<G>, obs: after, before, timing: { level: "light", reach: () => 0, going: () => null } }, "normal");
  return { state: got.state, step: { key, name: e.name(before, key), cues: laid.cues.filter((c) => c.beats.length > 0).map((c) => ({ at: Math.round(c.at), dur: Math.round(c.dur), beats: c.beats })) } };
}

const attacks = (s: SampleStep): Extract<Beat, { beat: "attack" }>[] => s.cues.flatMap((c) => c.beats.filter((b): b is Extract<Beat, { beat: "attack" }> => b.beat === "attack"));

export function stageSample<G extends GameShape>(client: GameClient<G>, words: TurnWords = DEFAULT_WORDS): StageSample {
  const play = isPlay(words);
  const end = isEnd(words);
  const frame = client.frames.scripted(null).find((f) => f.save !== null && f.tags.includes("page:fight") && !f.tags.some((t) => /^(moment|drawer|intro|names|rest|scene)/.test(t)));
  if (frame === undefined) throw new Error(`${client.id} scripts no fight frame with a save: the sample starts from one`);
  const start = frame.save as StateOf<G>;

  const store = new Store<G>({ randomSeed: () => 1, strict: false, game: client, clock: still, storage: null, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(start);
  const model = store.getSnapshot().model;
  const layout = SAMPLE_SIZES.map((size): SampleLayout => {
    const b = boxFor(size);
    if (!b.ok) throw new Error(`no design box at ${size.w} by ${size.h}`);
    const scene = client.views.stage(model, b.box);
    if (scene === null) throw new Error(`${client.id}'s fight frame ${frame.id} stands no stage`);
    const { rect } = scene;
    return {
      size,
      stage: rect,
      backdrop: scene.backdrop,
      bandTop: scene.bandTop,
      acting: scene.acting,
      figures: scene.figures.map((f) => {
        const side = Math.round(f.height * 0.92);
        const feet = { x: Math.round(rect.x + f.feet.x), y: Math.round(rect.y + f.feet.y) };
        return { id: f.id, art: f.art, faces: f.faces, kind: f.kind, weight: f.weight, dark: f.dark, height: Math.round(f.height), feet, box: { x: feet.x - Math.round(side / 2), y: feet.y - side, w: side, h: side } };
      }),
    };
  });

  // One whole turn: card plays while the turn affords one, then its end, which plays the foes' turn.
  const turn: SampleStep[] = [];
  let state = start;
  for (let i = 0; i <= PLAYS; i++) {
    const legal = client.engine.legal(client.engine.observe(state)) as readonly Legal<GameShape>[];
    const card = i < PLAYS ? legal.find(play) : undefined;
    const pick = card ?? legal.find(end);
    if (pick === undefined) break;
    const got = laidStep(client, state, pick.key);
    if (got === null) break;
    turn.push(got.step);
    state = got.state;
    if (card === undefined) break;
  }

  // The first action, from the fight and the turns after it, whose attack is at several figures, and one of several hits.
  let multiTarget: SampleStep | null = null;
  let multiHit: SampleStep | null = null;
  for (const s of turn) {
    if (multiTarget === null && attacks(s).some((a) => a.at.length > 1)) multiTarget = s;
    if (multiHit === null && attacks(s).some((a) => a.hits > 1)) multiHit = s;
  }
  let tried = 0;
  let from = start;
  while ((multiTarget === null || multiHit === null) && tried < SEARCH) {
    const legal = client.engine.legal(client.engine.observe(from)) as readonly Legal<GameShape>[];
    if (legal.length === 0) break;
    for (const l of legal) {
      if (tried++ >= SEARCH) break;
      const got = laidStep(client, from, l.key);
      if (got === null) continue;
      if (multiTarget === null && attacks(got.step).some((a) => a.at.length > 1)) multiTarget = got.step;
      if (multiHit === null && attacks(got.step).some((a) => a.hits > 1)) multiHit = got.step;
    }
    // On to the next turn: every action of this one was tried from here, the foes' among them at its end.
    const next = legal.find(end) ?? legal.find(play) ?? legal[0]!;
    const got = laidStep(client, from, next.key);
    if (got === null) break;
    from = got.state;
  }
  const none = (what: string): { readonly none: string } => ({ none: `no action in ${tried} tried from ${frame.id} (each action at the start of each turn, the turns ended in turn) makes ${what}` });
  return { game: client.id, from: frame.id, layout, turn, multiTarget: multiTarget ?? none("an attack at more than one figure"), multiHit: multiHit ?? none("an attack of more than one hit") };
}
