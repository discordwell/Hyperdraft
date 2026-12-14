// Delve's fixtures (the G2 architect, 2026-12-12; shape.tsx `FixtureId`): content a scripted frame stands in for until
// the pack holds it, so every screen of the screen list is built and drawn before the content exists
// (harness/stages/G2.md; G4.wire.md puts "the screens built on fixtures" together with the content). Each fixture names
// the stage whose content replaces it. The engine observes and steps a state that names a fixture against `gameOf(s)`,
// the pack under the run's tuning with the fixture's content, and every other state against the pack; nothing the
// engine makes names one (engine.tsx).
//
// The G2 fixtures unit (2026-12-12) wrote the content: five keepsakes and a pool piece's opening line. A frame builds
// its page from a real state of the run with `offerKeepsakes` and `holdKeepsakes`, in the shape the core gives its own
// reward pages, so every take and leave on it is the core's own legal action, stepped by the core.

import type { CaseId, Game, GameState, RelicDef, RelicId, RelicRarity, RewardChoice } from "../../../packages/core/src/index.ts";
import { HERO, gameForRun, indexById, legalActions, relicId } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import type { DelveState, FixtureId } from "./shape.tsx";

/** A fixture: what it stands in for, whose content replaces it, and the pack with it added. */
export type Fixture = {
  readonly id: FixtureId;
  /** What it stands in for and the stage that writes the real thing ("the keepsakes, A3's pool"). Never a player's words. */
  readonly stands: string;
  /** The pack with the fixture's content added; everything the pack holds stays as it is. */
  readonly content: (pack: Game) => Game;
};

// ---- the keepsakes ---------------------------------------------------------------------------------------------------

const keepsake = (key: string, name: string, rarity: RelicRarity, says: string): RelicDef => ({
  id: relicId(`delve_keepsake_${key}`),
  name,
  rarity,
  // A stand-in does nothing in play: its words are its `says` (core RelicDef.says), and A3 writes what each does.
  passives: { triggers: [], statics: [] },
  says,
});

/**
 * Mechanic synthesis 7.1's five drafts, named as this world's things (story section 12; VOICE.md, "What stays plain").
 * The three that lift a road are a boss's (rarity `boss`), so a boss's one of three is a road each. The two on the noise
 * are a harder fight's choice of two and a find's.
 */
const KEEPSAKE_DEFS: readonly RelicDef[] = [
  // The cairn road: the Work spent building the first Cairn.
  keepsake("waymark", "Waymark Stone", "boss", "Each fight opens with a Cairn on the first block."),
  // The mason: the same, for the first wall.
  keepsake("line", "Waller's Line", "boss", "Each fight opens with a Drystone Wall on the first block."),
  // The smith: the ore for one step of Temper's count.
  // G2 r1 p1 (looker-first-timer F7): "stone edge" and "worked" were words no card or tooltip used.
  keepsake("band", "Bluesilver Band", "boss", "Your first Pick each fight is a tier higher."),
  // The noise's bill in later fights (B1.4-risk-relics: it softens the risk's cost).
  // G2 r1 p1 (looker-first-timer F7): "a spike's ring" and "the act's count" were shown nowhere before Act 1's end.
  keepsake("fleece", "Fleece Wrap", "uncommon", "Your walls make no noise."),
  // The noise's upside (B1.4-risk-relics: it raises the risk's upside).
  keepsake("rod", "Hazel Rod", "rare", "Shows the next two things your noise will wake, and ore you dig counts half again at the forge."),
];

/**
 * The keepsakes the `keepsakes` fixture adds, as relics whose words are their own (`RelicDef.says`): mechanic synthesis
 * 7.1's drafts, three a road and two on the noise, named in this world's words (story section 12). The art table's
 * `relic/<id>` (shape.tsx `keepsakeArt`) stands in for each picture.
 */
export const KEEPSAKES: readonly RelicId[] = KEEPSAKE_DEFS.map((d) => d.id);

/** The pack with the keepsakes among its relics. */
const withKeepsakes = (pack: Game): Game => ({ ...pack, content: { ...pack.content, relics: { ...pack.content.relics, ...indexById(KEEPSAKE_DEFS) } } });

