// The story between cases (docs/yard/noir/bible/hub/office-and-city.md section 11.3): each case's opening and closing
// how, each lead's what, the office's channels and the days off. Presentational only: kept outside `game.content`, so
// no hash, seed or trace moves.

import type { ActNo, CaseId, Condition, LeadId } from "@yard/core";
import type { ArtKey, DistrictId, OfficeThing } from "../city/types.ts";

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
  /** The case card: why Augie is here. At most 30 words. */
  readonly opening: Words;
  /** When two leads reach the case, the card's opening by the lead followed. */
  readonly openingBy?: Readonly<Partial<Record<LeadId, Words>>>;
  /** Who says the close, beside its words; on a close with no words, the one face in its picture, whose face is on a
   *  lead it hands on (the sections' read-throughs). */
  readonly speaker: Speaker;
  /** The close's one speech, read in a breath (BUILD-WORDS W6); empty when its picture carries it. */
  readonly cracked: Words;
  /** Only where passing by fighting tells a different story (an ordinary case with people to fight). */
  readonly passed?: Words;
  readonly swap?: readonly When<{ readonly cracked: Words; readonly passed?: Words }>[];
  readonly answer?: Answer;
  readonly picture?: ClosePicture;
  /** An elite's or a boss's portrait at the head of its reward's receipt, saying whose take the cards are (W6). */
  readonly head?: Speaker;
  /** Absent: the close tells its follow-ups, or nothing more. */
  readonly hands?: HandOn;
  readonly knows: readonly Circle[];
};

export type LeadStory = {
  readonly lead: LeadId;
  /** Pool and street leads: the fact, at most 25 words, written to follow any hands or joint. */
  readonly what?: Words;
  readonly circles?: readonly Circle[];
  readonly channel: ChannelId;
  /** Speakers the what is about, who therefore never tell it (Sorkin does not tell of Sorkin's tickets). */
  readonly about?: readonly Speaker[];
  /** The midpoint and the elites: their own passage, at most 45 words. */
  readonly arrives?: Words;
  /** An elite gone sour, at most 20 words. */
  readonly soured?: Words;
  readonly add?: readonly When<string>[];
};

export type Channel = {
  readonly id: ChannelId;
  /** The office's hotspot the channel's object stands at (a note at the letter slot, chalk on the door). */
  readonly object: OfficeThing;
  /** A silhouette behind the door's glass, for a channel that is a person on the landing. */
  readonly glass?: ArtKey;
  /** Who the channel is, for `LeadStory.about`. */
  readonly speaker?: Speaker;
  /**
   * Who stands at the door with a lead that comes this way (the road kid with Tuesday's chalk): on a card whose face is
   * theirs, the act's joint goes before the lead's own line (BUILD-WORDS W5, "Old Tuesday sent me.").
   */
  readonly bringer?: Speaker;
  /** At most 10 words, ending in a colon; one per act the channel is used in. */
  readonly joint: Readonly<Partial<Record<ActNo, string>>>;
};

export type DayOff = "rest" | "study" | "fence";

export type DayOffStory = {
  readonly act: ActNo;
  readonly kind: DayOff;
  readonly speaker: Speaker;
  /** At most 15 words. */
  readonly line: Words;
  readonly lineWhen?: readonly When<Words>[];
  readonly hands?: HandOn;
  readonly knows: readonly Circle[];
};

/** A day's office passage (R8): it carries its own lead-in, so no joint is printed before it. */
export type DayPassage = {
  readonly channel: ChannelId;
  readonly words: Words;
  /**
   * The chalk mark the door shows with a chalk passage that names one, in place of Tuesday's usual sign (the client draws
   * it). Act 1 day 9's "a cage" stood under the painted circle and cross (Her Mark 4a's look, finding 10).
   */
  readonly chalk?: "cage";
};

export type ActStory = {
  readonly act: ActNo;
  /** The office's caption on the act's first visit, at most 12 words. */
  readonly caption: string;
  /** The act's call, at most 25 words: Acts 2 and 3 in the office, Act 1 on the cold open's case card after the intro. */
  readonly call?: { readonly channel: ChannelId; readonly words: Words };
  /** Going out by the door when only walking the beat is legal. */
  readonly beat: Words;
  /** A hazed district's teaser, at most 12 words. */
  readonly hazed: Readonly<Partial<Record<DistrictId, string>>>;
  /**
   * A day's office passage (R8), at most 45 words, carrying its own lead-in: said once, on its day, in its channel's
   * place. Never on day 1, whose one leadless office passage is the act's call.
   */
  readonly days?: Readonly<Partial<Record<number, DayPassage>>>;
};

export type IntroPanel = { readonly panel: ArtKey; readonly line: string };

export type Story = {
  readonly cases: readonly CaseStory[];
  readonly leads: readonly LeadStory[];
  readonly channels: readonly Channel[];
  readonly daysOff: readonly DayOffStory[];
  readonly acts: readonly ActStory[];
  /** The black beat between the freeze and the panels (section 12.2). */
  readonly black: string;
  readonly intro: readonly IntroPanel[];
  /** Each lead's cases, from the content, so a street case closed is never handed its own lead again. */
  readonly targets: Readonly<Partial<Record<LeadId, readonly CaseId[]>>>;
};

/** What the player last did, which tells the day's passages (section 11.4); `tell` takes null for a day nothing told. */
export type Did =
  | { readonly kind: "case"; readonly case: CaseId; readonly way: "cracked" | "passed" }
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
