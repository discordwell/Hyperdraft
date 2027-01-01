// What moves in the good ending's pictures: two pages of a comic, each four panels. The owner, 2026-12-31 (BRIEF 5.266), kept as he
// said it: "And I NEVER fall (four words, four panels, showing her ship swooping through some absolutely ridiculous incoming
// fire, just barely getting through but completely untouched". And of the palace (BRIEF 5.267): "This whole scene is in full skate
// graphic comic style: Scruff doing the brofist (animate it so they both do the little wiggle after the fist bump), Scruff
// leaving her board by the emperor's feet, Scruff on the Emperor's board w/ two custodes after her, a closeup of the board."
//
// Each panel is a picture of its own (`strip/<page>-<n>`). It comes down over the whole page, so that it is seen large, and the last
// then draws back into its corner: the four stand side by side, cut aslant. Nothing waits for a press. A hand that wiggles is
// painted twice more over its panel (`wiggle/<page>-<n>/open` and `/again`, clear but for the hands), and the second comes and
// goes over the first.

import type { CSSProperties, ReactNode } from "react";
import type { MotionLevel, SoundAsk } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { art } from "./art.tsx";
import { CURVE } from "./pace.ts";
import { COSTS } from "./skin/palette.ts";
import { scenePictureKey } from "./slice.tsx";

type Size = { readonly w: number; readonly h: number };
type Corner = readonly [number, number];
/**
 * A panel: its corners on the finished page, in shares of it; when it comes, in ms, and what is heard with it (`after` from then
 * on); which of its picture it shows where it cannot show all. `word`: how high the word on it is and how far from its left edge
 * and its foot, in shares of the panel: no word lies on a face. `wiggles`: how long after it came its hands open.
 */
type Panel = {
  readonly is: readonly [Corner, Corner, Corner, Corner]; readonly from: number; readonly at: string; readonly heard: readonly SoundAsk[];
  readonly word?: { readonly high: number; readonly left: number; readonly foot: number }; readonly wiggles?: number;
};
/** A page of four. `alone`: how long the last has it to itself before it draws back. `caption`: what is said on the page stands in a box on its first panel, and not a word on each. */
type Strip = { readonly name: string; readonly panels: readonly Panel[]; readonly alone: number; readonly caption?: true };

/** NEVER stands longest, and comes down the hardest. */
const NEVER: Strip = {
  name: "never", alone: 1200,
  panels: [
    { is: [[0, 0], [0.46, 0], [0.425, 0.455], [0, 0.49]], word: { high: 0.24, left: 0.05, foot: 0.13 }, from: 150, at: "50% 40%", heard: [{ sound: "foe.cannon", gain: -7 }, { sound: "land.hit.1" }] },
    { is: [[0.467, 0], [1, 0], [1, 0.41], [0.432, 0.4545]], word: { high: 0.24, left: 0.035, foot: 0.08 }, from: 850, at: "50% 50%", heard: [{ sound: "land.hit.2" }] },
    { is: [[0, 0.505], [0.6, 0.458], [0.64, 1], [0, 1]], word: { high: 0.29, left: 0.02, foot: 0.06 }, from: 1550, at: "50% 25%", heard: [{ sound: "land.hit.4", dip: 8 }] },
    { is: [[0.607, 0.4575], [1, 0.4265], [1, 1], [0.647, 1]], word: { high: 0.22, left: 0.63, foot: 0.67 }, from: 2950, at: "50% 20%", heard: [{ sound: "land.hit.3" }] },
  ],
};
/** The fists have met as the first comes down; then both hands open and wiggle, and go on. */
const PALACE: Strip = {
  name: "palace", alone: 1300, caption: true,
  panels: [
    { is: [[0, 0], [0.6, 0], [0.565, 0.493], [0, 0.53]], from: 150, at: "50% 30%", wiggles: 900, heard: [{ sound: "land.hit.2" }] },
    { is: [[0.607, 0], [1, 0], [1, 0.465], [0.572, 0.4925]], from: 3500, at: "50% 50%", heard: [{ sound: "board.down", gain: 4 }] },
    { is: [[0, 0.545], [0.55, 0.51], [0.585, 1], [0, 1]], from: 5200, at: "50% 52%", heard: [{ sound: "land.hit.1" }, { sound: "board.push" }] },
    { is: [[0.557, 0.5095], [1, 0.48], [1, 1], [0.592, 1]], from: 6700, at: "50% 55%", heard: [{ sound: "land.hit.3" }] },
  ],
};
const STRIPS: Readonly<Record<string, Strip>> = { [scenePictureKey("a4-free", 5)]: NEVER, [scenePictureKey("a4-free", 6)]: PALACE };
const stripOf = (picture: string | null): Strip | null => STRIPS[picture ?? ""] ?? null;
const panelKey = (s: Strip, i: number): string => `strip/${s.name}-${i + 1}`;
const handKey = (s: Strip, i: number, which: "open" | "again"): string => `wiggle/${s.name}-${i + 1}/${which}`;

