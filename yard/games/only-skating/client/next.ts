// The pictures the player meets next, nearest first (the shell's `GameClient.nextPictures`: fetched behind the page, one
// at a time, so a story picture is there as its scene opens on a line of 60 to 90 KB a second; 2026-12-22): before a run
// the introduction's; the cards the fight she has just won offers; the kerb every page stands on; the cards of the deck; what the page after a won fight stands on; who stands on the act's map; the pages at the stops she may ride to next; the act's
// scenes in the order the map plays them, with the plate its pages stand on, and the next act's opening; the foes' heads; the cards a win or the shop may offer; each later act's scenes; and at the end
// every other picture a page draws. A figure's poses beside its idle are the flat stage's alone (`?nowebgl`), so they are
// never fetched ahead.

import type { Condition } from "../../../packages/core/src/index.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS } from "../content/keys.ts";
import { CUT_OUTS, FINAL_NAMES, art, cutOut, headOf, look } from "./art.tsx";
import { paintedBy } from "./deaths.ts";
import { BEFORE_VELVET, fallPicture } from "./fall.tsx";
import { INTRO } from "./intro.ts";
import { KERB_PIECES } from "./kerb.tsx";
import { printOf } from "./paper-map.tsx";
import type { SkateObs } from "./shape.tsx";
import { daemonAt } from "../mechanics/debt/daemons.ts";
import { LAST_GATE } from "../mechanics/debt/road.ts";
import { ART, plateNow } from "./shape.tsx";
import { heldAt, quitterOf } from "./quits.tsx";
import { HER, bossFoe, standsAt } from "./stop-figure.tsx";
import { told } from "./newcomer.ts";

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

/** The page of the fall of whoever ends the act. */
const fallAt = (boss: string | undefined): Picture => { const who = boss === undefined ? null : bossFoe(boss), fell = who === null ? null : fallPicture(art, who); return fell === null ? null : art.picture(fell.key); };

/** The pictures of an act's story, in the order it is played, and its plate. */
function storyOf(act: number, boss: string | undefined): readonly Picture[] {
  const played = (scenes: readonly string[]): readonly Picture[] =>
    scenes.flatMap((s) => [`scene.a${act}-${s}`, `scene.a${act}-${s}-any`]).filter((n) => FINAL_NAMES.includes(n) && mayPlay(n, boss)).map(final);
  return [
    ...played(SCENES.slice(0, 2)),
    art.picture(ART.plate(act)),
    ...played(SCENES.slice(2, -1)),
    fallAt(boss),
    ...played(SCENES.slice(-1)),
    ...FINAL_NAMES.filter((n) => n.startsWith(`scene.a${act}-`) && mayPlay(n, boss)).map(final),
  ];
}

/** Who comes up with her past the map's one stop that holds him. */
const heldOn = (o: SkateObs | null): Picture => {
  const held = o?.run.map === undefined ? null : heldAt(o.run.map as MapFacts), who = held === null ? null : quitterOf(held.relic);
  return who === null ? null : art.picture(who.art);
};

/** Who would come, and who does, for the gifts the gods hold out to her and for what she owes: as he stands on the map and beside the offer, and his head on the road of a slip. */
const daemonsFor = (o: SkateObs | null): readonly Picture[] => {
  if (o === null || o.run.map === undefined) return [];
  const act = Number(o.run.act), gods = new Set([...Object.values(o.gifts ?? {}).map((p) => p.god), ...o.gods.owed.map((d) => d.god)]);
  return act > LAST_GATE ? [] : [...gods].flatMap((god) => (Object.keys(o.gifts ?? {}).length > 0 || Object.keys(o.his ?? {}).length > 0 ? (["road", "gate"] as const).map((where) => daemonAt(god, act, where)) : [])).flatMap((k) => [art.picture(cutOut(k)), art.picture(headOf(k))]);
};

/** Whoever stands on an act's map, she first, and what its other stops are: of the bosses, those this run was dealt. */
const mapOf = (act: number, o: SkateObs | null): readonly Picture[] => [
  art.picture(HER),
  ...[dealtAt(o, act), ...(o?.run.map?.bosses ?? []).map((b) => String(b.case))].map((kase) => (kase === undefined ? null : bossFoe(kase))).map((who) => (who === null ? null : art.picture(cutOut(who)))),
  ...[
    ...["shop", "rest", "stash"].map((kind) => standsAt({}, kind)),
    ...Object.values(game.content.cases).filter((c) => c.act === act && (c.tier !== "boss" || o === null)).map((c) => standsAt(c, "fight")),
  ].map((who) => (who === null ? null : art.picture(who.art))),
  heldOn(o),
  ...daemonsFor(o),
];

