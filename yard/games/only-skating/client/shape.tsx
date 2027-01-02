// Only Skating's client contract: the types, names and small pure helpers every part of the client is written against
// (T7 r1, the architect, 2026-12-14; brought to the T4 r4 rules by unit client, 2026-12-20: the line of four kinds and
// the gods' eight places, mechanics/types.ts `LineView` and `DebtView`). A unit that needs a change here writes it in its
// report and works against this file as it stands; the integrator makes the change.
//
// The shape in one paragraph. The client's state, actions, events and presented view are the pack's own, unwrapped: the
// line is the pack's (`mech.line`), so a landing, a ride and the Last Park's skate are the pack's own ends of the turn,
// `endTurn:land:<uid>`, `endTurn:ride` and `endTurn:skate:<uid>` (with nothing in the line she can only stay on, which
// is the ride: the line's `none`), and a sim player plays this engine as it is. The engine keeps those payload ends and
// adds three readings to the pack's observation: `turn`, every end of the turn open now, each priced by the engine's own
// step on a copy (what a landing takes off each foe, what their turn then takes off her, the Grip, the wipe-out and what
// Dead Hang holds) beside the line's own words for it (`LineView.lands`, `LineView.ride`); `gods`, the run's blessings
// and debts, which the pack's observation carries only inside a fight; and `seized`, the tricks the Wrights hold. The
// page draws the line under Scuff's feet: the bar of four kinds with Grip beside it and the counter under it. A landing
// is the line dragged onto a foe (or a click on that foe's landing mark), a ride is the kicktail sticker. The gods' offer
// (`screen.hub`) is drawn wherever it is legal. The stage moves by beats alone (LN329, LN331): Scuff is figure `hero`,
// art `player`; a foe is `e<uid>`, one id while it stands; a trick played and a landing each set a `pose` beat whose pose
// is a card's art slug before the attack.
//
// Round 5 (T7 r5, the architect, 2026-12-20). The look is `vigil` (LN518, LN519, LN527; docs/yard/only-skating/style/
// packet-vigil.md): the stage's renderer is the Theatre Codex drew in `client/skin/` (LN369), and the 2D stage, the
// fallback the screen checks read, draws vigil's finals by key and a stand-in in vigil's inks for every key with none; no
// picture of the retired hot-rose is drawn. A fight stands in one of the look's places (`Place`, `PLATE`) on its set's
// levels (`SET`): the layout and the Theatre's set read the same shares, so every figure stands on something. Scuff's art
// key carries the gods whose blessings she holds (`heroArt`). The client lays its pages out on the desk and on a phone
// held on its side (`FORMS_LAID`; LN4011 to LN4014): the fight's phone layout and the phone's pages are their own files.
// Every rule word anchors its term (`TERM`; wiki/terms.ts; LN496, LN606). An offered or chosen card shows its upgrades
// in its held explanation, the shell's (`UpgradesOf`, `GameClient.upgradesOf`; LN528; the integrator: the shell's own way
// reached the trunk in the round, so the game's right-click panel went). Act 4's Last Park and the gods' offer at a Rest
// are composed screens (`COMPOSED`).

import type { Action, CardFaceView, EndTurnPlan, GameEvent, GameState, HubView, Observation, Profile, View } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, DesignBox, FigureId, Form, Legal, Point, Rect, Send, ShellState, StageScene, View as PageView } from "../../../packages/shell/src/game.ts";
import type { Lit } from "./stopped.tsx";
import type { PartPop } from "./pops.tsx";
import type { GiftPrice } from "../mechanics/debt/price.ts";
import type { HisStop } from "../mechanics/debt/road.ts";
import type { ActMarks, BarRead, BlessingId, Debt, DebtView, EndPrice, Kind, LandPrice, Landing, LineView, RunTally, SpotArrival, SpotMark, SpotPay, SpotShape, SpotSign } from "../mechanics/types.ts";
import type { Held } from "../mechanics/line/parts.ts";
import { BLESSINGS, KINDS, parsePayload } from "../mechanics/types.ts";
import type { Bill } from "./bill.ts";
import type { NextLine } from "./next-in.tsx";
import type { Best, Left, Rounds } from "./counted.ts";
import type { Diary, Stood } from "./diary.ts";
import type { Lost } from "./lost.ts";
import type { PartyId } from "../bible/story.ts";
import { parties } from "../bible/story.ts";
import { FIGHTS } from "../content/keys.ts";
import { PARK } from "../content/park.ts";
import type { Country, SpotId } from "./spots.ts";
import { LEVELS, SPOTS, SPOT_IDS, plateOfSpot, spotOf, spotOfFight, spotOfPlate } from "./spots.ts";

export type { BarRead, BlessingId, Debt, DebtView, EndPrice, Kind, LandPrice, LineView, PartyId, SpotShape };
export { KINDS };

// ---- keys ---------------------------------------------------------------------------------------------------------------

/** The pack's ends of the turn (mechanics/line/payload.ts): a landing on a foe or on the spot's thing, a ride (an empty line's too), a skate with Velvet. */
export const END = {
  land: (uid: number): ActionKey => `endTurn:land:${uid}` as ActionKey,
  /** The line landed on the spot's thing (its trick's `target`), which is no foe. */
  thing: "endTurn:thing" as ActionKey,
  ride: "endTurn:ride" as ActionKey,
  skate: (uid: number): ActionKey => `endTurn:skate:${uid}` as ActionKey,
} as const;

export type EndKind = "land" | "thing" | "ride" | "skate";

/** An end of the turn read back from its key (types.ts `parsePayload`), or null for any other key. */
export function readEnd(key: string): { readonly t: "land" | "skate"; readonly foe: number } | { readonly t: "ride" | "thing" } | null {
  if (!key.startsWith("endTurn:")) return null;
  return parsePayload(key.slice("endTurn:".length));
}

/** The gods' offer's acts (mechanics/debt/hub.ts): take a blessing shown, or walk on (LN597). */
export const HUB = {
  take: (id: BlessingId): ActionKey => `mech:debt:take:${id}` as ActionKey,
  walk: "mech:debt:walk" as ActionKey,
} as const;

/**
 * An act of the gods' offer read back from its key: a blessing taken, or Walk on; null for a key no act of theirs.
 */
export function readHub(key: string): { readonly t: "take"; readonly id: BlessingId } | { readonly t: "walk" } | null {
  if (key === HUB.walk) return { t: "walk" };
  const m = /^mech:debt:take:([A-Za-z]+)$/.exec(key);
  const id = BLESSINGS.find((b) => b === m?.[1]);
  return id === undefined ? null : { t: "take", id };
}

// ---- what a player may see --------------------------------------------------------------------------------------------

/**
 * What a foe is down by the end of the step (the step's own `hp` events: the landing, and a mend in their turn), in the
 * order the step first hits it: the foe landed on, then each it carries on to.
 */
/**
 * What an end's step did to one foe: `hp` what it is down when the step ends (a mend on their turn taken off), whether it
 * fell, `healed` what their turn mended, `hit` what he was hit for where that gave him back more (less, and no hit, is
 * `hp` with the mend on it: `hitOf`), so the words and the bar say the hit and the mend apart, and `up` the
 * health one that fell got back up with; `twice`, that he is felled again after it; `goes`, that he is out of the fight
 * before their turn with health left (his hole caves in under him).
 */
export type Took = { readonly uid: number; readonly hp: number; readonly falls: boolean; readonly goes?: true; readonly healed?: number; readonly hit?: number; readonly up?: number; readonly twice?: true; readonly by?: TookBy };
/** What has a hand in it besides her own blow: the place's rule, which hits him or takes him away, or the debt he came for, which this pays. */
export type TookBy = "place" | "debt";