/** Whether this picture is such a page, whose words are in it: no slip says them a second time. */
export const isStrip = (picture: string | null): boolean => stripOf(picture) !== null;
/** Two guards at the door, and then what they see. */
const ROOM = scenePictureKey("a4-free", 7);
/** And then the two boards, each with a new name on it: hers, and last of all his. */
const HERS = scenePictureKey("a4-free", 8), HIS = scenePictureKey("a4-free", 9);
/** Whether it lies over the whole window: the comic's two pages, the throne room and the two boards. */
export const isWhole = (picture: string | null): boolean => isStrip(picture) || picture === ROOM || picture === HERS || picture === HIS;
/** What such a page lays over its picture, by art key: it is there before the page comes (over.tsx `overNeeds`), for a panel that comes empty is no joke. */
export const movesOver = (picture: string): readonly string[] => {
  const s = stripOf(picture);
  return s === null ? [] : s.panels.flatMap((p, i) => [panelKey(s, i), ...(p.wiggles === undefined ? [] : [handKey(s, i, "open"), handKey(s, i, "again")])]).filter((key) => art.picture(key) !== null);
};
/** Velvet's first landing, as heavy as one gets, and then the two of them rolling: "I'd forgotten how loud wheels are." And each board as it is laid down with its new name. */
const WHEELS: Readonly<Record<string, readonly SoundAsk[]>> = {
  [HERS]: [{ sound: "board.down", after: 120, real: true, gain: 4 }, { sound: "board.roll", after: 420, real: true }],
  [HIS]: [{ sound: "board.down", after: 120, real: true, gain: 2, rate: 0.86 }],
  [scenePictureKey("a4-down", 1)]: [{ sound: "land.hit.4", after: 150, real: true, dip: 8 }, { sound: "board.down", after: 150, real: true, gain: 4 }],
  [scenePictureKey("a4-down", 2)]: [{ sound: "board.push", after: 200, real: true }, { sound: "board.roll", after: 420, real: true }, { sound: "board.push", after: 1100, real: true, rate: 0.93 }],
};
/** What is heard as it moves, beside the page's own turning. */
export const endingSounds = (picture: string | null): readonly SoundAsk[] => WHEELS[picture ?? ""] ?? (picture === ROOM ? [{ sound: "land.hit.4", after: OPENS, real: true, dip: 8 }] :
  (stripOf(picture)?.panels ?? []).flatMap((p) => p.heard.map((ask): SoundAsk => ({ ...ask, after: p.from + (ask.after ?? 0), real: true }))));

/** The room is a strip as high as the two guards until then, ms, and all there so long after. */
const OPENS = 1300, OPEN = 420;
const BACK = 380, DOWN = 150;
const pc = (share: number): string => `${(share * 100).toFixed(2)}%`;
/** Where a panel stands on the finished page: the box round it, and its corners in shares of that box. */
function placeOf(p: Panel): string {
  const xs = p.is.map((c) => c[0]), ys = p.is.map((c) => c[1]), x = Math.min(...xs), y = Math.min(...ys), wide = Math.max(...xs) - x, tall = Math.max(...ys) - y;
  return `left:${pc(x)};top:${pc(y)};width:${pc(wide)};height:${pc(tall)};clip-path:polygon(${p.is.map(([u, v]) => `${pc((u - x) / wide)} ${pc((v - y) / tall)}`).join(",")})`;
}
const ALL = "left:0%;top:0%;width:100%;height:100%;clip-path:polygon(0% 0%,100% 0%,100% 100%,0% 100%)";
/** From the first panel's coming to the finished page, in ms, and each panel's way through it. */
const lasts = (s: Strip): number => s.panels.at(-1)!.from + s.alone + BACK;
const wayOf = (s: Strip): string =>
  s.panels.map((p, i) => {
    const T = lasts(s), at = (ms: number): string => pc(ms / T), next = s.panels[i + 1], place = placeOf(p), leaves = next === undefined ? T - BACK : next.from + DOWN, small = `transform:scale(1.16);${ALL};animation-timing-function:${CURVE.fall}`;
    // One that another has come down over is in its place at once; the last is seen to go there.
    return `@keyframes strip-${s.name}-${i}{0%{opacity:0;${small}}${at(p.from)}{opacity:0;${small}}${at(p.from + 1)}{opacity:1;${small}}${at(p.from + DOWN)}{opacity:1;transform:none;${ALL}}${at(leaves)}{transform:none;${ALL};animation-timing-function:${next === undefined ? CURVE.ride : "step-start"}}100%{transform:none;${place}}}[data-strip="${s.name}"]>[data-panel="${i}"]{${place}}`;
  }).join("");
