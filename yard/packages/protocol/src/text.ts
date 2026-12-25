// An Observation as plain text for a person or a model player (bible part 3 Tier 2): its page (page.ts), told (tell.ts).
// Unit: protocol (U7).

import type { CardFaceView, IntroData, MapView, Observation, Words } from "@yard/core";
import { mapOf } from "./page-between.ts";
import type { PageOptions } from "./page-of.ts";
import { pageOf } from "./page-of.ts";
import { cardOf } from "./page-fight.ts";
import { mapTold, offeredLine, tell, tellEach } from "./tell.ts";

export type RenderOptions = Omit<PageOptions, "all"> & {
  /**
   * Lists the spend actions as one line, "spend 1 to 2 of: ...", when they
   * are exactly every set of 1 to k of some cards; otherwise lists each.
   */
  readonly compactSpends?: boolean;
};

/** The whole screen, for who has an observation and no game. */
export const renderObservation = (obs: Observation, o: RenderOptions = {}): string => (o.compactSpends === true ? tell : tellEach)(pageOf(obs, o));

/** A card that is offered: its head, its rarity and its text. */
export const offeredCard = (c: CardFaceView, w?: Words): string => offeredLine(cardOf(c, { rarity: true }), w?.power);

/** The act's map alone. */
export const mapLines = (m: MapView, w: Pick<Words, "money" | "relic" | "unknownHolds" | "unknownUntil"> = {}): string[] => mapTold(mapOf(m, w));

/**
 * The run's introduction as the text game prints it before its first screen (core `Content.intro`; asks delve
 * A1-text-intro, beast T5-text-intro): screen by screen, as the shell draws it picture by picture, each screen's lines
 * a paragraph, a person's line quoted with their name, the telling's own plain. Null for a pack with none.
 */
export function renderIntro(intro: IntroData | undefined): string | null {
  if (intro === undefined) return null;
  const screens = intro.screens ?? [{ picture: "", lines: intro.lines }];
  return screens.map((s) => s.lines.map((l) => (typeof l === "string" ? l : `${l.by}: “${l.text}”`)).join("\n")).join("\n\n");
}