/**
 * One end of the turn open now. Its numbers are what stepping a copy of the state with its key did (turn.tsx), so the
 * page's claims (`data-says`) hold when the sweep takes the action (B5.29-page-says); its words are the line's own price
 * of it (`LineView.lands`, `LineView.ride`: promises 3 and 4), which the line's tests hold to the same step.
 */
export type End = {
  /** What the gods' daemons make of a landing, in a sentence or two (`LandPrice.own`). */
  readonly his?: string;
  readonly key: ActionKey;
  readonly kind: EndKind;
  /** The foe a landing or a skate names; null for a ride, and for a landing on the spot's thing. */
  readonly foe: number | null;
  /** Its name, the pack's (`Observation.endTurnNames`). */
  readonly name: string;
  /** The line's words for it: the landing's items and what it lets go, or the ride's whole price (LN502). */
  readonly words: string;
  /** The spot's trick, where this end does it: its name, what comes of it, the place's thing, how much of it is done (`SpotDid.n`), what it does where that has a number of its own, and what it pays where that differs from one doing of it to the next. */
  readonly trick?: { readonly name: string; readonly says: string; readonly thing: string; readonly n?: number; readonly then?: string; readonly where?: string; readonly mark?: SpotMark; readonly pays?: readonly SpotPay[] };
  /** A landing: what it deals before any foe's Block (`LandPrice.landing.deals`), or what each of them gets of one on the spot's thing; null for a ride or a skate. */
  readonly deals: number | null;
  /** A landing: each kind it lands four or more of, an Ultimate (LN509), in `KINDS` order. */
  readonly ultimates: readonly Kind[];
  /** A landing that leaves her turn going on (`LandPrice.goesOn`). */
  readonly goesOn?: boolean;
  /** A landing: the tricks in it, where it is the longest line of the run and the golden hand comes for it (`LandPrice.longest`). */
  readonly longest?: number;
  /** A landing on the place's thing: what that gives each of them (`n`) `of` what the line comes to; and of what goes over one after another (Suet's pots), how many go (`Landing.pours`), and what goes on into one of them once the last has gone (`Landing.rest`): with that nothing of the line is lost. */
  readonly gives?: { readonly n: number; readonly of: number; readonly pours?: number; readonly rest?: number };
  /** The debts its feats let go, a ride's where the line lands as they hit her (`LandPrice.letsGo`, `EndPrice.letsGo`), and the line's sentence for them. */
  readonly letsGo: number;
  readonly gone?: string;
  /** A landing that leaves her Block to Her Highness (`by`): how much it takes, and how much is on it then (`LandPrice.collected`). */
  readonly collects?: { readonly by: number; readonly n: number; readonly wears: number };
  /** A landing that lets in who stands next, where they do something as they come (`LandPrice.arrives`). */
  readonly arrives?: SpotArrival;
  /** It leaves one of them, and whoever is next steps in beside him, in a sentence (`LandPrice.beside`). */
  readonly beside?: string;
  /** A landing: it reaches Velvet at 1, whoever it is on, and what is in her comes out (`LandPrice.brings`). */
  readonly brings: boolean;
  /** What comes with that, a sentence (`LandPrice.comesOut`). */
  readonly comesOut?: string;
  /** The step ends the fight with nobody of theirs left. */
  readonly wins: boolean;
  /** The place's trick is still to be done, and after this end it can't be any more. */
  readonly loses?: true;
  /** A landing: what it throws away (lost.ts). */
  readonly lost?: Lost;
  /** What each foe it reaches is down by the step's end (a mend in their turn counted). Empty for a ride with no foe hit. */
  readonly took: readonly Took[];
  /** A landing: each of them it goes over, in that order, and what the blow says on him: the whole of it, then what the ones before him left of it. */
  readonly over?: readonly { readonly uid: number; readonly n: number }[];
  /** Those who lose their turn by it, by uid; absent where nobody does. */
  readonly stops?: readonly number[];
  /** What some of them do in their turn after it that her Block has them do (`EndPrice.signs`, `LandPrice.signs`). */
  readonly signs?: readonly SpotSign[];
  /**
   * Their turn after this end, as the step went: the health she is down (their hits, the closing-in hit, a wipe-out), what
   * her Block took (`blocked`), the
   * coin a loot or a fee takes, the Grip she spends, whether she wipes out and what Dead Hang holds after it. `bail`: it
   * would be all her health, and Bail Money pays; the health she stands up at. Null when an
   * intent their turn holds is hidden: the page says it cannot know, and reveals nothing.
   */
  readonly after: {
    readonly takes: number;
    readonly blocked: number;
    readonly coin: number;
    readonly grip: number;
    readonly wipeOut: boolean;
    readonly held: number;
    /** What of `takes` the end costs her by itself, no hit (the place's price for a landing, a gift's); absent where that is all of it or none. */
    readonly price?: number;
    readonly bail?: number;
  } | null;
  /** The card of hers that lands the line once more as one of them hits her (Kick Out), by its name: what that does is in `took`. */
  readonly answered?: string;
  /** Whoever they call up in their turn after it, by name. */
  readonly called?: readonly string[];
  /** The cards it puts on top of her draw pile (From the Top), by uid; absent, none. */
  readonly back?: readonly number[];
  /** The tricks a landing makes better for good (High Five), by uid, and what it says of them; absent, none. */
  readonly fixes?: { readonly of: readonly number[]; readonly says: string };
  /** What a landing does with its cards by one that puts them back on her draw pile (From the Top), a sentence (`LandPrice.pile`). */
  readonly pile?: string;
  /** What else comes of a landing as one it fells gets back up (his collection goes back up), a sentence (`LandPrice.besides`). */
  readonly besides?: string;
  /** A landing that clears the room with a card in it that may keep out who is next in (On the Nose): `Landing.door`. */
  readonly door?: { readonly shuts: number; readonly says: string };
  /** The place's trick it does keeps everybody still to come away (`SpotRow.alone`). */
  readonly alone?: true;
  /** What a ride does besides what it takes off her (the line's words), a sentence for each thing; `onLine`: the one of what becomes of the line itself (`EndPrice.onLine`); `decays`: what Decay then takes off the bar, where it takes any. */
  readonly rides?: { readonly more: readonly string[]; readonly onLine?: string; readonly decays?: string };
  /** Where `after` is hidden, the health the end itself takes off her before any of them moves; absent where it takes none. */
  readonly own?: number;
  /** Every cause by itself before her Block, as it stands on the page (bill.ts): `after.takes` is their sum less her Block. */
  readonly bill: Bill;
  /** Health she has more by the end of it, where it mends her more than it takes. */
  readonly gains?: number;
  /** Coin it brings her before their turn (the golden hand, the Hat on the Ground, the place's trick). */
  readonly coin?: number;
};

/** The fight's turn as the page draws it: null off a fight's player turn and while a choice is pending. */
export type LineTurn = {
  /** Every end open now, in the pack's order of legal actions. */
  readonly ends: readonly End[];
  /** The end the kicktail sticker carries: the ride, while it is legal; null while she cannot ride (Whistled). */
  readonly sticker: ActionKey | null;
  /** Why she cannot ride now, in a person's words ("The Greedygut has you: land on him."), or null. */
  readonly noRide: string | null;
  /** Whose blow is another with every ride (mechanics/line/spot-verbs.ts `wholeOnLand`): over him stands the ride's, and a landing's is on LAND, with the place's price. */
  readonly wholeOnLand?: readonly { readonly uid: number; readonly name: string }[];
  /** Whose blow stands on every LAND as the place's own sign and the number of it (`asksAfter` there): RIDE ON has the one that riding brings beside it. */
  readonly hitsBack?: readonly { readonly uid: number; readonly name: string }[];
  /** Those who hit harder for each of theirs standing (the Levy), and no harder for a ride: what a landing makes of it, it makes by whom it fells. */
  readonly levied?: readonly number[];
  /** Those of whom one hits her a turn, whichever a landing makes it (`oneBlow` there). */
  readonly oneBlow?: readonly number[];
};