/** What the pages at the stops are drawn with, by the stop's kind: the Shop but for what it sells (views.tsx, wheels-stands.tsx), the Rest (rest.tsx), with who sells there (sellers.tsx, which comes with those pages' script), and the Stash (stash.tsx). */
const STOP_PAGES: Readonly<Record<string, readonly string[]>> = {
  shop: ["person/wheels/shop", "thing/hide_remove", "thing/bolt"],
  rest: ["thing/rest", "thing/hang_rest", "thing/hang_upgrade", "char/villain/sit"],
  stash: ["thing/hide", "thing/hide_upgrade", "thing/hide_copy", "thing/hide_remove", "thing/hide_gold"],
};
/** Her ride along the map (ride.tsx), and the pages of the stops she may ride to next. */
const nextStops = (o: SkateObs | null): readonly Picture[] => {
  const map = o?.run.map as MapFacts | undefined;
  if (map === undefined) return [];
  const open = [...(map.next ?? []), ...(map.after ?? [])];
  return ["char/player/grind", ...map.stops.filter((s) => open.includes(s.id)).flatMap((s) => STOP_PAGES[s.kind] ?? [])].map((key) => art.picture(key));
};

/** The pictures of the introduction still before her, in its order: the one that stands there now is the page's own. */
function storyLeft(before: boolean): readonly Picture[] {
  const pictures = INTRO.screens!.map((s) => art.picture(s.picture));
  const store = told();
  if (store === null) return before ? pictures : [];
  const { shell } = store.getSnapshot();
  if (shell.intro) return pictures.slice(shell.introAt + 1);
  return shell.screen === "game" || store.story ? [] : pictures;
}

const cardsOf = (o: SkateObs | null): readonly Picture[] => [...new Set(o === null ? game.content.starterDeck.map(String) : o.run.deck.map((c) => String(c.card)))].map(card);

/** The pictures of these cards, each once. */
export const picturesOf = (cards: readonly { readonly card: string }[]): readonly string[] => [...new Set(cards.map((c) => card(String(c.card))))].filter((url): url is string => url !== null);

/** The cards a won fight offers. They come lying on their faces, so nothing on the page they come to says that their pictures are on their way (first.ts `needs`). */
export const offeredIn = (o: SkateObs | null): readonly string[] => (o?.screen.view === "reward" && o.screen.choice.choice === "card" ? picturesOf(o.screen.choice.options) : []);

/** The heads of these foes, by which a fight says who comes next and whom a ride hurts (stop-figure.tsx `FoeSign`), each once. */
export const headsOf = (foes: readonly string[]): readonly string[] => [...new Set(foes.map((f) => art.picture(headOf(f))))].filter((url): url is string => url !== null);

/** What an act's map lies on: the wall, the paper, the act's ground printed on it, and what is seen past its end: the dome, or what stands under the dust sheet. */
const groundOf = (act: number): readonly Picture[] => [...["wall", "paper", printOf(act)].map((n) => `thing/${n}`), act === BEFORE_VELVET ? "thing/dust_sheet" : "thing/dome"].map((key) => art.picture(key));
/** What it is drawn with: that, and whoever may stand on it. */
const pageOf = (act: number, o: SkateObs | null): readonly Picture[] => [...groundOf(act), ...mapOf(act, o)];

/** What a page after a won fight stands on. */
const wonGround = (o: SkateObs): readonly string[] => [plateNow(o), "thing/her_board", "thing/wall"];
const here = (list: readonly Picture[]): readonly string[] => [...new Set(list)].filter((url): url is string => url !== null);
/** Who and what stands at the stops of the map she comes to; what else may stand on it one day is only fetched ahead (`mapOf`). */
const standingOn = (o: SkateObs): readonly Picture[] => [
  HER,
  ...(o.run.map?.stops ?? []).map((s) => (s.been === "taken" ? "thing/hang_roped" : s.kind === LAST_STOP ? null : standsAt(s, s.kind in STOP_PAGES ? s.kind : "fight", o.run.act)?.art ?? null)),
  ...[dealtAt(o, o.run.act)].map((kase) => (kase === undefined ? null : bossFoe(kase))).map((who) => (who === null ? null : cutOut(who))),
].map((key) => (key === null ? null : art.picture(key)));
/**
 * What the page of this name is drawn with, by the shell's name of it: the page she leaves stands for these with what she
 * pressed filling, where the browser's picture of it stood still (first.ts `needs`; packages/shell/src/app/turn.ts).
 */
