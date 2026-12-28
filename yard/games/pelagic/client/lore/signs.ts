// Every sign the game draws, once each, in the order one meets them: what RULES opens on (front.tsx), and what stands beside
// a word on its page (page.tsx). A sign with a word of the game's leads to that word's page and says what it says; one that
// belongs to a single hunter leads to that hunter, once it has been met.
//
// The claw, the round mouth and the shut eye each stand here twice, in her colour and in the hunt's: on the page too the
// colour says whose strike, meal or wait it is, and each has a word of its own (content/terms.ts).

import { KINDS } from "../../content/map.ts";
import { hunterOf } from "../../content/keys.ts";
import { idOf } from "../../mechanics/fall/data.ts";
import { STOP_TERM, TERM } from "../../content/term-ids.ts";
import { FALL } from "../../mechanics/types.ts";
import type { PileKind } from "../pile-mark.tsx";
import type { Colour, GlyphName, StopKind } from "../shape.tsx";
import { THING } from "../shape.tsx";

/** In whose colour it stands: hers, the hunt's, a mana's own, or the page's letters'. */
export type Of = "hers" | "hunt" | Colour | "plain";
type Place = Exclude<StopKind, "last">;
/** What is drawn: a mark; a source as it lies over her cup; a young one's empty beads; a pile; a card's stars; or who lives at a stop of the map. */
export type Drawn = { readonly glyph: GlyphName } | { readonly source: Colour } | { readonly young: number } | { readonly pile: PileKind } | { readonly stars: number } | { readonly stop: Place };
export type Sign<D extends Drawn = Drawn> = {
  readonly drawn: D;
  readonly of: Of;
  /** The page it leads to. */
  readonly page: string;
  /** Its name and what it says, where the page's own name and first line are another thing's. */
  readonly name?: string;
  readonly says?: string;
};
type Own = Pick<Sign, "name" | "says">;

const sign = <const D extends Drawn>(drawn: D, of: Of, page: string, own: Own = {}): Sign<D> => ({ drawn, of, page, ...own });
const mark = <const G extends GlyphName>(glyph: G, of: Of, term: string, own?: Own) => sign({ glyph }, of, THING.term(term), own);
const hers = <const G extends GlyphName>(glyph: G, term: string, own?: Own) => mark(glyph, "hers", term, own);
const its = <const G extends GlyphName>(glyph: G, term: string, own?: Own) => mark(glyph, "hunt", term, own);
/** One that a single hunt draws. */
const only = <const G extends GlyphName>(glyph: G, fight: string, name: string, says: string) => sign({ glyph }, "hunt", THING.foe(idOf(hunterOf(fight))), { name, says });
const stop = (kind: Place) => sign({ stop: kind }, "plain", THING.term(STOP_TERM[kind]), { name: KINDS[kind].word });