/**
 * The run's gods as the run bar draws them on every page (`DebtView`'s shape): in a fight the observation's own
 * (`mech.debt`), between fights read from the run's state, which no observation carries between fights (turn.tsx `godsOf`).
 */
export type Gods = DebtView;

/** A trick a Wright holds out of her discard pile: the Wright's uid and the card's name (the line's state; ask the line for its view). */
export type Seized = { readonly by: number; readonly card: string };

/** Somebody of the undercity who turns up again on this page (trace.tsx); `card`: a card of hers it has, where it has one. */
export type Trace = { readonly who: "worms" | "lost" | "inspector" | "bedtime" | "quiet"; readonly card?: CardFaceView };

/** The pack's observation, untouched, with the turn priced, the run's gods and the seized tricks beside it, what a part offered reads of her run, and who has turned up again. */
export type SkateObs = Observation & { readonly turn: LineTurn | null; readonly gods: Gods; readonly seized: readonly Seized[]; readonly held: Held; /** What each blessing of the offer that stands here costs (mechanics/debt/price.ts), by its id. */ readonly gifts?: Gifts; /** What each stop ahead is to the debts she owes (mechanics/debt/road.ts `hisStops`), by its id. */ readonly his?: His; /** What the act's places have left her with, for its map (mechanics/line/spots.ts `leftAt`). */ readonly marks?: ActMarks; readonly trace?: Trace; /** The kind of trick Wheels says No. to in the next fight, on that board. */ readonly barred?: Kind; /** On a won run's last page: the tricks the run counted. */ readonly tally?: RunTally; /** What the run has written down of itself (diary.ts); absent before its first step. */ readonly diary?: Diary };

export type Gifts = Readonly<Partial<Record<BlessingId, GiftPrice>>>;
export type His = Readonly<Record<string, readonly HisStop[]>>;

/** The line and the debt as a fight's observation holds them (`screen.mech`); null off a fight. */
export type FightMech = { readonly line: LineView; readonly debt: DebtView };

// ---- the views' own state -------------------------------------------------------------------------------------------------

/**
 * A moment of the gods said over the stage while a step replays (slice.tsx `onCue`): a feat letting a debt go (the
 * owner's line, LN264), a daemon come in for a debt; and the last fight's two turns, Velvet held up at 1 and Her Highness come out of her, which
 * stand until her next action (slice.tsx `onSettle`). `n` is the event's own (a debt's id).
 */
export type Said = { readonly ev: "letGo" | "beaten" | "daemon" | "hangs" | "receiver" | "takesAll" | "enough"; readonly n: number; /** The rule's own words for it; of a debt let go, what its god says. */ readonly told?: string; /** And which god says it. */ readonly who?: string; /** Whoever came for a debt let go, who is on his way out while it is said. */ readonly foe?: number };

/** She has gone round (`LINE_EV.round`): which round of her turn it is, whether it is the fight's first, and when, on which replay's clock. */
export type Rounded = { readonly n: number; readonly first: boolean; readonly replay: number; readonly at: number };

/** A landing played back over the stage while its step replays (slice.tsx `onCue`; sum.tsx): the foe it was landed on, when it began on which replay's clock, and a card's own landing in the middle of a turn, which no button priced. */
export type Landed = { readonly foe: number | null; readonly replay: number; readonly at: number; readonly own?: Landing; /** On the place's own thing, and not on them. */ readonly thing?: true };

/** What hangs over this fight has just done (slice.tsx `onCue`; mark-hangs.tsx): the axe or the whip strikes, the hand takes her trick, gives it back or keeps it, the flies get somebody up (`n`: whom). When, on which replay's clock. */
export type MarkDone = { readonly does: "strikes" | "takes" | "gives" | "keeps" | "raises"; readonly n: number; readonly replay: number; readonly at: number };
/** A foe felled that gets back up, or is kept down, as it happens (slice.tsx `onCue`; `fallen.tsx`): `up`: the health he rises with, null for one kept down; `ms`: how long he takes for it, where he does it on legs of his own; and when, on which replay's clock. */
export type Fallen = { readonly uid: number; readonly up: number | null; readonly replay: number; readonly at: number };

/**
 * The spot's trick done, or a thing of the place moved, as it happens (slice.tsx `onCue`; spot-board.tsx): what it paid,
 * the foe it was done to or who went by it, and when, on which replay's clock. `thing`: what moves whole, by its name on
 * the stage (spots.ts `moves`). `to`: the row's own thing has only moved, so far along, and nothing is paid yet.
 */
export type Paid = { readonly pays: readonly SpotPay[]; /** The trick's own count: a new best's number, or for a thing that only moves how much of it there is now. */ readonly n: number; readonly thing: string | null; readonly foe: number | null; readonly to: number | null; /** Where the trick leaves its thing, 0 to 1. */ readonly rests?: number; /** The fight ends on it: what isn't in her purse yet is seen paid on the page after. */ readonly over?: true; readonly replay: number; readonly at: number };

/**
 * What a fight's place has paid her for its trick: the place by its name, and each thing it paid, all the
 * coin in one. `here`: which of them the page that stands is there for (the
 * rare cards, the card to fix), or null; `cards`: how many pages of cards the fight has offered before this one.
 */
export type PlacePaid = { readonly place: string; readonly pays: readonly SpotPay[]; readonly here: number | null; readonly cards: number };

/** A foe drawing back for the blow his sign promises, as it happens (slice.tsx `onCue`; answers.tsx): who, and when, on which replay's clock. */
export type Draws = { readonly foe: number; readonly replay: number; readonly at: number; /** Everybody who has struck in this turn of theirs, him with them: what stands over their heads is done, till they show the next. */ readonly struck: readonly number[] };

/** A foe taking a card of her next hand, as it happens (slice.tsx `onCue`; lifted.tsx): who, and when, on which replay's clock. */
export type Lifted = { readonly foe: number; /** How many go at once. */ readonly n: number; readonly replay: number; readonly at: number };

/** A foe with a trick of hers in what he struck her with, on his way home with it (slice.tsx `onCue`; carried.tsx): who, and when he took it, on which replay's clock. */
export type Taken = Pick<Lifted, "foe" | "replay" | "at">;

/** The tricks foes have taken off her line in the step replayed, by their cards (slice.tsx `onCue`): each goes as he takes it, and not when the turn is over. */
export type Wiped = readonly number[];
/** Which trick of hers stands in whose frame since the step replayed began, by the foe's uid: the card's uid, or null once she has it back. A foe who is not here has what the observation says. */
export type Framed = Readonly<Record<number, number | null>>;


/** One picture of a scene played over the page (the shell's `ScenePicture`): its art key, and its lines by who says them. */
export type SeamPicture = { readonly picture: string | null; readonly lines: readonly { readonly by: string | null; readonly text: string }[] };

/** The boss a fight won was, by its enemy id and its name, on every reward page the win pays; `both`, where two of him stood there. */
export type Beaten = { readonly enemy: string; readonly name: string; readonly both?: true };

/**
 * The blow that ends a fight: hers on the last of them, or one that fells her; `after`: how long all she plays with stands on
 * after it, ms at Normal. One that fells her: how long until she `lies` there, who struck it (`by`: nobody, for one no foe
 * did), and when it fell on which replay's clock.
 */
export type Ends = { readonly how: "won"; readonly after: number } | { readonly how: "lost"; readonly after: number; readonly lies: number; readonly by: FigureId | null; readonly replay: number; readonly at: number };

/** When a boss came into the fight, and how long after that his name comes (boss-name.tsx), ms at Normal. */
export type BossIn = Pick<Landed, "replay" | "at"> & { readonly there: number };

