// A boss's name over the door (table.tsx `signNow`), in letters that are lit (2026-12-28; mechanics/cage/off-air.ts). What
// frightens him in a turn puts them out one after the other from the left, each as that is told; those the card held would
// put out are hollow, in the colour of whatever a card in the air would do; and with the last of them the whole sign goes, and he is off the air. As the next turn begins they come
// back in one run from the left.
//
// It is the measure of his fight, so it hangs over the room's own sign, large enough to be read at a glance on a phone too,
// under whatever is said over the room.

import { useRef, type CSSProperties } from "react";
import type { CaseId } from "../../../packages/core/src/index.ts";
import type { Delivered, Rect } from "../../../packages/shell/src/game.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { frightIn } from "../mechanics/cage/lands.ts";
import { lettersOut, nameSays } from "../mechanics/cage/off-air.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import { CAGE } from "../mechanics/types.ts";
import { look } from "./art.tsx";
import { useMoves } from "./door.tsx";
import { SPARE, widthOf } from "./letters.ts";
import { BAR_H } from "./phone/rect.tsx";
import type { BeastEvent, CageTold, Model, PlayPreview } from "./shape.tsx";
import { roomNamed, type RoomName } from "./skin/brush.ts";
import { PALETTE } from "./skin/palette.ts";
import { cageOf, encounterOf, pageObs, type FightLayout } from "./table.tsx";
import { asWho } from "./who.ts";

type Air = NonNullable<CageView["air"]>;

/** What a cue tells of the name (`CageTold.air`), on top of what the step has told. */
export function airTold(told: CageTold | null, cue: Delivered<BeastEvent>["cue"]): CageTold | null {
  const was = told?.air ?? { by: {} }, says = (air: NonNullable<CageTold["air"]>): CageTold => ({ ...(told ?? { ran: [], burst: false }), air });
  // From the things' turn on nothing puts a letter out.
  if (cue.t === "block") return cue.edge === "start" && cue.block.block === "enemyTurn" ? says({ ...was, over: true }) : told;
  if (cue.t !== "event") return told;
  const e = cue.event;
  if (e.e === "turnStarted") return says({ ...(was.off === true ? { off: true } : {}), by: {}, lit: true });
  if (e.e === "mech" && e.by === CAGE && e.ev === "offAir") return says({ ...was, off: true });
  const got = was.over === true ? null : frightIn(e);
  return got === null ? told : says({ ...was, by: { ...was.by, [got.on]: (was.by[got.on] ?? 0) + got.n } });
}

/** The name as far as the replay has told: the page's own of before the step, and the newest once the next turn has begun. */
export function airNow(m: Pick<Model, "obs" | "shown" | "told">): Air | null {
  const told = m.told?.air, air = cageOf(told?.lit === true ? m.obs : pageObs(m))?.air;
  if (air === undefined || told === undefined) return air ?? null;
  if (told.lit !== true && (told.off === true || air.off === true)) return { ...air, given: air.needs, off: true };
  const landed = air.who.reduce((n, uid) => n + (told.by[uid] ?? 0), told.lit === true ? 0 : air.given);
  const { off: _, ...rest } = air;
  // The last letter goes as that is told, and no sooner.
  return { ...rest, given: Math.min(air.needs - 1, landed) };
}

/** Its middle in the wall's px, of which the stage is 1080 high: from the wall's middle, and down. A room with another place for it than the hall's door has its own. Regression (2026-12-23): O5's name came up over no door once her fight had a room of its own. */
const HALL = [0, 189] as const, AT: Partial<Readonly<Record<RoomName, readonly [x: number, y: number]>>> = { brass_lift: [-470, 190], garage: [560, 268], last_wall: [-120, 189] };
/** And the Doorman's, over the last gate: he stands in the hall's middle once he has let somebody in, and his next move lay on his name (2026-12-28; the Grey Man's too, by his wall). */
const AT_THE_GATE = [-155, 189] as const;

