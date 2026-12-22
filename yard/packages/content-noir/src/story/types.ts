// The story between cases (docs/yard/noir/bible/hub/office-and-city.md section 11.3): each case's closing how, how each
// lead reaches the office, the office's days and the days off. Presentational only: kept outside `game.content`, so no
// hash, seed or trace moves. Since the words build (BUILD-WORDS W3, W4, 2026-12-09) a case has no opening (no case
// card), an act no call and no caption (no office on its day 1), and a lead's arrival is a picture with no words.

import type { ActNo, CaseId, Condition, EncounterWay, LeadId } from "@yard/core";
import type { ArtKey, OfficeThing } from "../city/types.ts";

/** Who in Harrow would know a thing (section 11.1). A how passes a what on only when it knows one of the what's circles. */
export type Circle =
  | "flats" | "laundry" | "street" | "jungle" | "rail" | "docks" | "river" | "morgue" | "pawn"
  | "house" | "precinct" | "press" | "hill" | "lantern" | "cut";

/** How a lead reaches the office when the last speaker would not know it. */
export type ChannelId = "door" | "phone" | "paper" | "chalk" | "tag" | "ida" | "window" | "cobbler" | "rosa";

/**
 * Who says a line between fights, by the portrait beside it (BUILD-WORDS W2; VOICE.md rule 1, "a face beside every
 * line"): a bust, or Augie. Augie says only his narrated lines (VOICE rule 3): in Act 1, intro panel 4 and the school's
 * close; a close or a lead's card spoken by anyone else names them.
 */
export type Speaker = ArtKey | "augie";

/** Sentences, joined with one space. */
export type Words = readonly string[];
/** A variant chosen by flags, read after the case's onClose (rule 5 of section 11.2): every condition must hold. */
export type FlagCondition = Extract<Condition, { readonly cond: "flag" }>;
export type When<T> = { readonly when: readonly FlagCondition[]; readonly then: T };

/**
 * A close that hands on a drawn or street lead its speaker knows (section 11.2; BUILD-WORDS W5, W6): the close shows the
 * lead's pin and name under a thin rule, and that lead's card shows who brought it. The card's face is `by`, else the
 * close's speaker (Augie brings no lead: his closes leave the lead's own bringer); `says` goes before the lead's own line,
 * on that card only.
 */
export type HandOn = { readonly by?: Speaker; readonly says?: string };

/**
 * The found thing a close shows in front of its dimmed place (BUILD-WORDS W6; the pictures W13 painted, `close/<x>`):
 * the first `when` whose flags all hold, else `passed` when the case was passed by fighting, else `cracked`. A close with
 * none shows its place alone.
 */
export type ClosePicture = { readonly cracked?: ArtKey; readonly passed?: ArtKey; readonly when?: readonly When<ArtKey>[] };

/** A second speech after the close's own (the school: Augie's line, then Stanley's), its speaker's face beside it. */
export type Answer = { readonly speaker: Speaker; readonly line: Words };

export type CaseStory = {
  readonly case: CaseId;
  /** Who says the close, beside its words; on a close with no words, the one face in its picture, whose face is on a
   *  lead it hands on (the sections' read-throughs). */
  readonly speaker: Speaker;
  /** The close's one speech, read in a breath (BUILD-WORDS W6); empty when its picture carries it. */
  readonly cracked: Words;
  /** Only where passing by fighting tells a different story (an ordinary case with people to fight). */
  readonly passed?: Words;
  /** What is said when he is out of it with nothing paid (an arrest). Absent: no close is told. */
  readonly unpaid?: Words;
  readonly swap?: readonly When<{ readonly cracked: Words; readonly passed?: Words }>[];
  readonly answer?: Answer;
  readonly picture?: ClosePicture;
  /** An elite's or a boss's portrait at the head of its reward's receipt, saying whose take the cards are (W6). */
  readonly head?: Speaker;
  /** Absent: the close tells its follow-ups, or nothing more. */
  readonly hands?: HandOn;
  readonly knows: readonly Circle[];
};

/**
 * A prop an arrival or a day lays in the office picture (`office/prop/<id>`), where the office's manifest places it: a
 * note, a pawn ticket or a toe tag under the door, the paper on the mat, chalk on the door frame, a card in the door.
 */
export type OfficeProp = "note" | "tag" | "paper" | "chalk" | "chalk_cage" | "sal_card" | "pawn_ticket" | "glove" | "handbill" | "landing_lamp";

/**
 * How an arrival shows in the office (BUILD-WORDS W4; VOICE.md's screens table: "the telephone ringing, a card in the
 * door, smoke at the window, a face at the glass, a new pin"): no page and no words, each part drawn.
 */
export type ArrivalShow = {
  /** A prop laid down. */
  readonly prop?: OfficeProp;
  /** A face behind the door's glass (`office/glass/<id>`). */
  readonly glass?: ArtKey;
  /** The telephone ringing, or smoke at the window and someone in the street shouting up. */
  readonly ring?: "telephone" | "window";
};

export type LeadStory = {
  readonly lead: LeadId;
  /** Who in Harrow would know of a pool or street lead (a close hands on a lead only when its speaker knows a circle). */
  readonly circles?: readonly Circle[];
  readonly channel: ChannelId;
  /** Speakers the lead is about, who therefore never hand it on (Sorkin does not tell of Sorkin's tickets). */
  readonly about?: readonly Speaker[];
  /** The lead's own arrival, where its channel's would say the wrong thing (Big Sal's card in the door). */
  readonly shows?: ArrivalShow;
};