/**
 * `aim`: a card picked up by a click, waiting for its foe (Pressure Flip, Carve). `rest`: a Rest just taken, what it
 * healed, shown on its own page until the next step. `scene`: the pictures of the scenes the run plays now that the
 * player has gone on from (views.tsx `over`). `said`: the gods' moment said over the stage now, until the light moves
 * on or the page cuts. `seam`:
 * the pictures of the seam between two acts the step just played (slice.tsx `seamOf`), until the player has gone on
 * from the last: core keeps a seam in the step's log alone. `won`: the coin the fight the step won paid, said on its
 * reward pages (a hard fight's part and then its card) until a step leaves them. `fired`: the card that did
 * something last in the step replayed (the line's `fired`), for its plaque or its chip to light, or to be struck through; `pops`: the parts of hers
 * that did, the last few; `fallen`: the foe that is getting back up, or was kept down. `greeted`: the golden
 * hand is on the stage (line/hand.ts), and nothing is said over it. `best`: the run's biggest landing; `left`: the boss
 * who stood as the run was lost (end.tsx).
 */
/** Who may step in in the step replayed (`who`, foes' ids), whether they have, and who is next after it. */
export type NextComes = { readonly who: readonly string[]; readonly came: boolean; readonly then: NextLine };

export type Local = { readonly aim: number | null; /** The card played in the last step, by its action's key; none for any other step. */ readonly play?: string | null; readonly rest: { readonly heal: number } | null; readonly scene: number; readonly said: Said | null; readonly landed?: Landed | null; /** A boss comes in, in the step replayed: when that began, and how long after it his name comes. */ readonly comes?: BossIn | null; /** The fight ends in the step replayed, as his last blow or hers lands: what she plays with leaves the page. */ readonly ends?: Ends | null; readonly fallen?: Fallen | null; /** The spot's trick, done in the step replayed. */ readonly paid?: Paid | null; /** The round she closed last (No Brakes, brakes.tsx): the step that did it is the last one. */ /** She had gone round in this fight before the step. */ readonly went?: boolean; /** What hangs over this fight has just done. */ readonly hung?: MarkDone | null; /** Who of several who are one foe has been sent home in the step replayed, by uid, once for each. */ readonly sent?: readonly number[]; readonly round?: Rounded | null; /** A card taken off her next hand, in the step replayed. */ readonly draws?: Draws | null; /** Whether a foe has set out for her in the step replayed, his boot as she rides by included. */ readonly theirs?: boolean; /** The step replayed lets in whoever is next. */ readonly next?: NextComes | null; readonly lifted?: Lifted | null; readonly taken?: Taken | null; readonly wiped?: Wiped; /** The points of her line their hits have taken so far (Crumple Zone), in the step replayed. */ readonly crumpled?: readonly number[]; readonly framed?: Framed; readonly seam?: readonly SeamPicture[] | null; /** The ending a frame asks for (`Msg`); a run's own is written down (diary.ts). */ readonly ending?: EndingKey | null; readonly fired?: Lit | null; readonly pops?: readonly PartPop[]; readonly greeted?: boolean; /** Her line has landed, and the golden hand came for it. */ readonly lineOff?: boolean; /** The place's trick can't be done any more, from the moment that was so in the step replayed. */ readonly struck?: boolean };

/**
 * The story's ending a run won in the Last Park plays (bible `a4-free`, the secret one, for a run that chose Skate with
 * her; else `a4-down`): the act names no ending of its own, since core chooses an ending by the run's flags and this one
 * is chosen by how the last fight was won, so the client plays the one the last step chose over the ending page
 * (views.tsx `overPictures`).
 */
export type EndingKey = "a4-free" | "a4-down";
export type Msg = { readonly t: "aim"; readonly card: number } | { readonly t: "drop" } | { readonly t: "rested"; readonly heal: number } | { readonly t: "restSeen" } | { readonly t: "scene"; /** How many of the seam's pictures stand over the page (views.tsx `roadPictures`). Absent: all of them. */ readonly seam?: number } | { readonly t: "seamOf"; readonly act: number } | { readonly t: "ending"; readonly key: EndingKey };

export type Model = {
  /** The newest observation, and the one of the page presented now (a step's first, until a cut). */
  readonly obs: SkateObs | null;
  readonly shown: SkateObs | null;
  /** The presented view: the numbers as the replay has folded them so far. */
  readonly view: View | null;
  readonly legal: readonly Legal<Shape>[];
  readonly aim: number | null;
  readonly play?: string | null;
  readonly rest: { readonly heal: number } | null;
  readonly scene: number;
  readonly said?: Said | null;
  readonly landed?: Landed | null;
  readonly ends?: Ends | null;
  readonly comes?: BossIn | null;
  readonly fallen?: Fallen | null;
  readonly paid?: Paid | null;
  readonly round?: Rounded | null;
  readonly struck?: boolean;
  readonly hung?: MarkDone | null;
  readonly sent?: readonly number[];
  readonly lifted?: Lifted | null;
  readonly taken?: Taken | null;
  readonly draws?: Draws | null;
  readonly theirs?: boolean;
  /** Who steps in next once those have come in who were it as the step began; null before. */
  readonly next?: NextLine | null;
  readonly wiped?: Wiped;
  readonly crumpled?: readonly number[];
  readonly framed?: Framed;
  readonly seam?: readonly SeamPicture[] | null;
  readonly won?: number | null;
  readonly beaten?: Beaten | null;
  /** The rounds of No Brakes in the landing that won it, and what that came to. */
  readonly rounds?: Rounds | null;
  /** What its place paid for the trick. */
  readonly place?: PlacePaid | null;
  readonly ending?: EndingKey | null;
  readonly greeted?: boolean;
  /** Her line has landed in the step replayed and the golden hand has had the stage since: it is off the stone until she can act. */
  readonly lineOff?: boolean;
  /** The card that did something last in the step replayed (`Local.fired`). */
  readonly fired?: Lit | null;
  /** The parts of hers that did something last (`pops.tsx`). */
  readonly pops?: readonly PartPop[];
  /** The run's biggest landing, and the boss who stood as it was lost (end.tsx). */
  readonly best?: Best | null;
  /** The stops of this act where the place's own trick came off. */
  readonly came?: readonly string[];
  readonly left?: Left | null;
  /** The fight the run ended in, for its last page (stood.ts). */
  readonly stood?: Stood | null;
  /** What is said of a run just lost (hindsight.ts). */
  readonly hindsight?: string | null;
  readonly shell: ShellState;
};

/** The pack's state, with what the run has written down of itself (diary.ts). */
export type SkateState = GameState & { readonly diary?: Diary };

export type Shape = {
  readonly state: SkateState;
  readonly obs: SkateObs;
  readonly action: Action;
  readonly event: GameEvent;
  readonly view: View;
  readonly profile: Profile;
  readonly model: Model;
  readonly local: Local;
  readonly msg: Msg;
  /** A stop of the act's map by its id: the run is travelled on the map, so the run layer's places are the map's (`RunLayer.map`). */
  readonly place: string;
};

/** The page's observation: the one presented (a step's first, until a cut), else the newest. */
export const pageObs = (m: Pick<Model, "obs" | "shown">): SkateObs | null => m.shown ?? m.obs;

/** A fight's line and debt, read off an observation; null off a fight. */
export function mechOf(o: Observation | null): FightMech | null {
  const s = o?.screen;
  if (s === undefined || s.view !== "encounter") return null;
  const mech = (s as { readonly mech?: Readonly<Record<string, unknown>> }).mech;
  return mech === undefined || mech["line"] === undefined || mech["debt"] === undefined ? null : { line: mech["line"] as LineView, debt: mech["debt"] as DebtView };
}