const LIT = "#fff5d8", GLOW = "0 0 5px rgba(255, 222, 150, .9), 0 0 18px rgba(255, 196, 104, .5)", OUT = "#2b2f2e", RIM = "#4b504d";
const STEEL = "#7c8584", DEAD = "#343938";
/** In ms: how long after the one before it a letter goes out, and comes back; and how long each takes. */
const RUNS = { out: 70, back: 45, dies: 260, lights: 160 } as const;
const CSS = `@keyframes beast-letter-dies { 0% { color: ${LIT}; text-shadow: ${GLOW}; border-color: ${LIT}; } 25% { color: ${OUT}; text-shadow: none; border-color: ${RIM}; } 45% { color: #fff; text-shadow: ${GLOW}; border-color: #fff; } }
@keyframes beast-letter-lights { 0%, 30% { color: ${OUT}; text-shadow: none; border-color: ${RIM}; } 60% { color: #fff; text-shadow: ${GLOW}; border-color: #fff; } }
@keyframes beast-letter-goes { to { opacity: .5; } }
@keyframes beast-name-dies { 0% { filter: brightness(1); border-color: ${STEEL}; } 14% { filter: brightness(2.4); border-color: #fff; box-shadow: 0 0 60px 12px rgba(255, 214, 140, .55); } 24% { filter: brightness(.5); } 36% { filter: brightness(1.8); border-color: ${STEEL}; } 100% { filter: brightness(1); } }`;

const BLOCK = "█";
/** Its letters' size and its plate's room round them, in px at a desk; what stands between two words, and how wide a block is, in ems. */
const SIGN = { px: 40, gap: 1.5, side: 13, over: 3, rim: 3, line: 1.12 } as const, SPACE = 0.24, WIDE = 0.42;

type Hung = { readonly l: Pick<FightLayout, "stage" | "undo"> & { readonly phone?: unknown }; readonly kase: string };
/** Whether the act's video stands in the bar (video-corner.tsx). */
export const filmedIn = (m: Pick<Model, "obs">): boolean => m.obs?.video !== undefined;
/** A phone has it smaller, for it is seen from nearer. */
const sizeOn = ({ l }: Hung): number => (l.phone === undefined ? 1 : 0.68);

/**
 * The place it takes, over the door; on a phone short of UNDO, which comes to stand there, and `filmed` under the bar, whose
 * video reaches as far as its letters. Nothing said in the room lies on it (room-says.tsx).
 */
export function nameBox(name: string, at: Hung & { readonly filmed: boolean }): Rect {
  const { stage, undo } = at.l, u = sizeOn(at), room = roomNamed(look.backdrop(at.kase as CaseId)), [x, y] = (room === null ? undefined : AT[room]) ?? (at.kase.startsWith("beast_a3_gate") && room === null ? AT_THE_GATE : HALL), k = stage.h / 1080;
  const glyphs = [...name], px = SIGN.px * u, each = glyphs.reduce((n, c) => n + (c.trim() === "" ? SPACE * px : c === BLOCK ? WIDE * px : widthOf(c, px, "loud")), 0);
  const w = (each + (glyphs.length - 1) * SIGN.gap * u) * SPARE + 2 * (SIGN.side + SIGN.rim) * u, h = px * SIGN.line + 2 * (SIGN.over + SIGN.rim) * u;
  const box: Rect = { x: stage.x + stage.w / 2 + x * k - w / 2, y: Math.max(stage.y + y * k - h / 2, at.filmed && at.l.phone !== undefined ? BAR_H + 2 : 0), w, h };
  return box.y >= undo.y + undo.h || box.y + h <= undo.y || box.x >= undo.x + undo.w ? box : { ...box, x: Math.min(box.x, undo.x - 8 - w) };
}

/** One letter: `out` it is dark, `goes` the card held would put it out. A block of a struck-out name is a part of one black box, and what is lit of it is its rim. */
function letterStyle(glyph: string, now: "lit" | "goes" | "out", [first, last]: readonly [boolean, boolean], u: number): CSSProperties {
  if (glyph !== BLOCK) return now === "lit" ? { color: LIT, textShadow: GLOW } : now === "out" ? { color: OUT, WebkitTextStroke: `.6px ${RIM}` } : { color: "transparent", WebkitTextStroke: `${1.8 * u}px ${PALETTE.chalkBright}` };
  const rim = `${2 * u}px ${now === "goes" ? "dashed" : "solid"}`, none = "0 none";
  return { width: `${WIDE}em`, height: "0.78em", boxSizing: "border-box", background: "#000", borderWidth: 0, borderTop: rim, borderBottom: rim, borderLeft: first ? rim : none, borderRight: last ? rim : none, borderColor: now === "out" ? RIM : now === "goes" ? PALETTE.chalkBright : LIT, ...(now === "lit" ? { filter: "drop-shadow(0 0 3px rgba(255, 222, 150, .7))" } : {}) };
}

