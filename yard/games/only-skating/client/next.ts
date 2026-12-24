// The pictures the player meets next, nearest first (the shell's `GameClient.nextPictures`: fetched behind the page, one
// at a time, so a story picture is there as its scene opens on a line of 60 to 90 KB a second; 2026-12-22): before a run
// the introduction's; the kerb every page stands on; the cards of the deck; the foes' heads; who stands on the act's map; the act's scenes in the order the map plays
// them, with the plate its pages stand on, and the next act's opening; the cards a win or the shop may offer; each later act's scenes; and at the end
// every other picture a page draws. A figure's poses beside its idle are the flat stage's alone (`?nowebgl`), so they are
// never fetched ahead.

import type { ShellState } from "../../../packages/shell/src/game.ts";
import type { Condition } from "../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { CUT_OUTS, FINAL_NAMES, art, cutOut, headOf, look } from "./art.tsx";
import { INTRO } from "./intro.ts";
import { KERB_PIECES } from "./kerb.tsx";
import { printOf } from "./paper-map.tsx";
import type { SkateObs } from "./shape.tsx";
import { ART } from "./shape.tsx";
import { bossFoe, standsAt } from "./stop-figure.tsx";

type Picture = string | null;

/** An act's scenes as its map comes to them (content/map.ts), by the part of their key after the act. */
const SCENES = ["open", "home", "rest", "mid", "late", "close"] as const;
/** The rarities a win offers, the commonest first. */
const OFFERED = ["common", "uncommon", "rare"] as const;

const card = (id: string): Picture => { const key = look.cardArt(id); return key === null ? null : art.picture(key); };
const final = (name: string): Picture => art.picture(name);

/** The scenes that play only where one boss was dealt, or another was (bible/story.ts `his`): what each asks, by its picture. */
const ASKS: ReadonlyMap<string, readonly Condition[]> = new Map(
  [...(game.content.map?.scenes ?? []).map((s) => s.panels), ...game.content.acts.flatMap((a) => [a.opening ?? [], a.closing ?? []])]
    .flat(2)
    .map((p) => [p.panel.replace("/", "."), p.when]),
);
/** Who waits at the end of an act, as the page knows it: this act's and those the map tells ahead. */
const dealtAt = (o: SkateObs | null, act: number): string | undefined => (o?.run.act === act ? o.run.map?.stops.find((s) => s.kind === LAST_STOP)?.case : o?.run.map?.bosses?.find((b) => b.act === act)?.case);
/** Whether a scene's picture may be this run's, who was dealt `boss` for its act: another boss's never is. */
const mayPlay = (name: string, boss: string | undefined): boolean => boss === undefined || (ASKS.get(name) ?? []).every((c) => c.cond !== "boss" || (c.case === boss) === c.is);

/** The pictures of an act's story, in the order it is played, and its plate. */
function storyOf(act: number, boss: string | undefined): readonly Picture[] {
  const played = (scenes: readonly string[]): readonly Picture[] =>
    scenes.flatMap((s) => [`scene.a${act}-${s}`, `scene.a${act}-${s}-any`]).filter((n) => FINAL_NAMES.includes(n) && mayPlay(n, boss)).map(final);
  return [
    ...played(SCENES.slice(0, 2)),
    art.picture(ART.plate(act)),
    ...played(SCENES.slice(2)),
    ...FINAL_NAMES.filter((n) => n.startsWith(`scene.a${act}-`) && mayPlay(n, boss)).map(final),
  ];
}

/** Whoever stands on an act's map, and what its other stops are: of the bosses, those this run was dealt. */
const mapOf = (act: number, o: SkateObs | null): readonly Picture[] => [
  ...[dealtAt(o, act), ...(o?.run.map?.bosses ?? []).map((b) => String(b.case))].map((kase) => (kase === undefined ? null : bossFoe(kase))).map((who) => (who === null ? null : art.picture(cutOut(who)))),
  ...[
    ...["shop", "rest", "stash"].map((kind) => standsAt({}, kind)),
    ...Object.values(game.content.cases).filter((c) => c.act === act && (c.tier !== "boss" || o === null)).map((c) => standsAt(c, "fight")),
  ].map((who) => (who === null ? null : art.picture(who.art))),
];