/** The gods' offer on a page between fights (`screen.hub` of the reward, the opening stash and the board), or none. */
export function offerOf(o: Observation | null): readonly HubView[] {
  const s = o?.screen as { readonly hub?: readonly HubView[] } | undefined;
  return (s?.hub ?? []).filter((h) => readHub(h.key as string) !== null);
}

// ---- the stage's figures, the page's zones, drops, controls and numbers -----------------------------------------------

/** Figure ids: one per figure, stable while it stands (LN331). A daemon who comes in mid-fight has the uid the pack gives him. */
export const FIG = {
  hero: "hero" as FigureId,
  /** She on a run's last page (stood.ts), where she comes in there anew. */
  last: "last" as FigureId,
  /** Velvet, once what came out of her is down (table.tsx `freed`). */
  free: "free" as FigureId,
  foe: (uid: number): FigureId => `e${uid}`,
} as const;
/** What the foe on the stage under this name is, in the fight as a cue finds it. */
export const foeAt = (at: { readonly before?: SkateObs | null; readonly obs: SkateObs | null }, who: string): string | undefined => {
  const screen = (at.before ?? at.obs)?.screen;
  return screen?.view === "encounter" ? screen.enemies.find((e) => FIG.foe(e.uid) === who)?.enemy : undefined;
};

/** The foe a figure id names, or null. */
export const foeOfFigure = (id: FigureId): number | null => (/^e([1-9][0-9]*)$/.exec(id) === null ? null : Number(id.slice(1)));

// ---- the look's places and their sets (T7 r5; packet-vigil.md sections 4 and 6) -----------------------------------------

/** The look's places (client/skin/cutouts/places.ts): each fight's set, the home under the rail, and Act 4's Rest. */
export const PLACES = ["holy-ground", "no-mans-land", "deep-end", "home", "last-park", "pump-room", "undercity"] as const;
export type Place = (typeof PLACES)[number];

/** A place a fight stands in: a spot of its own (spots.ts), or its act's place, which is every place but the home and the pump room. */
export type FightPlace = Country | SpotId;

/**
 * Each place's plate, by its art key. The 2D stage and every page picture draw it by vigil's final (the art run's name
 * for `bg/city/stair` is `bg.city.stair`); the Theatre's world is chosen by the same key (`StageScene.backdrop`), which
 * client/skin/cutouts/places.ts maps to its place. A case has no plate of its own: 44 `bg.case.*` keys have nothing (the art
 * handoff), and a fight stands in its act's place. A spot's key (spots.ts) is its set's alone: with no 3D it is drawn by
 * its country's plate (`flatPlate`).
 */
export const PLATE: Readonly<Record<Place | SpotId, string>> = {
  ...(Object.fromEntries(SPOT_IDS.map((id) => [id, plateOfSpot(id)])) as Record<SpotId, string>),
  "holy-ground": "bg/city/stair",
  "no-mans-land": "bg/front/trench",
  "deep-end": "bg/dome/pool",
  home: "bg/city/rail",
  "last-park": "bg/park/last",
  "pump-room": "bg/park/pump",
  undercity: "bg/city/drain",
};

/** The picture a backdrop is drawn by where nothing is built of it: a spot's is its country's plate, any other its own. */
export function flatPlate(key: string): string {
  const spot = spotOfPlate(key);
  return spot === null ? key : PLATE[spotOf(spot).in];
}

/** The place a spot's sky and skyline are of; a place that is no spot is its own. */
export const countryOf = (place: FightPlace): Country => (place in SPOTS ? spotOf(place as SpotId).in : (place as Country));

/**
 * The place a fight stands in: the spot that is its own (spots.ts), else the Last Park's case (content/park.ts `PARK`) its own, the undercity's its storm drain, else its act's. A caller holds
 * the case's id as core keys it, with its dashes made underscores (content/keys.ts `fight`: "a4_park"), so the id is
 * compared with its dashes put back (ask T7-park-place).
 */
export function placeOfFight(act: number, caseId: string): FightPlace {
  const key = caseId.replace(/_/g, "-");
  const spot = spotOfFight(key);
  if (spot !== null) return spot;
  if (key === PARK || act >= 4) return "last-park";
  if (FIGHTS[key]?.under === true) return "undercity";
  return act <= 1 ? "holy-ground" : act === 2 ? "no-mans-land" : "deep-end";
}

/** Is she on the undercity's road: the stop she stands at is one of its own. */
export const isUnder = (o: Pick<Observation, "run"> | null): boolean => o?.run.map?.stops.some((s) => s.id === o.run.map?.at && s.detour === true) === true;

/** The picture of where she is, behind a page between fights: the undercity's drain while she is down there, else her act's. */
export const plateNow = (o: Pick<Observation, "run"> | null): string => (isUnder(o) ? PLATE.undercity : (o?.run.act ?? 1) >= 4 ? PLATE["pump-room"] : ART.plate(o?.run.act ?? 1));

/** A point as shares of the stage's rect, from its top left. */
export type Share = { readonly x: number; readonly y: number };

/**
 * A fight's set, staged on levels (packet section 4, "A fight is staged on levels"): where Scuff's wheels touch what she
 * rides (a handrail, a broken ramp's lip, the pool's coping, the stair set's rail), the line of the foes' floor, and the
 * raised perches a foe may stand on (a step, a crater's rim, a plinth, a bank's coping), each as shares of the stage's
 * rect. The fight's layout (table.tsx, phone/table.ts) stands Scuff at `hero` and each foe on the floor or on a perch;
 * the Theatre's set (client/skin/cutouts/places.ts) builds what she rides at `hero` and a perch under each of `perches`, at the
 * stage's aspect on every box, desk and phone, so no figure stands on air. The numbers are the composed screens' contacts.
 */
/** `air`: how high one who hangs in the air over it has the wheels under her on a desk, where the perch itself leaves no room over her head. */
type Perch = Share & { readonly air?: number };
export type SetLevels = { readonly hero: Share; readonly floor: number; readonly perches: readonly Perch[] };

export const SET: Readonly<Record<FightPlace, SetLevels>> = { ...LEVELS, ...SPOTS };

/**
 * From a contact to `StageFigure.feet` (packet section 4): the shell centres a figure over the point it is given, so the
 * feet passed are the contact lowered by `FEET_DROP` of the figure's drawn height, and `StageFigure.height` is its drawn
 * height over `DRAWN_SHARE`.
 */
export const FEET_DROP = 0.07;
export const DRAWN_SHARE = 0.92;
/** How high a blow's splash is over a foe at a desk, in px of the page as drawn. */
export const BLOW_H = 68;

/** The still of her on the title, which is the first frame of its live picture with her alone in it: how wide and high it is, in her heights there, and where her middle and her wheels are in it, as shares of that. */
export const TITLE_STILL = { pose: "title", golden: "gold", wide: 1.68, high: 1.24, x: 0.44, wheels: 0.94 } as const;

/**
 * Scuff's art key with the gods whose blessings she holds (packet section 5: each god changes her body once, however
 * many of its blessings she holds): `player` alone, or `player~spin~hands`, the gods by their kinds in `KINDS` order.
 * The Theatre's cast draws each change (client/skin/cutouts/who.ts reads `heroGodsOf`); the 2D stage draws `player`'s finals for
 * every such key.
 */
export const heroArt = (gods: readonly Kind[], golden = false): string => ["player", ...KINDS.filter((k) => gods.includes(k)), ...(golden ? [GOLDEN] : [])].join("~");
/** The owner's words, 31 December 2026: "She has left her skateboard by his feet and is riding on a golden one with a double aquila." So she has that one from the good ending on. */
export const GOLDEN = "golden";
export const onGolden = (art: string): boolean => art.split("~").includes(GOLDEN);

/** The gods a Scuff art key carries, in `KINDS` order; null for a key that is not hers (`hero`, `player`, `player~...`). */
export function heroGodsOf(art: string): readonly Kind[] | null {
  const [head, ...rest] = art.split("~");
  if (head !== "player" && head !== "hero") return null;
  return KINDS.filter((k) => rest.includes(k));
}

