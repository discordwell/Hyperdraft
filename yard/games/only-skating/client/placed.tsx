// The places by the road where she takes something that is there: a Stash's hole in the wall (stash.tsx) and a Rest's dry
// drain (rest.tsx). The place is one picture over the whole page (skin/hide.ts), one lamp burning in it, and what it
// offers stands on its ledge or hangs from its pipe: one large thing for each choice, its few words under it, the whole
// of it the control. What is under the pointer or the keys is lit as the lamp lights; nothing else changes, so what is
// not looked at is as easy to read as before.

import type { CSSProperties, ReactNode } from "react";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useLit } from "./cell.tsx";
import { BARE, LookAt } from "./closer.tsx";
import type { Frame } from "./skin/hole.ts";

export type Room = { readonly w: number; readonly h: number };
/** A place as it lies on a page's room: how large its picture is drawn and from where, its room's left, width and top, and its ledge. */
export type Laid = { readonly k: number; readonly left: number; readonly up: number; readonly x: number; readonly w: number; readonly top: number; readonly ledge: number };

/** The picture covers the room with the place's middle at `centre` of it; `foot` is what the page needs under the ledge, for its words and the way on. Where things hang, the pipe they hang from is in sight first (`hangs`). */
export function placeIn(frame: Frame, room: Room, foot: number, centre = room.w / 2, hangs = false): Laid {
  const k = Math.max(room.w / frame.w, room.h / frame.h, centre / (frame.w * frame.mid), (room.w - centre) / (frame.w * (1 - frame.mid))), w = frame.w * k, h = frame.h * k;
  const held = (at: number, least: number): number => Math.min(0, Math.max(least, at));
  const left = held(centre - frame.mid * w, room.w - w);
  const low = Math.min((room.h - h) / 2, room.h - foot - frame.ledge * h);
  const up = held(hangs ? Math.max(low, PIPE * k - frame.top * h) : low, room.h - h);
  const x = Math.max(EDGE, left + frame.left * w), right = Math.min(room.w - EDGE, left + frame.right * w);
  return { k, left, up, x, w: right - x, top: up + frame.top * h, ledge: up + frame.ledge * h };
}
const EDGE = 8;
/** What a pipe that things hang from needs over the line they hang on. */
const PIPE = 40;

/** The place's picture under a page, never a control. */
export function PlacePicture(props: { readonly art: string; readonly frame: Frame; readonly at: Laid; /** What of it moves by itself. */ readonly children?: ReactNode }) {
  const { frame, at } = props, w = Math.round(frame.w * at.k), h = Math.round(frame.h * at.k);
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: at.left, top: at.up, width: w, height: h, pointerEvents: "none" }}>
      <style>{LIT_NOT_BOXED}</style>
      <Art artKey={props.art} w={w} h={h} fit="fill" />
      {props.children}
    </div>
  );
}
/** A pointer over a thing lights it, with no box drawn round it (the shell's for any button); the keys keep their box. */
const LIT_NOT_BOXED = "[data-placed] > button:hover:not(:focus-visible) { outline: none; }";

/** The letter of a thing's word on a place drawn `k` large. */
export const wordSize = (k: number): number => Math.max(19, Math.round(40 * k));

export type Placed = {
  /** Its middle across the page, the line its foot is on, and how wide and tall the control is over that line. */
  readonly x: number;
  readonly foot: number;
  readonly wide: number;
  readonly tall: number;
  /** The room its words have beyond the line, at the far edge of it, and their letter: under what stands, and over what hangs where somebody is under it (`wordOver`). */
  readonly under: number;
  readonly letter: number;
  readonly wordOver?: boolean;
  readonly label: string;
  readonly tip: TipWords | null;
  readonly word?: ReactNode;
  /** It stands on the ledge, a shadow under it, or hangs. */
  readonly hangs?: boolean;
  /** It is not here now: it has come forward itself (closer.tsx). */
  readonly away?: boolean;
  readonly control?: string;
  readonly moveOn: string;
  /** A press takes it (null: nothing to take now), or only brings it up close (closer.tsx). */
  readonly does: { readonly takes: ActionKey | null } | { readonly looks: string; readonly onLook: (key: string) => void };
  /** The thing itself: a picture or a card, drawn no taller than `tall`. */
  readonly children: ReactNode;
};