/** What the page's store says of the story: whether it was told here before, and where the page stands (app/store.ts). */
type Told = { readonly story: boolean; inTutorial(): unknown; atWork(): boolean; getSnapshot(): { readonly shell: Pick<ShellState, "intro" | "introAt" | "screen"> } };
let told: Told | null = null, isNew = false;
/** The title gives its store (cover.tsx), and so does the story, for a run begun on the page before the script has seen no title: a run opens with the story only for somebody who has not had it, and TUTORIAL is lit for one who has `never` played. Null: a page with neither. */
export const storyFrom = (store: Told | null, never = isNew): void => void ([told, isNew] = [store, never]);
/** Whether the tutorial is what comes first (first.ts): nobody has played here, and no run has begun since. */
export const lessonFirst = (): boolean => isNew && (told?.getSnapshot().shell.screen !== "game" || told.inTutorial() !== null);

/** The pictures of the introduction still before her, in its order: the one that stands there now is the page's own. */
function storyLeft(before: boolean): readonly Picture[] {
  const pictures = INTRO.screens!.map((s) => art.picture(s.picture));
  if (told === null) return before ? pictures : [];
  const { shell } = told.getSnapshot();
  if (shell.intro) return pictures.slice(shell.introAt + 1);
  return shell.screen === "game" || told.story ? [] : pictures;
}

/** Whether a run may be about to begin: it was asked for and the page finds out on which build, or no page has given its store yet. */
export const mayBegin = (): boolean => told === null || told.atWork();

/** The picture of the introduction she looks at, and the one after it; none outside it. */
export function storyNow(): readonly string[] {
  const shell = told?.getSnapshot().shell;
  return shell?.intro === true ? INTRO.screens!.slice(shell.introAt, shell.introAt + 2).map((s) => art.picture(s.picture)).filter((url): url is string => url !== null) : [];
}

const cardsOf = (o: SkateObs | null): readonly Picture[] => [...new Set(o === null ? game.content.starterDeck.map(String) : o.run.deck.map((c) => String(c.card)))].map(card);

/** The pictures of these cards, each once. */
export const picturesOf = (cards: readonly { readonly card: string }[]): readonly string[] => [...new Set(cards.map((c) => card(String(c.card))))].filter((url): url is string => url !== null);

/** The heads of these foes, by which a fight says who comes next and whom a ride hurts (stop-figure.tsx `FoeSign`), each once. */
export const headsOf = (foes: readonly string[]): readonly string[] => [...new Set(foes.map((f) => art.picture(headOf(f))))].filter((url): url is string => url !== null);

/** What an act's map is drawn with: the wall, the paper, the act's ground printed on it, the dome, and whoever may stand on it. */
const pageOf = (act: number, o: SkateObs | null): readonly Picture[] => [...["wall", "paper", printOf(act), "dome"].map((n) => art.picture(`thing/${n}`)), ...mapOf(act, o)];

/** The kerb at the foot of a fight and of every page after it, half of what a first fight brings: it came in under the cards. */
const kerb = (): readonly Picture[] => KERB_PIECES.map((name) => art.picture(name));

/** The pictures of a new run's first minute as she comes to them: the map, where her run opens on it (every one after her very first), what of the story is before her, the kerb her first fight stands on, and her cards. */
export const firstPictures = (): { readonly map: readonly Picture[]; readonly story: readonly Picture[]; readonly kerb: readonly Picture[]; readonly cards: readonly Picture[] } => ({
  map: told?.story === true ? pageOf(1, null) : [],
  story: storyLeft(true),
  kerb: kerb(),
  cards: cardsOf(null),
});

export function nextPictures(o: SkateObs | null): readonly Picture[] {
  const act = o?.run.act ?? 1;
  const cards = Object.values(game.content.cards);
  const later = game.content.acts.map((a) => a.act).filter((a) => a > act), boss = dealtAt(o, act);
  const list = [
    ...storyLeft(o === null),
    ...kerb(),
    ...cardsOf(o),
    ...CUT_OUTS.filter((n) => n.startsWith("sign/")).map(final),
    ...pageOf(act, o),
    ...storyOf(act, boss),
    // The next act's opening is the page after this act's closing.
    ...later.slice(0, 1).flatMap((a) => storyOf(a, dealtAt(o, a)).slice(0, 1)),
    ...OFFERED.flatMap((r) => cards.filter((c) => c.rarity === r).map((c) => card(String(c.id)))),
    ...Object.keys(game.content.relics).map((id) => art.picture(ART.part(id))),
    ...later.flatMap((a) => storyOf(a, dealtAt(o, a))),
    ...FINAL_NAMES.filter((n) => !n.startsWith("char.") || n.endsWith(".idle")).map(final),
    ...CUT_OUTS.map(final),
  ];
  return [...new Set(list)];
}