/**
 * Art keys a figure is drawn by (`StageFigure.art`; the art table draws `hero` and `player` alike): Scuff `player`
 * (LN331), with her gods' changes (`heroArt`), a foe `enemy/<id>` by its content id (look's `figureArt` lends no final
 * to another foe). A foe with no final is a stand-in drawn in code in vigil's inks on the 2D stage, and the cast's plain
 * figure on the Theatre (packet section 5: twelve parties are plain stand-ins).
 */
export const ART = {
  hero: "player",
  foe: (enemy: string): string => `enemy/${enemy}`,
  card: (card: string): string => `card/${card}`,
  part: (relic: string): string => `relic/${relic}`,
  /** The plate a fight stands on: its place's (`placeOfFight`). */
  plate: (act: number, caseId = ""): string => PLATE[placeOfFight(act, caseId)],
  /** The stash under the rail, Act 1's home. */
  home: PLATE.home,
} as const;
/** What a gift goes by among her parts, and its own picture, held out in long hands from the dark. */
export const giftPart = (id: BlessingId): string => `gift_${id}`;
export const giftArt = (id: BlessingId): string => ART.part(giftPart(id));

/**
 * A card's art slug (its picture's key without `card/`): the pose a `pose` beat names for it (LN331). A landing's pose is
 * `SEVEN_TWENTY` when it lands the 720 (four spins on the bar), else the slug of the line's last trick.
 */
export const cardSlug = (card: string): string => card;
export const SEVEN_TWENTY = "seven_twenty";

/** Card zones (`data-zone` on a pile's element, `data-card-zone` on a card drawn in it). A trick played flies to `line`. */
export const ZONE = {
  hand: "hand",
  draw: "draw",
  discard: "discard",
  /** The same piles opened in their drawers. */
  inDraw: "in-draw",
  inDiscard: "in-discard",
  exhausted: "exhausted",
  deck: "deck",
  reward: "reward",
  shop: "shop",
  remove: "remove",
  fix: "study",
  line: "line",
  inPlay: "in-play",
  /** The Wood Chipper: what it eats flies there, and what comes out flies from there. */
  chipper: "chipper",
} as const;
/** The place before a foe where he holds what he gives her: a card he hands her flies from there. */
export const handsOf = (uid: number): string => `hands-${uid}`;

/** Drop targets (`data-drop`): a play with no foe, a foe (an aimed card, and the line to land), the Wood Chipper (a card to feed it), the spot's thing (the line to land), and her board (a card a fight pays). */
export const DROP = {
  stage: "stage",
  chipper: "chipper",
  thing: "thing",
  board: "board",
  foe: (uid: number): string => `e${uid}`,
} as const;

/** Named controls (`data-control`). `line` is the line under her feet: the drag that lands it starts there. */
export const CONTROL = {
  endTurn: "end-turn",
  playHere: "play-here",
  feed: "feed",
  line: "line",
  deck: "deck",
  draw: "draw-pile",
  discard: "discard-pile",
  map: "map",
  /** The wiki's sign, by the name the shell gives its way in on every page. */
  wiki: "rules",
  toTitle: "to-title",
  settings: "settings",
  credits: "credits",
} as const;

/** Its drawers by name (`Views.drawers`). */
export const DRAWER = { deck: "deck", draw: "draw", discard: "discard", map: "map" } as const;

/** The selectors the gesture table and the tests find a thing by. */
export const SEL = {
  handCard: (uid: number): string => `[data-card-zone="${ZONE.hand}"][data-card-uid="${uid}"]`,
  drop: (name: string): string => `[data-drop="${name}"]`,
  action: (key: string): string => `[data-action-key="${key}"]`,
  control: (name: string): string => `[data-control="${name}"]`,
} as const;

/**
 * The fields a number on the page shows (`data-value-of`), beside the shell's `valueField` for a figure's plate. Each
 * is one `FactsTable.truth` gives (facts.tsx). `line` is the line's points (its tricks' and its plain cards'), `bar:<kind>`
 * the symbols of a kind on the bar, `closing` the next closing-in hit, `held` what Dead Hang holds, `lands:e<uid>` the
 * line's landing on one foe, `blessings` the blessings she holds.
 */
export const VALUE = {
  gold: "gold",
  deck: "deck",
  energy: "energy",
  draw: "draw",
  discard: "discard",
  line: "line",
  /** The line's plain points, written after the multiplier where there is one. */
  linePlain: "line:plain",
  bar: (k: Kind): string => `bar:${k}`,
  grip: "grip",
  held: "held",
  sand: "sand",
  debts: "debts",
  blessings: "blessings",
  /** How many of one god's blessings she holds, the count beside its mark on the run bar (bar.tsx `GodMark`). */
  blessingsOf: (god: Kind): string => `blessings:${god}`,
  restHeal: "rest-heal",
  lands: (uid: number): string => `lands:e${uid}`,
  landsThing: "lands:thing",
} as const;

/**
 * The glyphs the client draws (glyphs.tsx gives every one, in the packet's line; no part draws a name not here). The
 * shell's plates draw a status by its id, so the pack's status ids are here (line/foes.ts
 * `FOE_STATUS`: `lantern`, `oath`, `cue`, `yanked`, `interest`), and her marks (`grabbed`, `roped`, `whistled`, `marked`, `heckled`, `shorthanded`), a trick of hers that sticks to him (`framed`). Each kind of trick has one symbol everywhere it is shown (LN617): on a
 * card, on the bar, on a spot, on its god's blessings and its daemon (`god-<kind>`, the kind's symbol cut as the gods'
 * crack).
 */
export const GLYPHS = [
  // the run bar, the piles and the shell's parts
  "health", "gold", "deck", "map", "energy", "draw", "discard", "relic", "guard", "hit", "arrive", "flee", "junk", "act", "upgrade", "rest", "prize", "last", "unknown", "elite",
  // the line: the four kinds, one more of any other kind (a Hat Trick's), a card of none, Grip, the closing-in hit, what Dead Hang holds, decay, a wipe-out, an Ultimate
  "line", "trick", "spin", "grind", "hands", "flip", "otherkind", "plain", "times", "grip", "closing", "held", "decay", "wipeout", "ultimate", "land", "landed", "inhand", "ride", "skate", "sand", "seized", "crowd",
  // the gods: a debt is a crack, a blessing its god's mark
  "debt", "god-spin", "god-grind", "god-hands", "god-flip", "mark-spin", "mark-grind", "mark-hands", "mark-flip", "horned",
  // what a hit that grows by itself will be the next time
  "grows",
  // statuses on a foe, and her marks
  "lantern", "oath", "yanked", "interest", "grabbed", "roped", "whistled", "marked", "heckled", "shorthanded", "framed",
  // whom no landing reaches as he stands, and a card of hers that somebody has until he falls
  "unreached", "kept",
  // who is held to his weakest hit (You're Doing Great)
  "praised",
  "shut",
  // the same trick again in one line, and what makes it count for more instead: the wheel of No Brakes
  "stale", "wheel",
  // the undercity's: how full she has let one get, a trick that scores nothing, a sign against each kind, and what is eaten
  "up_late", "hush", "no-spin", "no-grind", "no-hands", "no-flip", "eaten",
  // and whoever came up out of it with her: a card eaten for good if she plays it, one that waits, or one that hatched under the Limpet
  "worm", "put_by", "stamped", "chip",
  // a boss's: the biggest landing he has seen, which the next has to outdo, the hot fat that spits back at one, the health he gets back up with, and the tricks she may still play before each one hits her
  "seen", "fat", "gets_up", "falls",
  // intents, by the parties' wants (packet section 4) and their acts
  "whistle", "armour", "mend", "cue", "fee", "sign", "heave", "aim", "collect", "no-guard", "plate", "cleared",
  // the Huntsman's net over each kind of trick
  "net-spin", "net-grind", "net-hands", "net-flip",
  // what a place has standing on a foe: at the front of a queue, and what the Spear has told her
  "first", "letter",
  // a card that is no trick and gives no Block, by what it does: a look at the draw pile (Wind Up spins, Ask Them opens a debt)
  "scout",
  // a hit that takes coin too, and one for every trick she played
  "hit_coin", "penance",
  // what a place's rule does, on its sign (spot-sign.tsx): he doesn't hit her, it hits them, the fight is over, nobody else comes, no trick goes here
  "spares", "strikes", "over", "nobody", "no-trick", "heavier", "lighter",
  // the line that cannot land yet
  "no-land", "no-ride",
  // the map: each kind of stop, and each spot's shape
  "fight", "hard", "stash", "shop", "boss", "stairs", "rail", "ledges", "bowl", "ramp", "gap", "floor",
] as const;
export type GlyphName = (typeof GLYPHS)[number];

