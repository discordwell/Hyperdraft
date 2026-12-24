// The one sign of a foe's own rule, under his feet from the first turn on (2026-12-24, as asked, after a stranger who laid
// Drive Home four times on a Risen Stone: "4 more" stood under him, was read as four more foes, "and the rule that decides
// the fight lies in there"). "In its place stands the ONE sign of the foe's own rule, from the first turn on, before any
// card is laid ... every foe whose rule changes what my next card does or costs. A foe with no such rule shows health and
// nothing." Nor does one whose rule stands on her block already (`NO_RULE_SIGN`).
//
// One sign for one thing in the whole game: no two rules here share a glyph but where they are one rule (the two Diggers,
// the two Menders), and what a foe does to a thing of hers wears the same glyph
// there (signs.tsx `SIGN`). What each says is the foe's own sentence (course/foes `brief`), so no word of a rule is written here.

import { BADGER } from "../content/act1/foes.ts";
import { BREATH } from "../content/act2/foes.ts";
import type { FoeSign } from "../mechanics/types.ts";
import { SHOCK, SHOCK_HARDER } from "../mechanics/course/foes/eel.ts";
import { SPLITS } from "../mechanics/course/foes/stone.ts";
import { NOISE_TUNING, noiseNumber } from "../mechanics/noise/tuning.ts";
import type { CourseView, GlyphName } from "./shape.tsx";
import type { Mark } from "./table.tsx";

type Foe = CourseView["foes"][number];
/** What a rule's number is read from beside the foe himself. */
export type RuleAt = {
  readonly hard: boolean;
  /** An act's harder fight. */
  readonly elite: boolean;
  /** His health now and the most he has. */
  readonly hp: number;
  readonly max: number;
  /** How many Standing Stones stand. */
  readonly ring: number;
  /** The ore in the stone as the page stands, less what the row as laid takes out of it. */
  readonly ore: number;
  /** What the foes will do in the Work as laid and in their turn after it. */
  readonly signs: readonly FoeSign[];
};
/** `said`: his number as he writes it ("0/3", "=3"), where it is not `n` alone. */
type Rule = { readonly glyph: GlyphName; readonly n?: number; readonly said?: string; /** His rule's name over its sentence, its number in it. */ readonly title: string };

/** How many of a kind of sign he will make. */
const comes = (f: Foe, at: RuleAt, kind: FoeSign["kind"]): number => at.signs.filter((s) => s.kind === kind && s.foe === f.uid).length;
/** The most one card can take from him: down to the end of the coil he is in. */
const toCoilsEnd = (hp: number, coil: number): number => hp - Math.floor((hp - 1) / coil) * coil;

/** The noise the Badger asleep has heard of what wakes him, as its count is written. */
const heardSaid = (heard: number): string => `${noiseNumber(heard)}/${NOISE_TUNING.mark}`;

const DIGGER = (): Rule => ({ glyph: "broken", title: "Comes up through a block" });
const MENDER = (f: Foe): Rule | null => ((f.n ?? 0) > 0 ? { glyph: "got-up", title: "Gets the fallen up" } : null);