/** One thing of a place. */
export function PlacedThing(props: Placed) {
  const { foot, wide, tall, under, word, does } = props, over = props.wordOver === true, below = over ? 0 : under;
  const [on, lit] = useLit();
  const tip = useTip(props.tip ?? { title: props.label, line: "" });
  const style: CSSProperties = { ...BARE, position: "relative", width: "100%", height: "100%", minWidth: 0, minHeight: 0, display: "block", textTransform: "none", color: "inherit" };
  // Only the thing's own box takes a press: its light and shadow lie past it, over the bare place.
  const inner = (
    <>
      <span aria-hidden="true" style={{ position: "absolute", left: "-12%", right: "-12%", top: "-8%", bottom: below - tall * 0.1, pointerEvents: "none", background: LAMPLIGHT, opacity: on ? 1 : 0, transition: "opacity 120ms" }} />
      {props.hangs !== true && <span aria-hidden="true" style={{ position: "absolute", left: "8%", right: "8%", bottom: below - tall * 0.05, height: tall * 0.12, pointerEvents: "none", background: SHADOW }} />}
      <span style={{ position: "absolute", left: 0, right: 0, bottom: below, height: tall, display: "flex", alignItems: props.hangs === true ? "flex-start" : "flex-end", justifyContent: "center", transformOrigin: props.hangs === true ? "50% 0%" : "50% 100%", transition: "transform 120ms, filter 120ms", transform: on ? "scale(1.05)" : "none", filter: on ? "brightness(1.35)" : "none" }}>{props.children}</span>
      {word !== undefined && (
        <span className="display" style={{ position: "absolute", left: "-10%", right: "-10%", pointerEvents: "none", [over ? "top" : "bottom"]: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.28em", fontSize: props.letter, lineHeight: 1.3, whiteSpace: "nowrap", color: on ? "var(--hot)" : "var(--game-bone)", textShadow: "0 2px 4px var(--ink), 0 0 12px var(--ink)" }}>
          {word}
        </span>
      )}
    </>
  );
  return (
    <div {...lit} data-placed="" style={{ position: "absolute", left: Math.round(props.x - wide / 2), top: Math.round(foot - tall - (over ? under : 0)), width: wide, height: Math.round(tall + under), ...(props.away === true ? { opacity: 0 } : {}) }}>
      {"takes" in does ? (
        <ActionButton actionKey={does.takes} {...(props.tip === null ? {} : { tip })} moveOn={props.moveOn} {...(props.control === undefined ? {} : { control: props.control })} style={style}>
          {inner}
        </ActionButton>
      ) : (
        <LookAt at={does.looks} label={props.label} tip={props.tip ?? { title: props.label, line: "" }} onLook={does.onLook} style={style}>
          {inner}
        </LookAt>
      )}
    </div>
  );
}
const LAMPLIGHT = "radial-gradient(closest-side, color-mix(in srgb, var(--game-spin) 42%, transparent), transparent)";
const SHADOW = "radial-gradient(closest-side, var(--ink), transparent)";

/** A thing's picture, as tall as it stands, its foot on the line. */
export function ThingPicture(props: { readonly art: string; readonly px: number; readonly hangs?: boolean }) {
  return (
    <span aria-hidden="true" style={{ width: props.px, height: props.px, flex: "none" }}>
      <Art artKey={props.art} w={props.px} h={props.px} fit="contain" style={{ objectPosition: props.hangs === true ? "50% 0%" : "50% 100%" }} />
    </span>
  );
}
