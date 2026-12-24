// What each piece of Lord Alabaster's collection (mechanics/line/spots-bosses.ts `a3-collection`) is worth, on the piece
// itself: a label with its kind and what it will hit her for while it hangs, the same in red once it has come loose over
// her, and that its kind counts double where it stands. And the stamp on a card that would bring one down.

import { andList } from "../../../packages/core/src/index.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { COLLECTION, DOWN, LOOSE, PIECE, UP, bringsDown } from "../mechanics/line/spots-bosses.ts";
import type { Bar, Kind, SpotTrickView } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import { FLOOR, PIECES, STANDS_TALL, TALL } from "./hung-at.ts";
import { BOSS_COMES } from "./beats.tsx";
import type { Stamp } from "./line.tsx";
import { KIND_NAME } from "./line.tsx";
import { UNSURE, WORSE_INK, wouldCome } from "./num.tsx";
import { KIND_INK } from "./skin.tsx";
import { spotOfFight } from "./spots.ts";
import type { Numbers } from "./would.ts";

const ID = "hung";
/** A label is off its piece while that moves (skin/spots/hung.ts, `HOLD.trick` ms), and on it again where it stops. */
const ARRIVES = "hung-arrives var(--way) linear calc(var(--way) * 4) backwards";
/** His name comes in over the pieces (boss-name.tsx), and what they hit for stands on them once it has gone. */
const NAMED = `hung-arrives var(--way) linear ${BOSS_COMES.there + BOSS_COMES.comes + BOSS_COMES.stands + BOSS_COMES.goes}ms backwards`;
/** What one piece hits for, as the sign says it: the row's own mark. */
const hitsFor = (trick: Pick<SpotTrickView, "sign">): number => Number((trick.sign.marks.find((m) => m.does === "harder")?.n ?? "0").replace("+", ""));

/** The stamp on a card whose symbols would bring pieces down: how much more he hits for, and what that buys. */
export function dropsStamp(trick: SpotTrickView | null, symbols: Readonly<Partial<Bar>>): Stamp | null {
  if (trick === null || spotOfFight(trick.key) !== ID) return null;
  const kinds = bringsDown(trick.on, symbols);
  if (kinds.length === 0) return null;
  const n = kinds.length * hitsFor(trick);
  return { glyph: "hit", says: `+${n}`, line: `It brings the ${andList(kinds.map((k) => PIECE[k]))} down on you as your turn ends: ${n}. From your next turn on, ${andList(kinds.map((k) => KIND_NAME[k].many))} count double.` };
}

/** The labels, one to a piece. `then`: the place with the card looked at played; `named`: his name stands over them now. */
export function Hung(props: { readonly trick: SpotTrickView; readonly then: Numbers["spot"] | undefined; readonly stage: Rect; readonly named?: boolean; readonly phone?: boolean }) {
  const { trick, stage } = props;
  if (spotOfFight(trick.key) !== ID) return null;
  const n = hitsFor(trick), then = props.then?.on;
  return (
    <>
      <style>{"@keyframes hung-arrives { from { opacity: 0; } }"}</style>
      {KINDS.map((k, i) => {
        const now = trick.on[i] ?? UP;
        return <Label key={`${k}${now}`} kind={k} n={n} now={now} comes={now === UP && then !== undefined && then !== UNSURE && then[i] === LOOSE} stage={stage} named={props.named === true} phone={props.phone === true} />;
      })}
    </>
  );
}

function Label(props: { readonly kind: Kind; readonly n: number; readonly now: number; readonly comes: boolean; readonly stage: Rect; readonly named: boolean; readonly phone: boolean }) {
  const { kind, n, now, comes, stage, phone: p } = props;
  const at = PIECES[kind], many = KIND_NAME[kind].many;
  const to = now === UP ? { x: at.hangs.x, y: at.hangs.y + TALL } : now === DOWN ? { x: at.stands, y: FLOOR - STANDS_TALL } : { x: at.over.x, y: at.over.y + TALL };
  const words = now === UP ? `Your first ${KIND_NAME[kind].one} brings it down on you as your turn ends: ${n}. From then on ${many} count double.` : now === DOWN ? `${KIND_NAME[kind].title}s count double.` : `It comes down on you as your turn ends: ${n}. From then on ${many} count double.`;
  const tip = useTip({ title: `The ${PIECE[kind]}`, line: words }, { focusable: false });
  const size = p ? 13 : 24, red = (now !== UP && now !== DOWN) || comes;
  const dress = now === DOWN ? { background: "var(--game-brass)", color: "var(--ink)", borderColor: "var(--ink)" } : red ? { background: WORSE_INK, color: "var(--ink)", borderColor: "var(--ink)" } : { background: "var(--ink)", color: "var(--paper)", borderColor: "var(--game-brass)" };
  return (
    <span {...tip} data-hung={kind} data-hung-is={now === UP ? "up" : now === DOWN ? "down" : "loose"} className="display" style={{ position: "absolute", left: Math.round(stage.x + to.x * stage.w), top: Math.round(stage.y + to.y * stage.h), transform: `translate(-50%, ${now === DOWN ? "-100%" : "0"})`, display: "inline-flex", alignItems: "center", gap: p ? 3 : 6, padding: p ? "1px 4px" : "2px 8px", borderRadius: 3, border: `${p ? 1 : 2}px solid`, fontSize: size, lineHeight: 1, whiteSpace: "nowrap", zIndex: "var(--z-live)", ...dress, animation: comes ? wouldCome().animation : now !== UP ? ARRIVES : props.named ? NAMED : undefined }}>
      <span style={{ color: red || now === DOWN ? undefined : KIND_INK[kind], display: "inline-flex" }}><Glyph name={kind} size={size} /></span>
      {now === DOWN ? `×${COLLECTION.counts}` : n}
    </span>
  );
}