/** Each foe's rule by its key (course/foes `FOES`); null where it asks nothing now. */
const RULES: { readonly [ask: string]: ((f: Foe, at: RuleAt) => Rule | null) | undefined } = {
  // How often it bites stands over its head, and what each piece has left on the piece.
  adder: () => ({ glyph: "over", title: "Lies over your blocks" }),
  // Asleep, till this Work wakes him: the noise he has heard since he dug in, of what wakes him (2026-12-24, as asked: "the count stands on him while he sleeps ... 1/3").
  badger: ({ uid, asleep }, at) => (asleep === undefined || at.signs.some((s) => s.foe === uid && s.kind === "wakes") ? { glyph: "wakes", n: BADGER.angrier, title: `Woken, his Claw hits ${BADGER.angrier} harder` } : { glyph: "noise", n: asleep.heard ?? 0, said: heardSaid(asleep.heard ?? 0), title: `${NOISE_TUNING.mark} noise wakes him` }),
  bear: () => ({ glyph: "hears", title: "Hears you" }),
  bearer: () => ({ glyph: "stopped", title: "His shield" }),
  // On the Shell-Beast's back (`as`) too: there it must be hit before that falls.
  climber: () => ({ glyph: "must-hit", title: "Must be hit" }),
  crawler: () => ({ glyph: "crawler", title: "Hangs over a block" }),
  dam: (f) => ({ glyph: "snap-past", n: f.snaps, title: `Snaps back ${f.snaps}` }),
  delver: DIGGER,
  delver2: DIGGER,
  eel: (_f, at) => ((n) => ({ glyph: "bolt" as const, n, title: `Shock ${n} a block` }))(at.hard ? (at.elite ? SHOCK_HARDER : SHOCK[1]) : SHOCK[0]),
  foreman: (f) => (f.n === undefined ? null : { glyph: "called", n: f.n, said: `=${f.n}`, title: `He calls ${f.n}` }),
  // As asked, 2026-12-24: the ore it still holds and nothing else.
  geode: (_f, at) => ({ glyph: "ore", n: at.ore, title: at.ore === 0 ? "Open" : `${at.ore} ore in it` }),
  gnawer: () => ({ glyph: "thrown", title: "Brings down the oldest" }),
  hallminer: (_f, at) => ({ glyph: "topples", n: at.max, title: `Falls for ${at.max}` }),
  hod: () => ({ glyph: "boulder", title: "Drops stones" }),
  // As the row lies: he calls one, and none once it makes a noise. A horn's number is always a count (2026-12-23, as asked), so none has none.
  hornblower: (f, at) => ((n) => ({ glyph: "arrive" as const, ...(n === 0 ? {} : { n }), title: n === 0 ? "His horn" : `Calls ${n} in` }))(comes(f, at, "calls")),
  hound: () => ({ glyph: "bitten", title: "Bites a block" }),
  household: () => ({ glyph: "foe-pick", title: "His pick" }),
  hungry: () => ({ glyph: "eats-light", title: "Eats your light" }),
  // His number stands on his breastplate and nowhere a second time (gold.tsx, 2026-12-24, as asked), so his sign has none.
  kinggold: () => ({ glyph: "gold-off", title: "His gold" }),
  // Its feet have what they strike for, over its head and on their blocks.
  kinghouse: () => ({ glyph: "foot", title: "Steps on two blocks" }),
  maren: () => ({ glyph: "pushed", title: "Pushes" }),
  ringstone: (f, at) => (f.front && at.ring > 1 ? { glyph: "turned", title: "The ring turns" } : null),
  serpent: (f, at) => (f.n === undefined ? null : ((n) => ({ glyph: "coil" as const, n, title: `One card, ${n} at most` }))(toCoilsEnd(at.hp, f.n))),
  shell: (f) => (f.closed === true ? { glyph: "gets-in", n: 0, title: "No card gets in this turn" } : { glyph: "gets-in", n: 1, title: "One card gets in" }),
  // As asked, 2026-12-24, after a stranger who read "0/3" and "split it" as two foes to come: what 3/3 is, in a picture.
  stone: (f) => ({ glyph: "halves", n: f.n ?? 0, said: `${f.n ?? 0}/${SPLITS}`, title: "Cards stick in it" }),
  stowe: () => ({ glyph: "claim", title: "Takes a card" }),
  tender: MENDER,
  tender2: MENDER,
  thaw: () => ({ glyph: "frozen", title: "Freezes blocks" }),
  // The number he asks now stands on his sack, so it is read without words (2026-12-22, as asked). With none in it there is nothing to shake loose.
  thief: (f) => ((f.n ?? 0) > 0 && f.asks !== undefined ? { glyph: "sack", n: f.asks, title: `One card for ${f.asks}` } : { glyph: "sack", title: "His sack" }),
  // What waiting costs her a turn. What the blast does stands at the two flames (gas.tsx), and how far the gas has come on her blocks.
  toad: (_f, at) => ((n) => ({ glyph: "gas" as const, n, title: `Breath, ${n} a block` }))(BREATH[at.hard ? 1 : 0]),
  toll: () => ({ glyph: "tolls", title: "Takes from your hand" }),
  watch: ({ beside }) => (beside === undefined ? null : { glyph: "spear", n: beside, title: `Spear ${beside}` }),
};

/** The foes whose rule has no sign, and why: what each does is seen on something else, or changes nothing she lays. */
export const NO_RULE_SIGN: { readonly [ask: string]: string } = {
  noonman: "the ore it has dug stands under it with its number",
  // And a rock of Bluesilver (`as`), whose ore stands on the block it faces. As asked, 2026-12-24: "the same clock on both plates" of a first fight said twice what the block says once.
  pebble: "the block it rolls down wears the roll and its number, in the turn it rolls",
};

/** What a foe with no question of its own but a snap says of it: a Starving Wolf, the Great Tor. */
const SNAPS = "When a card you lay hits it while no wall stands, it hits back at once.";

/** The one sign of a foe's rule, first under his feet; null for a foe whose rule changes nothing about her next card. */
export function ruleSign(f: Foe | undefined, at: RuleAt): Mark | null {
  if (f === undefined) return null;
  const mine = f.ask === undefined ? undefined : RULES[f.ask];
  const rule = mine !== undefined ? mine(f, at) : f.snaps > 0 ? { glyph: "snap" as const, n: f.snaps, title: `Snaps back ${f.snaps}` } : null;
  if (rule === null) return null;
  const line = f.brief ?? f.says ?? (f.snaps > 0 ? SNAPS : "");
  return { glyph: rule.glyph, n: rule.n ?? null, ...(rule.said === undefined ? {} : { said: rule.said }), rule: true, now: true, tip: { title: rule.title, line } };
}

/** What stands on a foe's own plate in his rule's place where the Work as laid does that very thing to him: a card about to stick in a Risen Stone, "1/3" (2026-12-24, as asked: "a card laid that will stick shows ON HIM that it will"), and the noise the Badger will have heard. */
export function ruleSoon(f: Foe | undefined, signs: readonly FoeSign[]): { readonly sign: FoeSign; readonly n: string } | null {
  if (f?.asleep !== undefined) {
    const sign = signs.find((s) => s.foe === f.uid && s.kind === "stirs");
    return sign === undefined ? null : { sign, n: heardSaid(sign.n ?? 0) };
  }
  if (f?.ask !== "stone") return null;
  const sign = signs.find((s) => s.foe === f.uid && s.kind === "splits") ?? signs.find((s) => s.foe === f.uid && s.kind === "sticks");
  return sign === undefined ? null : { sign: { ...sign, on: { foe: f.uid } }, n: `${Math.min(SPLITS, (f.n ?? 0) + 1)}/${SPLITS}` };
}