// ---- the piece -------------------------------------------------------------------------------------------------------

/**
 * The fight the `piece` fixture gives an opening line, a pool piece's (story section 7: "a line that says what you
 * find"), and the line's words: Bear in the Hill, said as story section 7.1's table says what is found there. The story's
 * own line for it (bible/story.ts `a1.bear`) holds 13 words, over the 12 a line said over the stage holds (core `Line`,
 * lint 20; the shell's CAPTION_WORDS); the table's says it in 11, narrated.
 */
export const PIECE: { readonly case: CaseId; readonly says: string } = { case: fightId(4), says: "Your pick breaks into a cave, and a bear wakes up." };

function withPiece(pack: Game): Game {
  const kase = pack.content.cases[PIECE.case];
  if (kase === undefined) throw new Error(`fixtures.ts: the pack has no fight ${PIECE.case} for the piece's line`);
  return { ...pack, content: { ...pack.content, cases: { ...pack.content.cases, [PIECE.case]: { ...kase, opening: { who: HERO, says: PIECE.says } } } } };
}

/**
 * Whether the line `s`'s stage holds is narration, said by no one. A pool piece's line is the narrator's (story section 7;
 * bible/story.ts `n(...)`), but the core's `Line` has a speaker and no narrator, so the piece's line is written as the
 * hero's, and the page drew "Wren" over "Your pick breaks into a cave" (G2 verifier, finding 1). The Great Tor's opening
 * is the hero's too, and hers to say ("You're not walking over my house."), so the hero's speaker alone tells nothing:
 * the state on the piece fixture says its line is narrated until the core's line can (ask G2-narrated-line).
 */
export function narrated(s: Pick<DelveState, "inner" | "fixture">): boolean {
  const e = s.inner.screen;
  return s.fixture === "piece" && e.screen === "encounter" && e.enc.caseId === PIECE.case && e.enc.stage.line === "opening";
}

export const FIXTURES: Readonly<Record<FixtureId, Fixture>> = {
  keepsakes: { id: "keepsakes", stands: "the keepsakes, A3's pool", content: withKeepsakes },
  piece: { id: "piece", stands: "a pool piece's opening line, A4's acts", content: withPiece },
};

// ---- the game a state is played against ------------------------------------------------------------------------------

const made = new WeakMap<Game, Map<FixtureId, Game>>();

/**
 * `base` (the pack, or the pack under a run's tuning) with fixture `id`'s content, one Game object for each base and
 * fixture; `base` itself for none. Add a fixture over the run's tuning (`gameOf`), never before it: a named tuning is
 * made from the pack as written and drops what was added first (core tunings.ts `withNamedTuning`).
 */
export function fixtureGame(id: FixtureId | undefined, base: Game = game): Game {
  if (id === undefined) return base;
  let byId = made.get(base);
  if (byId === undefined) made.set(base, (byId = new Map()));
  let out = byId.get(id);
  if (out === undefined) byId.set(id, (out = FIXTURES[id].content(base)));
  return out;
}

/** The game a state is observed and stepped against: the pack under its run's tuning, with the state's fixture. */
export const gameOf = (s: Pick<DelveState, "inner" | "fixture">): Game => fixtureGame(s.fixture, gameForRun(game, s.inner.run));

/** A state put on a fixture: the same state, observed and stepped from now on against its fixture's game. A state holds one. */
export function withFixture(s: DelveState, id: FixtureId): DelveState {
  if (s.fixture !== undefined && s.fixture !== id) throw new Error(`fixtures.ts: the state is on the ${s.fixture} fixture, not ${id}`);
  return { ...s, fixture: id };
}

// ---- the keepsakes' pages ----------------------------------------------------------------------------------------------

/** How a keepsake is offered (core `RewardView.choice`): beside a harder fight's card, a boss's one of three, a find. */
export type KeepsakeOffer = "eliteRelic" | "bossRelic" | "prizeRelic";

/** The keepsakes each offer draws from, by rarity, as the core's pools do (run/rewards.ts `relicPool`, `rollChoice`). */
const POOL: Readonly<Record<KeepsakeOffer, readonly RelicRarity[]>> = { eliteRelic: ["common", "uncommon", "rare"], bossRelic: ["boss"], prizeRelic: ["common", "uncommon", "rare"] };