export function drawnWith(page: string, o: SkateObs): readonly string[] {
  const { act } = o.run, on = (keys: readonly string[]): readonly Picture[] => keys.map((key) => art.picture(key));
  if (page.startsWith("run")) return o.run.map === undefined ? [] : here([...groundOf(act), ...standingOn(o)]);
  if (page.startsWith("reward")) return here([...offeredIn(o), ...on(wonGround(o))]);
  if (page.startsWith("rest")) return here(on([plateNow(o), "thing/rest", "thing/hang_rest", "thing/hang_upgrade"]));
  if (!page.startsWith("service")) return [];
  if (o.screen.view !== "fence") return here([...cardsOf(o), art.picture(plateNow(o))]);
  return here([...o.screen.cards.map((c) => card(String(c.card.card))), ...on([...o.screen.relics.map((r) => ART.part(String(r.relic))), ...STOP_PAGES["shop"]!, plateNow(o)])]);
}
/** And with a run's first parts who gives them: she comes to it before the map. */
const wonOn = (o: SkateObs): readonly Picture[] => [
  ...wonGround(o),
  ...(o.run.relics.length > 0 ? [] : ["person/wheels/home", "thing/bolt", ...(game.content.firstChoice?.relics ?? []).map((id) => ART.part(String(id)))]),
].map((key) => art.picture(key));

/** The kerb at the foot of a fight and of every page after it, half of what a first fight brings: it came in under the cards. */
const kerb = (): readonly Picture[] => KERB_PIECES.map((name) => art.picture(name));

/** The pictures of a new run's first minute as she comes to them: the map, where her run opens on it (every one after her very first), what of the story is before her, the kerb her first fight stands on, and her cards. */
export const firstPictures = (): { readonly map: readonly Picture[]; readonly story: readonly Picture[]; readonly kerb: readonly Picture[]; readonly cards: readonly Picture[] } => ({
  map: told()?.story === true ? pageOf(1, null) : [],
  story: storyLeft(true),
  kerb: kerb(),
  cards: cardsOf(null),
});

/** Who may end a run's first act. */
const FIRST_BOSSES = Object.values(game.content.cases).flatMap((c) => (c.tier === "boss" && c.act === 1 ? [bossFoe(String(c.id))] : [])).filter((f) => f !== null);
/**
 * What a lost run's last page is drawn with (end.tsx): how she died of whoever stands there, her board, and whoever may wait in the next run (next-up.tsx).
 * Regression (the public page on a slow line, 1 January 2027): she lay there for four seconds before any of it came.
 */
function lastPage(o: SkateObs | null): readonly Picture[] {
  if (o?.screen.view !== "encounter") return [];
  return [...paintedBy(o.screen.enemies.filter((e) => e.hp > 0).map((e) => String(e.enemy))), "thing/her_board", ...FIRST_BOSSES.map(cutOut)].map((key) => art.picture(key));
}
/** Whether that may be the next page: at a hard fight and a boss's from the first turn, else once she is down to two fifths. */
const mayFall = (o: SkateObs | null): boolean => o?.screen.view === "encounter" && ((FIGHTS[o.screen.case.id.replace(/_/g, "-")]?.tier ?? "normal") !== "normal" || o.run.hp * 5 <= o.run.maxHp * 2);

export function nextPictures(o: SkateObs | null): readonly Picture[] {
  const act = o?.run.act ?? 1;
  const cards = Object.values(game.content.cards);
  const later = game.content.acts.map((a) => a.act).filter((a) => a > act), boss = dealtAt(o, act);
  const list = [
    ...(mayFall(o) ? lastPage(o) : []),
    ...storyLeft(o === null),
    ...offeredIn(o),
    ...kerb(),
    ...cardsOf(o),
    ...(o === null ? [] : wonOn(o)),
    ...pageOf(act, o),
    ...nextStops(o),
    ...lastPage(o),
    ...storyOf(act, boss),
    // The next act's opening is the page after this act's closing.
    ...later.slice(0, 1).flatMap((a) => storyOf(a, dealtAt(o, a)).slice(0, 1)),
    // A fight asks for the heads it needs itself (first.ts `needs`).
    ...CUT_OUTS.filter((n) => n.startsWith("sign/")).map(final),
    ...OFFERED.flatMap((r) => cards.filter((c) => c.rarity === r).map((c) => card(String(c.id)))),
    ...Object.keys(game.content.relics).map((id) => art.picture(ART.part(id))),
    ...later.flatMap((a) => storyOf(a, dealtAt(o, a))),
    ...FINAL_NAMES.filter((n) => !n.startsWith("char.") || n.endsWith(".idle")).map(final),
    ...CUT_OUTS.map(final),
  ];
  return [...new Set(list)];
}
