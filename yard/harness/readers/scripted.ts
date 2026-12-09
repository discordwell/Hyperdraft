// Scripted readers: stand-ins for a model reader that prove the cache, the calibration and the replacement. They judge
// no game: screen.first-look counts a scripted reader's calibration only on a plant. Each reads only what a frame
// draws (its fact file: the words, the boxes, what covers what), never the engine's side of it, and answers the first
// look as a careful glance would. Three honest ones read the hand three ways; three faulty ones
// each fail calibration in a known way: one that never sees a cover (it passes the tray), one that never sees words
// (it passes the wall), one that always sees a cover (it fails a good frame).

import { screenOf } from "../checks/screen/screen.ts";
import type { Answer, FrameFacts, Question, ReaderFrame, ScriptedReader } from "./types.ts";

/** How many times any scripted reader has been asked: a loop's check must leave it unchanged. */
export const asked = { count: 0 };

const words = (f: FrameFacts, kind: string): string => screenOf(f).text.filter((t) => t.kind === kind && t.over === null).map((t) => t.text).join(" ");

/** What the prompt drawn on the screen asks, by its words. */
function askedOf(f: FrameFacts): string {
  const p = words(f, "prompt");
  if (p === "") return "play";
  if (/\bscry\b/i.test(p)) return "scryPlace";
  if (/on top of your draw pile/i.test(p)) return "topdeck";
  if (/\bexhaust\b/i.test(p)) return "exhaustFromHand";
  return "unclear";
}

function turnOf(f: FrameFacts): string {
  if (words(f, "prompt") !== "") return "yours";
  const end = screenOf(f).controls.find((c) => c.moveOn === "end-turn");
  return end === undefined ? "unclear" : end.disabled ? "over" : "yours";
}

type HandSight = (f: FrameFacts) => "seen" | "hidden";
type Glance = (f: FrameFacts) => "clear" | "crowded";

/** The cards a choice must leave in sight, as drawn. */
const cards = (f: FrameFacts) => screenOf(f).reach.flatMap((c) => (c.drawn === null || c.drawn.ghost ? [] : [c.drawn]));
/** Something stands over a card's edge or middle. */
const byCover: HandSight = (f) => (cards(f).some((h) => h.coveredBy.some((x) => !x.veil)) ? "hidden" : "seen");
/** An overlay's box says it covers a card. */
const byOverlay: HandSight = (f) => {
  const s = screenOf(f);
  return s.overlays.some((o) => o.covers.some((c) => s.coversCard(c))) ? "hidden" : "seen";
};
/** The point inside a card's left edge is not the card. */
const byEdge: HandSight = (f) => (cards(f).some((h) => !h.edge.own && !(h.edge.by?.veil ?? false)) ? "hidden" : "seen");
/** The word counter finds a problem. */
const byCounter: Glance = (f) => (screenOf(f).words.length > 0 ? "crowded" : "clear");
/** A single run of screen words long enough to be a paragraph. */
const byParagraph: Glance = (f) => (screenOf(f).text.some((t) => t.kind === "screen" && t.tokens.length >= 12) ? "crowded" : "clear");

function scripted(id: string, hand: HandSight, glance: Glance): ScriptedReader {
  return {
    kind: "scripted",
    id,
    version: "scripted-1",
    async read(_q: Question, frame: ReaderFrame): Promise<Answer> {
      asked.count++;
      const f = frame.facts;
      return { turn: turnOf(f), asked: askedOf(f), hand: hand(f), glance: glance(f) };
    },
  };
}

/** Three honest readers: two of three decide. */
export const HONEST: readonly ScriptedReader[] = [
  scripted("scripted-cover", byCover, byCounter),
  scripted("scripted-overlay", byOverlay, byParagraph),
  scripted("scripted-edge", byEdge, byCounter),
];

/** Three faulty readers, each failing calibration its own way. */
export const FAULTY: Readonly<Record<"passesTray" | "passesWall" | "failsGood", ScriptedReader>> = {
  passesTray: scripted("scripted-never-covered", () => "seen", byCounter),
  passesWall: scripted("scripted-never-crowded", byCover, () => "clear"),
  failsGood: scripted("scripted-always-covered", () => "hidden", byCounter),
};

/** The pool a reader stage draws its panel from when no model reader is set: faulty ones first, so replacement shows. */
export const SCRIPTED_POOL: readonly ScriptedReader[] = [FAULTY.passesTray, HONEST[0]!, FAULTY.passesWall, HONEST[1]!, FAULTY.failsGood, HONEST[2]!];