/** The first `n` keepsakes an offer draws from that the run does not hold. */
function offered(inner: GameState, offer: KeepsakeOffer, n: number): RelicId[] {
  const pool = KEEPSAKE_DEFS.filter((d) => POOL[offer].includes(d.rarity) && !inner.run.relics.includes(d.id)).map((d) => d.id);
  if (!Number.isInteger(n) || n < 1 || n > pool.length) throw new Error(`fixtures.ts: ${offer} offers 1 to ${pool.length} keepsakes the run does not hold, not ${n}`);
  return pool.slice(0, n);
}

/**
 * What a reward page follows, as the core's own pages are: the run's first choice, the choice of a prize stop stood on
 * (on its own row's day: core run/rewards.ts `openPrize`), or a fight's reward, by the fight's tier.
 */
function rewardOf(inner: GameState): "opening" | "prize" | "normal" | "elite" | "boss" | null {
  const screen = inner.screen;
  if (screen.screen !== "reward") return null;
  if (screen.opening === true) return "opening";
  const map = inner.run.map;
  const here = map?.stops.find((x) => x.id === map.at);
  if (here !== undefined && game.content.map?.kinds[here.kind]?.does.does === "prize" && inner.run.day === here.row + 1) return "prize";
  const last = inner.run.lastEncounter;
  return last === null ? null : (game.content.cases[last.case]?.tier ?? null);
}

/** Where each offer stands: after a harder fight, after a boss, at a prize stop (a find in the ground). */
const STANDS: Readonly<Record<KeepsakeOffer, ReturnType<typeof rewardOf>>> = { eliteRelic: "elite", bossRelic: "boss", prizeRelic: "prize" };

/**
 * `s` (a reward page: a harder fight's, a boss's, or a prize stop's for a find) as the page that offers `n` of the
 * fixture's keepsakes the way `offer` says, on fixture `keepsakes`. The choice opens before the page's own (the core's
 * order: a relic before the card, run/rewards.ts `closeCase` and `openPrize`), and each keepsake is taken by its own
 * legal action; a find is left by the core's `leaveRelic`. The core gives a boss's and a harder fight's relic choice no
 * leave (ask G2-keepsake-leave), so a page that would offer one keepsake and no leave is refused: a page with one
 * choice is no page (WORDS.md rule 8). A harder fight's is a choice of two meanwhile (core rule 100, ruling 23).
 */
export function offerKeepsakes(s: DelveState, offer: KeepsakeOffer, n: number): DelveState {
  const screen = s.inner.screen;
  const of = rewardOf(s.inner);
  if (screen.screen !== "reward" || of !== STANDS[offer]) throw new Error(`fixtures.ts: ${offer} stands on a reward page after ${STANDS[offer]}, not on ${of ?? screen.screen}`);
  const head: RewardChoice = { choice: offer, options: offered(s.inner, offer, n) };
  const on = withFixture(s, "keepsakes");
  const out: DelveState = { ...on, inner: { ...on.inner, screen: { ...screen, queue: [head, ...screen.queue] } } };
  const answers = legalActions(gameOf(out), out.inner).filter((l) => l.action.t === "takeRelic" || l.action.t === "leaveRelic");
  if (answers.length < 2) throw new Error(`fixtures.ts: ${offer} of ${n} keepsake with no leave is a page with one choice`);
  return out;
}

/** `s` with the run holding the fixture's first `n` keepsakes, on fixture `keepsakes`: the run bar's keepsakes. */
export function holdKeepsakes(s: DelveState, n: number): DelveState {
  if (!Number.isInteger(n) || n < 1 || n > KEEPSAKES.length) throw new Error(`fixtures.ts: the run holds 1 to ${KEEPSAKES.length} keepsakes, not ${n}`);
  const held = s.inner.run.relics;
  const on = withFixture(s, "keepsakes");
  return { ...on, inner: { ...on.inner, run: { ...on.inner.run, relics: [...held, ...KEEPSAKES.slice(0, n).filter((r) => !held.includes(r))] } } };
}