export type NameSignProps = Hung & {
  readonly m: Pick<Model, "obs" | "shown" | "told">;
  readonly name: string;
  /** The play of the card held, where it goes now. */
  readonly then: Pick<PlayPreview, "air"> | null;
  /** A card is in the air, and whatever is under it takes it. */
  readonly held: boolean;
};

export function NameSign(props: NameSignProps) {
  const { m, name } = props, u = sizeOn(props), box = nameBox(name, { ...props, filmed: filmedIn(m) }), moves = useMoves(), air = airNow(m), his = encounterOf(pageObs(m))?.enemies.find((e) => air?.who.includes(e.uid as unknown as number) === true)?.name ?? "";
  const glyphs = [...name], letters = glyphs.filter((c) => c.trim() !== "").length;
  const out = air === null ? 0 : lettersOut(name, air), goes = props.then?.air === undefined ? out : Math.max(out, lettersOut(name, props.then.air));
  // Which of them went or came with the last change; as he is named all of them come.
  const change = useRef({ out, from: m.told?.quiet === "named" ? letters : out });
  if (change.current.out !== out) change.current = { out, from: change.current.out };
  const { from } = change.current, off = air?.off === true;
  const tip = useTip({ title: "Off the air", line: air === null ? "" : asWho(his, nameSays(air)) });
  const runs = (i: number): string | undefined => (!moves ? undefined : i < out && i >= from ? `beast-letter-dies ${RUNS.dies}ms ${(i - from) * RUNS.out}ms linear backwards` : i >= out && i < from ? `beast-letter-lights ${RUNS.lights}ms ${i * RUNS.back}ms linear backwards` : i >= out && i < goes ? "beast-letter-goes 420ms ease-in-out infinite alternate" : undefined);
  let nth = -1;
  return (
    <div
      {...(air === null ? {} : tip)}
      data-name-sign={name}
      data-letters-out={out}
      data-letters-go={goes}
      role="img"
      aria-label={air === null ? name : `${name}: ${off ? "off the air" : `${out} of ${letters} letters out`}`}
      className="display"
      style={{
        position: "absolute", left: box.x + box.w / 2, top: box.y + box.h / 2, transform: "translate(-50%, -50%)", boxSizing: "border-box",
        display: "flex", alignItems: "center", gap: SIGN.gap * u, padding: `${SIGN.over * u}px ${SIGN.side * u}px`, whiteSpace: "pre", fontSize: SIGN.px * u, lineHeight: SIGN.line,
        background: "#0a0d0d", border: `${SIGN.rim * u}px solid ${off ? DEAD : STEEL}`, borderRadius: 3 * u, boxShadow: off ? "none" : "0 0 26px rgba(255, 214, 140, .16)",
        ...(props.held ? { pointerEvents: "none" } : {}), ...(off && moves && from < out ? { animation: `beast-name-dies 620ms ${Math.max(0, out - from - 1) * RUNS.out}ms linear` } : {}),
      }}
    >
      <style>{CSS}</style>
      {glyphs.map((c, at) => {
        if (c.trim() === "") return <span key={at} aria-hidden="true" style={{ width: `${SPACE}em` }} />;
        const i = ++nth, now = i < out ? "out" : i < goes ? "goes" : "lit";
        return <span key={at} data-letter={now} aria-hidden="true" style={{ ...letterStyle(c, now, [glyphs[at - 1] !== BLOCK, glyphs[at + 1] !== BLOCK], u), animation: runs(i) }}>{c === BLOCK ? "" : c}</span>;
      })}
    </div>
  );
}