export type Channel = {
  readonly id: ChannelId;
  /** The office's hotspot the channel's object stands at (a note at the letter slot, chalk on the door). */
  readonly object: OfficeThing;
  /** How a lead by this channel arrives in the office, in every act. */
  readonly shows: ArrivalShow;
  /** Who the channel is, for `LeadStory.about`. */
  readonly speaker?: Speaker;
  /**
   * Who stands at the door with a lead that comes this way (the road kid with Tuesday's chalk): on a card whose face is
   * theirs, the act's joint goes before the lead's own line (BUILD-WORDS W5, "Old Tuesday sent me.").
   */
  readonly bringer?: Speaker;
  /** The lead-in a lead card by this channel's bringer says before its line, by act: no arrival is told in words. */
  readonly joint: Readonly<Partial<Record<ActNo, string>>>;
};

export type DayOff = "rest" | "study" | "fence";

export type DayOffStory = {
  readonly act: ActNo;
  readonly kind: DayOff;
  /**
   * The day off's close, a picture with no words (BUILD-WORDS W4: the desk at two; the cot, his shoes on; the shop's
   * keeper), and the first of its variants by flag whose conditions hold.
   */
  readonly picture: ArtKey;
  readonly pictureWhen?: readonly When<ArtKey>[];
  readonly speaker: Speaker;
  /** At most 15 words. */
  readonly line: Words;
  readonly lineWhen?: readonly When<Words>[];
  readonly hands?: HandOn;
  readonly knows: readonly Circle[];
};

/**
 * What the office shows on a day of the act (BUILD-WORDS W4, the office's day-of-act changes as pictures): a face at
 * the door's glass and a prop that morning, the window's view from that day on, and at most one spoken line, the only
 * one the office speaks (Act 1 day 9's road kid). Act 1 day 9's cage in yellow chalk stood under the painted circle and
 * cross before it had its own picture (Her Mark 4a's look, finding 10).
 */
export type OfficeDay = {
  /** Who says the day's line, beside its words at the door's glass, and the words. */
  readonly speaker?: Speaker;
  readonly words?: Words;
  /** A face behind the door's glass that morning. */
  readonly glass?: ArtKey;
  /** A prop laid down that morning; with `stays`, there to the act's end. */
  readonly prop?: OfficeProp;
  readonly stays?: boolean;
  /** The window's view from that day to the act's end (Act 3's lamps lit the length of Cable Street). */
  readonly window?: ArtKey;
};

export type ActStory = {
  readonly act: ActNo;
  /** Going out by the door when only walking the beat is legal. */
  readonly beat: Words;
  /** The office's days (never day 1, which has no office: the act's cold open comes straight after its seam). */
  readonly days?: Readonly<Partial<Record<number, OfficeDay>>>;
};

/**
 * An intro panel and the line under it, its speaker's face beside it (VOICE.md rule 1); the first, Harrow from the lake,
 * has none (its painting carries it). `then` is a second speaker's line after the first (panel 4: Augie's, in 1931).
 */
export type IntroPanel = {
  readonly panel: ArtKey;
  readonly line?: string;
  readonly by?: Speaker;
  readonly then?: { readonly by: Speaker; readonly line: string };
};

export type Story = {
  readonly cases: readonly CaseStory[];
  readonly leads: readonly LeadStory[];
  readonly channels: readonly Channel[];
  readonly daysOff: readonly DayOffStory[];
  readonly acts: readonly ActStory[];
  /** The line on black at the start of every run, before the panels a profile sees once, its speaker's face beside it. */
  readonly opening: { readonly by: Speaker; readonly line: string };
  readonly intro: readonly IntroPanel[];
  /** Each lead's cases, from the content, so a street case closed is never handed its own lead again. */
  readonly targets: Readonly<Partial<Record<LeadId, readonly CaseId[]>>>;
};

/** What the player last did, which tells the day's passages (section 11.4); `tell` takes null for a day nothing told. */
export type Did =
  | { readonly kind: "case"; readonly case: CaseId; readonly way: EncounterWay }
  | { readonly kind: "dayOff"; readonly off: DayOff }
  | { readonly kind: "beat" }
  | { readonly kind: "actStart" };

export type ArrivalWhy = "followUp" | "drawn" | "street" | "midpoint" | "elite";
export type Arrival = { readonly lead: LeadId; readonly why: ArrivalWhy; readonly soured: boolean };

/** The lead a close scene hands on (HandOn): its pin under the thin rule, and who brings it to its card. */
export type Handed = { readonly lead: LeadId; readonly by?: Speaker; readonly says?: string };

export type Passage = {
  readonly where: "scene" | "office";
  readonly speaker: Speaker | ChannelId;
  readonly lines: readonly string[];
  /** A scene's second speech (CaseStory.answer). */
  readonly answer?: { readonly speaker: Speaker; readonly lines: readonly string[] };
  /** A scene's found thing, in front of its dimmed place (ClosePicture). */
  readonly picture?: ArtKey;
  /** A scene's handed-on lead. */
  readonly handed?: Handed;
  /** The leads this passage tells, whose pins drop beside it. */
  readonly leads: readonly LeadId[];
};

export type Told = { readonly scene: Passage | null; readonly office: readonly Passage[] };