/** A kind as its glyph (every `Kind` is a glyph name). */
export const kindGlyph = (k: Kind | null): GlyphName => (k === null ? "plain" : k);

/** A god's mark, by its kind: its blessings and its daemon wear it (LN624). */
export const godGlyph = (k: Kind): GlyphName => `god-${k}`;
/** What a god hangs over a fight that is his daemon's, by its kind. */
export const markGlyph = (k: Kind): GlyphName => `mark-${k}`;
/** What that is called. */
export const MARK_NAME: Readonly<Record<Kind, string>> = { spin: "The axe", grind: "The flies", flip: "The whip", hands: "The long hand" };

/**
 * A party's face (packet section 5: each fight on the map is its party's face in an inked ring over its spot's shape),
 * one glyph a party of the bible (`parties`), beside `GLYPHS`: glyphs.tsx draws one for every key `PARTY_FACES` lists.
 */
export const partyGlyph = (p: PartyId): string => `face-${p}`;
export const PARTY_FACES: readonly string[] = (Object.keys(parties) as PartyId[]).map(partyGlyph);

export { partyOfMark } from "../mechanics/line/stops.ts";

// ---- frames the screens tool photographs ---------------------------------------------------------------------------------

/**
 * The composed screens (`art.screens`; L57): frames tagged `compose:<name>` (facts.tsx), each photographed at every size
 * of the grid into the art run's `final/vigil/screens/<name>-<W>x<H>.png` by `art/screens.ts` (the manifest's
 * `art.style`). Exactly one frame carries each tag.
 *   fight  the cold open on the Holy Stair: three troopers of the Levy, a line of three tricks open, a landing marked
 *   hard   the Unbending Captain on the stair (LN281: the knights at full size)
 *   boss   the Pay Wagon with a daemon standing for a debt, an Ultimate on the bar to land
 *   run    Act 1's zine page, three rows walked
 *   home   the stash under the rail: the three first parts, one of which she takes (LN545, LN551)
 *   last   the Last Park (T7 r5; LN613, LN620, LN621): Velvet hanging at 1, daemons on the rails for the debts Scuff
 *          owes, and Skate with her beside the kicktail where the run has earned it
 *   offer  the gods' offer at a Rest (T7 r5; LN577, LN614): two blessings held out, each under its god's mark and name,
 *          the Rest's own choices apart and Walk on plainly a way past (LN597)
 */
export const COMPOSED = ["fight", "hard", "boss", "run", "home", "last", "offer"] as const;
export type Composed = (typeof COMPOSED)[number];
export const composeTag = (name: Composed): string => `compose:${name}`;

// ---- the forms, the terms and the upgrade peek (T7 r5) ------------------------------------------------------------------

/**
 * The forms the client lays its pages out in (`GameClient.forms`; LN4011 to LN4014): the desk, and a phone held on its
 * side. Every view, the stage's scene and every layout function branch on `box.form`: the desk's files keep the desk,
 * and the phone's are their own (phone/table.ts, phone/fight.tsx, phone/pages.tsx), built from the same parts.
 */
export const FORMS_LAID = ["desk", "phone"] as const satisfies readonly Form[];

/** The pages between two fights and the drawers, by the names laid.tsx asks for them by: the desk's (views.tsx `DESK_PAGES`) and a phone's (phone/pages.tsx `PHONE_PAGES`). */
export type PagesBetween = Readonly<Record<"run" | "reward" | "rest" | "fence" | "study" | "ending" | "deck" | "draw" | "discard" | "map", PageView<Shape>>>;

/**
 * The game's terms by id (yard/games/only-skating/wiki/terms.ts `terms`, handed to the shell as `words.terms`; LN496,
 * LN606). A rule word in any sentence the shell draws is marked by the registry; a thing on the page that has a meaning
 * and no sentence (a kind on the bar, Grip, the counter, a feat, a god's mark, a debt's crack, a daemon's sign) anchors
 * its term by this id, so a hover opens the term's popout and a click its wiki page. Each id is a term of terms.ts.
 */
export const TERM = {
  kind: { spin: "spin", grind: "grind", flip: "flip", hands: "hands" } as const satisfies Readonly<Record<Kind, string>>,
  godTrick: { spin: "seven-twenty", grind: "last-rail", flip: "four-under", hands: "dead-hang" } as const satisfies Readonly<Record<Kind, string>>,
  god: { spin: "the-carver", grind: "the-scab", flip: "the-kick", hands: "the-catch" } as const satisfies Readonly<Record<Kind, string>>,
  bar: "bar",
  line: "line",
  grip: "grip",
  land: "land",
  ride: "ride",
  decay: "decay",
  closing: "closing-in",
  wipeOut: "wipe-out",
  ultimate: "ultimate",
  hatTrick: "hat-trick",
  fourByFour: "four-by-four",
  groove: "emperors-own-groove",
  eightByFour: "eight-by-four",
  debt: "debt",
  blessing: "blessing",
  daemon: "daemon",
  skate: "skate-with-her",
  crowd: "the-crowd",
  spot: "spot",
  // Things on the page with a meaning and no rule word (LN496; T7 r5 p1, looker-rules 1 and 9).
  health: "health",
  mostHealth: "most-health",
  coin: "coin",
  act: "act",
  drawPile: "draw-pile",
  discardPile: "discard-pile",
} as const;

/**
 * What a card becomes at each upgrade a run can give it, as the faces it becomes, read from the pack's tiers (turn.tsx
 * `upgradesOf`): what a right click on an offered or chosen card shows (LN528). Empty for a card at its last tier.
 */
export type UpgradesOf = (card: CardFaceView) => readonly CardFaceView[];