/** The signs together with what they are about, in the order a player comes to them. */
export const GROUPS = [
  { name: "Your turn", signs: [
    hers("strike", TERM.strike), hers("guard", TERM.guard), hers("eat", TERM.eat), hers("wait", TERM.wait), hers("act", TERM.act), hers("rise", TERM.rise), hers("dies", TERM.sink),
    hers("biggest", TERM.size, { name: "Your biggest" }), hers("smallest", TERM.size, { name: "Your smallest" }), hers("crowd", TERM.follower, { name: "Your followers" }),
  ] },
  { name: "The hunt's turn", signs: [
    its("strike", TERM.strikeIntent), its("through", TERM.through), its("beckon", TERM.beckon), its("gape", TERM.gape), its("tail", TERM.tail), its("swallow", TERM.swallow),
    its("eat", TERM.eatIntent), its("grow", TERM.grow), its("wait", TERM.waitIntent), its("call", TERM.call), its("dark", TERM.dark),
    its("hidden", TERM.dark, { name: "Not known", says: "A dark strike may change this number, and nobody knows by how much." }),
  ] },
  { name: "On the hunter", signs: [
    its("frenzies", TERM.stages, { name: "Frenzy" }), its("life", TERM.hunter, { name: "Its health" }),
    sign({ glyph: "away" }, "hunt", THING.rule(`${FALL}.win`), { name: "Swims away", says: "The hunter leaves, and you have won." }),
    only("dive", "a1-mackerel", "Dives", "In this turn it is out of the way: it strikes nobody."),
    only("ring", "a1-humpback", "Its ring", "It takes places from your floor."),
    only("wakes", "a2-seal", "Wakes", "On this turn it wakes by itself."),
    only("hunts", "a2-blackfish", "Runs again", "On this turn it strikes as hard as at first."),
    only("air", "a3-goosebeak", "Goes up for air", "With its last breath it is gone, and you have won."),
    only("sword", "boss-1", "His sword", "A guard that lives through it keeps it."),
    only("lamp", "boss-2", "Her light", "While it burns, whoever strikes her is held in her mouth."),
    only("clasp", "boss-2b", "Her arms", "Each one that holds you makes every strike 1 harder."),
  ] },
  { name: "The ink", signs: [hers("ink", TERM.ink), mark("glow", "glow", TERM.glow), mark("drift", "drift", TERM.drift), mark("heat", "heat", TERM.heat)] },
  { name: "Food and mana", signs: [
    mark("fall", "plain", TERM.fall), sign({ source: "glow" }, "plain", THING.term(TERM.source)), sign({ glyph: "glow-drift" }, "plain", THING.term(TERM.source), { name: "One of two colours", says: "Mana that pays for either, once." }), mark("generic", "plain", TERM.mana), mark("stones", "plain", TERM.stones), mark("catch", "plain", TERM.catch),
  ] },
  { name: "How one stands", signs: [
    mark("tapped", "plain", TERM.tapped), mark("stung", "plain", TERM.stung), mark("dazzled", "plain", TERM.dazzled), mark("grown", "plain", TERM.grown), sign({ young: 3 }, "plain", THING.term(TERM.young)),
    sign({ glyph: "health" }, "hers", THING.rule("health")),
  ] },
  { name: "Your cards", signs: [sign({ glyph: "gang" }, "plain", THING.rule(`${FALL}.deck`), { name: "The gang", says: "Who goes down with you and who stays home." }), sign({ pile: "unseen" }, "plain", THING.term(TERM.draw)), mark("draws", "plain", TERM.draw, { name: "Cards to draw", says: "You draw this many as the strike beside it reaches you." }), sign({ pile: "spent" }, "plain", THING.term(TERM.spent)), mark("practise", "plain", TERM.practised), sign({ stars: 3 }, "plain", THING.rule("rarity"))] },
  { name: "The way down", signs: [stop("fight"), stop("hard"), stop("unknown"), stop("shop"), stop("rest"), stop("whale"), stop("treasure")] },
] as const;

/** Marks of the game's that no page draws by themselves: the map's places stand there as who lives in them, and these as pictures or not at all (a round, as the shell of END TURN); one pearl of two colours stands for all that are parted. */
const NOWHERE = ["glow-heat", "drift-heat", "any-colour", "circles", "new", "source", "keepsake", "depth", "map", "stop-fight", "stop-hard", "stop-unknown", "stop-shop", "stop-rest", "stop-whale", "stop-treasure", "stop-last", "round"] as const satisfies readonly GlyphName[];

/** A mark with no place in RULES does not typecheck: whoever saw it would look for it here in vain. */
type Placed = Extract<(typeof GROUPS)[number]["signs"][number]["drawn"], { readonly glyph: GlyphName }>["glyph"];
export const FOUND: Readonly<Record<Exclude<GlyphName, Placed | (typeof NOWHERE)[number]>, "put it into a group above">> = {};

export const SIGNS: readonly Sign[] = GROUPS.flatMap((g): readonly Sign[] => g.signs);
/** The signs that lead to each page. */
export const SIGNS_OF: ReadonlyMap<string, readonly Sign[]> = SIGNS.reduce((all, s) => all.set(s.page, [...(all.get(s.page) ?? []), s]), new Map<string, readonly Sign[]>());
