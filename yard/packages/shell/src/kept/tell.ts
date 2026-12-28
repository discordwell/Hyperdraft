// Tells a run by its log: it is stepped again by its own keys in the build that played it, each step told as it is while a run
// is played (tale.ts). For a run whose save held no story of it from its start. `tellRun` gives way after each step, so the page
// goes on while a long run is told. And what a run's last line alone says of it (`summed`). Pure: no DOM, no store.

import type { RunLog, RunLogAction, RunSummary } from "@yard/protocol";
import type { ActionKey, CardFace, Difficulty, GameShape, StateOf } from "../game.ts";
import { stateHash } from "../../../protocol/src/runlog/hash.ts";
import type { FightsKept } from "../lookback/kept.ts";
import { keptAfter, keptAt } from "../lookback/kept.ts";
import { seenIn } from "../session/seen.ts";
import { plainFace } from "../ui/sort.ts";
import type { CardKey, FightTold, KeptStory, StopTold } from "./story.ts";
import type { Told } from "./tale.ts";
import { counted, faceAt, storyAt, taleOf, toldOn } from "./tale.ts";

export type { Told } from "./tale.ts";

/** A name for an id this build has no word for any more. */
const spoken = (id: string): string => ((words) => `${words.slice(0, 1).toUpperCase()}${words.slice(1)}`)(id.replace(/[_-]+/g, " ").trim());

/** What a run's last line says of it, for a build that cannot step it: its fights, each with its turns and what it cost, and what it ended with. */
export function summed<G extends GameShape>(game: Told<G>, log: RunLog, model: unknown): KeptStory {
  // The shell's own last line says how the run ended and no more (session/record.ts); the chassis's says all of this.
  const said: Partial<RunSummary> | undefined = log.footer?.summary, faces: Record<CardKey, CardFace> = {};
  const face = (id: string): CardKey => {
    const card = id.replace(/\++$/, ""), tier = id.length - card.length, printed = game.wiki?.cardFace?.(card) ?? null;
    const now = printed === null ? null : (faceAt(printed, tier, () => game.upgradesOf?.(printed, model as never)) ?? printed);
    faces[id] = { ...(now ?? plainFace({ uid: 0, card, name: spoken(card), text: "", cost: null, type: "", rarity: "common" })), uid: 0, id: card, tier };
    return id;
  };
  const stops = (said?.cases ?? []).map((c): StopTold => {
    const fight: FightTold = { t: "fight", id: c.case, name: game.renamed?.[c.name] ?? c.name, foes: [], cost: c.hpLost, took: c.turns, result: c.how === "lost" ? "lost" : c.how === "open" ? null : "won", turns: [] };
    return { act: c.act, at: null, kind: null, name: null, parts: [fight] };
  });
  const relics = Object.fromEntries((said?.relics ?? []).map((r) => [r, { name: spoken(r), text: "" }]));
  const { hp, maxHp: most, gold } = said ?? {}, whole = hp !== undefined && most !== undefined && gold !== undefined && said?.deck !== undefined;
  const end = !whole ? null : { hp, most, gold, deck: counted(said.deck.map((c) => ({ card: face(c) })), (c) => c.card), relics: said.relics ?? [] };
  return { v: 1, acts: [], stops, faces, relics, end, whole: false, summed: true };
}

/** Whether this build is the one that played the run, and can step it again. */
export const sameBuild = <G extends GameShape>(game: Pick<Told<G>, "id" | "engine">, { game: of, build, setup }: RunLog["header"]): boolean =>
  of === game.id && build.schema === game.engine.schema && build.contentHash === game.engine.contentHash((setup as { readonly tuning?: string }).tuning ?? null);

/** What stepping a run again comes to: its story, and the fight it was lost in, for "Why did I lose?"; null where this build cannot begin it. */
export type Retold<G extends GameShape> = { readonly story: KeptStory; readonly fights: FightsKept<G> | null } | null;

/**
 * Steps a run again and tells it. `model`: the page's own now, which some games read a card's better face with. A step this
 * build refuses, or a state that is not the one recorded, ends the story there, and it says so (`KeptStory.whole`).
 */
export function* tellRun<G extends GameShape>(game: Told<G>, log: RunLog, model: unknown): Generator<void, Retold<G>, void> {
  const { engine } = game, { header } = log, page = (): unknown => model;
  const setup = header.setup as unknown as { readonly seed: number; readonly difficulty: Difficulty; readonly tuning?: string; readonly profile?: unknown };
  const variant = setup.tuning ?? null;
  if (!sameBuild(game, header)) return null;
  let state: StateOf<G>;
  try {
    state = game.begins?.(header) ?? engine.newRun({ seed: setup.seed, difficulty: setup.difficulty, variant }, engine.profiles.parse(setup.profile ?? null));
  } catch {
    return null;
  }
  if (stateHash(state) !== header.start) return null;
  let obs = seenIn(engine, state), fights: FightsKept<G> | null = keptAt(engine, state), tale = taleOf(game, obs, page), whole = true;
  for (const act of log.actions) {
    const next = stepped(engine, state, act);
    if (next === null) {
      whole = false;
      fights = null;
      break;
    }
    const key = act.key as ActionKey, after = seenIn(engine, next.state), marks = engine.marks?.(next.log, obs, after) ?? [];
    tale = toldOn(game, tale, key, obs, after, marks, next.log, page);
    fights = keptAfter(fights, key, marks, next.state, engine.ended(next.log));
    [state, obs] = [next.state, after];
    yield;
  }
  if (log.footer !== null && whole && stateHash(state) !== log.footer.hash) whole = false;
  return { story: { ...storyAt(game, tale, obs, page), whole: whole && tale.whole }, fights };
}

function stepped<G extends GameShape>(engine: Told<G>["engine"], state: StateOf<G>, act: RunLogAction) {
  try {
    const r = engine.step(state, act.key as ActionKey);
    return r.ok && (act.hash === undefined || stateHash(r.state) === act.hash) ? r : null;
  } catch {
    return null;
  }
}