// ---- what each file exports (index.tsx wires these names) ----------------------------------------------------------------
//
// engine.tsx    `engine: Engine<Shape>`; re-exports `Shape`, `Model`, `Local`, `Msg` from here for the template's files
// turn.tsx      `turnOf: TurnOf`, `godsOf: GodsOf`, `seizedOf`
// slice.tsx     `slice: Slice<Shape>`, `cancel`
// table.tsx     `sceneOf: SceneOf` (the phone's layout on a phone box), `layoutOf: LayoutOf`, `intentOf` (the intent chips
//               facts.tsx holds) and the fight's plates
// line.tsx      `Line` (the line under her feet: the bar, Grip, the counter)
// land.tsx      `LandMark` (a foe's landing), `SkateMark`; tail.tsx `RideOn`; cost.tsx what a turn costs her, drawn; does.tsx what a foe will do
// fight.tsx     `Fight: View<Shape>`, `fightKeys: Keys`
// gestures.tsx  `gestures: Gestures<Shape>`, the gesture table in its header
// turn.tsx      also `upgradesOf: UpgradesOf` and `upgradeFaces`, the shell's `GameClient.upgradesOf` (T7 r5)
// grid.tsx      `layerOf`, `mapGlyphs`, `stopsOpen` and the zine page's marks
// kerb-bar.tsx  `KerbBar`: health, coin, deck, parts, the gods' marks and the debts, map, on every page of a run; kerb-fight.tsx `FightKerb` in a fight
// offer.tsx     `Offer` (OfferProps): the gods' blessings and Walk on, wherever `screen.hub` holds them
// laid.tsx      `viewsOf(dress)`, `route`; which page stands, the desk's or a phone's, each asked for when it is wanted
// views.tsx     `DESK_PAGES: PagesBetween`
// over.tsx      what stands over a page: the story's pictures, a rest gone past
// behind.ts     what a route left behind, on the map's stops
// phone/table.ts  `phoneLayoutOf: LayoutOf` (T7 r5)
// phone/fight.tsx `PhoneFight: View<Shape>` (T7 r5)
// phone/pages.tsx `PHONE_PAGES: PagesBetween` (T7 r5)
// cover.tsx     `Cover: View<Shape>`: the title and the page of boards, title.tsx's words over skin/cover.tsx's picture
// beats.tsx     `cues: CueTable<Shape>`
// art.tsx       `art: ArtTable`, `stage: StageTable` (`renderer: Theatre` from skin/theatre.tsx, LN369), `look: Look`
// standins.tsx  `standIn(art)`: every plate, card and part with no final, drawn in code in vigil's inks
// skin.tsx      `skins: SkinSet`, `PALETTE` (vigil's inks for the page's parts, in one place)
// glyphs.tsx    `glyphs: Record<GlyphName, { svg: string; title: string }>`, each kind's symbol and each god's mark the
//               look's own drawing (client/skin/ui.ts), one drawing a kind everywhere (LN617)
// skin/**       the look's code (Codex's, LN493, LN527): the Theatre, the cast, the places, the pictures, the render page
// facts.tsx     `facts: FactsTable<Shape>`, `frames: FrameSource<Shape>`
// intro.ts      `INTRO`: the pack's (content `intro`), pictured screens
// dress.tsx     `DRESS`: null (no owner row dresses this game's window)
// index.tsx     the client: `defineGame<Shape>(clientWith(DRESS))`, with `words` (its `terms` the game's, wiki/terms.ts) and
//               `forms: FORMS_LAID`

/** The fight's turn of a state: null off a fight's player turn (turn.tsx). Reads the state; writes nothing. */
export type TurnOf = (state: GameState) => LineTurn | null;

/** The run's gods of a state (turn.tsx). */
export type GodsOf = (state: GameState) => Gods;

/** What the stage stands now (`Views.stage`): Scuff and each foe the presented view still shows, at the table's places. */
export type SceneOf = (m: Model, box: DesignBox) => StageScene | null;

/** A key the page takes (`Views.keys`' part for a page). */
export type Keys = (e: KeyboardEvent, m: Model, send: Send<Shape>) => boolean;

/** Where a fight's parts stand in the design box (table.tsx `layoutOf`). Pure: the same box and foes give the same layout. */
export type FightLayout = {
  /** One px of the page a fight was drawn on, on this one (unit.ts). */
  readonly u: number;
  /** The stage's rect, the figures' band within it and the bottom band's top (`StageScene.bandTop`). */
  readonly stage: Rect;
  readonly bandTop: number;
  /** The kerb the stage stands behind, from page's edge to page's edge: its iron, which the line runs along, over its stone. */
  readonly kerb: { readonly y: number; readonly iron: number; readonly stone: number; /** How far along the page one of its stones ends: hers and the first of theirs, and then each two of theirs. */ readonly joints: readonly number[] };
  /** Scuff: her feet, idle height, and her half of the kerb's stone. */
  readonly hero: { readonly feet: Point; readonly height: number; readonly plate: Rect };
  /** Each foe in board order: its feet, height, its part of the stone, its intent's anchor and its landing mark's; `ends`: his intent ends at its room's right, before his head; `starts`: it starts at its room's left, behind his head; `asks`: what his debt asks stands over his intent (a daemon). */
  readonly foes: readonly { readonly uid: number; readonly feet: Point; readonly height: number; readonly plate: Rect; readonly intent: Point & { readonly ends?: true; readonly starts?: true }; readonly land: Point; readonly asks?: true; /** On a phone: his head, as wide as he is there. */ readonly head?: Rect; /** He has a number of his own at either side of his head (hammers.ts): a blow's stands under them. */ readonly holds?: true; }[];
  /** Her line, its foot where all that stands on the stone has it: on her stone, or on the iron's free end over her health where theirs begins too near to her (kerb-line.tsx). */
  readonly line: Rect & { readonly on: "stone" | "lip" };
  /** The hand's band, the piles and Energy at its left, UNDO and the sticker at its right. */
  readonly hand: Rect;
  readonly counters: Rect;
  readonly endColumn: Rect;
};
/**
 * `place`: the set the fight stands in (`placeOfFight`), whose levels (`SET`) stand Scuff and the foes; absent, Act 1's
 * (T7 r5: every caller passes it). On a phone box `sceneOf` and the phone's fight read `phoneLayoutOf`, of this type.
 */
export type LayoutOf = (box: DesignBox, foes: readonly LaidFoe[], place?: FightPlace, /** How much of a desk's top, before the signs at the corner, no foe's intent stands in: who is next in has it. */ kept?: number) => FightLayout;
/** A foe as a layout stands it; `chips`: how many stand on its plate, which a phone's is made wide enough for; `apart`: he stands well clear of the one before him (table.tsx `roomOf`); `asks`: he asks a debt back, which stands over his signs. */
export type LaidFoe = { readonly uid: number; readonly enemy: string; /** So many of him stand there side by side and are one foe (the Weepers). */ readonly many?: number; readonly chips?: number; readonly apart?: true; readonly asks?: true; /** How high he holds his head, of his drawing's height, where he doesn't stand upright (stands.ts). */ readonly head?: number; /** The figure he is drawn as, where he is one of two alike and has a body of his own. */ readonly drawn?: string };

/** The gods' offer on a page (offer.tsx): the acts legal now, each its own control in its own place, Walk on apart. */
export type OfferProps = { readonly offer: readonly HubView[]; readonly gods: Gods; readonly act: number; /** The tricks of each kind her deck holds. */ readonly deck: Readonly<Record<Kind, number>>; readonly held: Held; readonly gifts: Gifts; /** Who ends this act, by key; null where nobody says yet. */ readonly boss: string | null };

/** The look's readings the fight and the stage draw with (art.tsx `look`). */
export type Look = {
  /** `StageFigure.art` of a foe by its content id. */
  figureArt(enemy: string): string;
  /** `StageScene.backdrop` of a fight: its place's plate (`ART.plate(act, caseId)`), the key the Theatre's world is chosen by. */
  backdrop(caseId: string, act: number): string;
  /** `CardFace.art` of a card by its content id, or null when the art run has no picture for it (the frame draws its glyph). */
  cardArt(card: string): string | null;
};

/** A reward or shop card's face as the shell's frame draws it (table.tsx `faceOf`). */
export type FaceOf = (c: CardFaceView & { readonly uid?: number }, uid?: number) => CardFace;

/**
 * The plan a priced end is read beside (core `endTurnPlan`): whether any intent of their turn is hidden. Core also counts a card taken
 * out of the draw pile, and here none is drawn before her next turn: Clutch, a Collector's hook and a bouncer take one they
 * name. LAND then said "Their next moves are hidden" beside a blow of 40 in plain sight (2026-12-24).
 */
export const planHides = (p: EndTurnPlan | null): boolean => p !== null && p.unknown.some((u) => u.why === "hiddenIntents");