const WIGGLE = "@keyframes hands-open{from{opacity:0}}@keyframes hands-wiggle{0%,10%,20%,30%,40%,50%{opacity:0}5%,15%,25%,35%,45%{opacity:1}}";
const STYLE = Object.values(STRIPS).map(wayOf).join("") + WIGGLE;
const ROOM_STYLE = `@keyframes room-opens{0%,${pc(OPENS / (OPENS + OPEN))}{clip-path:inset(61% 0 0 0);animation-timing-function:${CURVE.ride}}100%{clip-path:inset(0)}}`;

/** The two hands of a panel, over it: open once the fists have met, then the fingers to and fro, and again after a breath. */
function Hands(props: { readonly s: Strip; readonly i: number; readonly size: Size; readonly moves: boolean }): ReactNode {
  const { s, i, size, moves } = props, p = s.panels[i]!, from = `${p.from + p.wiggles!}ms`;
  return (["open", "again"] as const).map((which) => art.picture(handKey(s, i, which)) !== null && (
    <span key={which} aria-hidden="true" style={{ position: "absolute", inset: 0, ...(moves ? { animation: which === "open" ? `hands-open 1ms linear ${from} both` : `hands-wiggle 2600ms step-end ${from} infinite both` } : which === "open" ? {} : { opacity: 0 }) }}>
      <Art artKey={handKey(s, i, which)} w={size.w} h={size.h} fit="cover" style={{ objectPosition: p.at }} />
    </span>
  ));
}

const LETTERS: CSSProperties = { position: "absolute", whiteSpace: "nowrap", color: COSTS.bone, paintOrder: "stroke fill" };

/** What lies over the picture of the good ending that stands on the page now; nothing over any other. `said`: what the story says on it. */
export function EndingMoves(props: { readonly picture: string | null; readonly said: readonly string[]; readonly size: Size; readonly level: MotionLevel; readonly still: boolean }): ReactNode {
  const { size } = props, moves = props.level !== "off" && !props.still, s = stripOf(props.picture);
  if (props.picture === ROOM && moves) {
    return (
      <span data-region="room" style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden", background: COSTS.ink }}>
        <style>{ROOM_STYLE}</style>
        <span style={{ position: "absolute", inset: 0, animation: `room-opens ${OPENS + OPEN}ms linear both` }}><Art artKey={ROOM} w={size.w} h={size.h} fit="cover" /></span>
      </span>
    );
  }
  if (s === null) return null;
  const words = s.caption === true ? [] : props.said.join(" ").split(" ");
  return (
    <span data-region="strip" data-strip={s.name} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden", background: COSTS.ink }}>
      <style>{STYLE}</style>
      {s.panels.map((p, i) => (
        <span key={i} data-panel={i} style={{ position: "absolute", overflow: "hidden", containerType: "size", background: COSTS.ink, ...(moves ? { animation: `strip-${s.name}-${i} ${lasts(s)}ms linear both` } : {}) }}>
          <Art artKey={panelKey(s, i)} w={size.w} h={size.h} fit="cover" style={{ objectPosition: p.at }} />
          {p.wiggles !== undefined && <Hands s={s} i={i} size={size} moves={moves} />}
          {p.word !== undefined && words[i] !== undefined && (
            <span className="display" data-words="story" style={{ ...LETTERS, left: pc(p.word.left), bottom: pc(p.word.foot), rotate: "-3deg", transformOrigin: "0 100%", fontSize: `${p.word.high * 100}cqh`, lineHeight: 0.82, WebkitTextStroke: `${(p.word.high * 9).toFixed(2)}cqh ${COSTS.outline}` }}>{words[i]}</span>
          )}
          {s.caption === true && i === 0 && props.said.length > 0 && (
            <span className="display" data-words="story" style={{ ...LETTERS, left: "2.2%", top: "3.4%", padding: "1.2cqh 2cqh 1cqh", background: "#ffc61a", color: COSTS.outline, border: `0.8cqh solid ${COSTS.outline}`, fontSize: "5.6cqh", lineHeight: 1.08, whiteSpace: "pre" }}>{props.said.join(" ").replace(", ", ",\n")}</span>
          )}
        </span>
      ))}
    </span>
  );
}
