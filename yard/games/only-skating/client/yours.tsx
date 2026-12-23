// The Bailiffs on her side (mechanics/debt/fight.ts `yoursHit`): each stands behind her in every fight from the landing that
// paid his debt, and over their heads is what each god's hit for if she lands the line she holds now. The stage draws them
// (table.tsx `sceneOf`); their numbers are the page's (`Yours`, the desk's and the phone's).

import type { StageFigure } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { gods } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { bailiffOf } from "../mechanics/debt/bailiff.ts";
import { KIND_WORD } from "../mechanics/feats.ts";
import type { DebtView, Kind } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import type { FightLayout } from "./shape.tsx";
import { ART, FIG, TERM, godGlyph } from "./shape.tsx";
import { useTermTip } from "./bar.tsx";

type Mine = DebtView["yours"][number];

/** How far behind her the nearest stands, in her heights. */
const NEAREST = 0.34;
/** Half of what a Bailiff is across, wings and all, in her heights. */
const HALF = 0.32;

/** Where the i-th of `n` stands: behind her, the first nearest, the ranks closing up as more come so that the last is on the stage whole, every second one a step further up the ground. */
function placeAt(l: FightLayout, i: number, n: number): { readonly x: number; readonly y: number; readonly h: number } {
  const h = l.hero.height;
  const back = i % 2;
  const room = (l.hero.feet.x - l.stage.x) / h - NEAREST - HALF;
  const apart = Math.max(0.05, Math.min(0.3, room / Math.max(1, n - 1)));
  return { x: l.hero.feet.x - h * (NEAREST + apart * i), y: l.hero.feet.y - h * (0.04 + 0.09 * back), h: h * (0.88 - 0.12 * back) };
}

const artOf = (god: Kind): string => {
  const id = bailiffOf(game, god);
  return id === null ? "" : ART.foe(id);
};

/** Their figures on the stage, `art` lending a stand-in where the look has no final. */
export const yoursFigures = (yours: readonly Pick<Mine, "id" | "god">[], l: FightLayout, art: (id: string) => string): readonly StageFigure[] =>
  yours.map((b, i) => {
    const at = placeAt(l, i, yours.length);
    const id = bailiffOf(game, b.god);
    return { id: FIG.yours(b.id), art: id === null ? artOf(b.god) : art(id), faces: "right", feet: { x: at.x - l.stage.x, y: at.y - l.stage.y }, height: at.h, weight: "medium", kind: "bystander", dark: false };
  });

/** What each god's hit for if she lands now, over their heads: one number a god, however many of his are hers. */
export function Yours(props: { readonly yours: readonly Mine[]; readonly layout: FightLayout; readonly small?: boolean }) {
  const { yours, layout: l, small = false } = props;
  const mine = KINDS.map((god) => yours.filter((b) => b.god === god)).filter((of) => of.length > 0);
  if (mine.length === 0) return null;
  const h = l.hero.height;
  const left = l.stage.x + 6;
  return (
    <span style={{ position: "absolute", left, width: l.hero.feet.x - h * 0.2 - left, bottom: `calc(100% - ${l.hero.feet.y - h * 0.86}px)`, display: "flex", flexWrap: "wrap-reverse", justifyContent: "flex-end", gap: small ? 2 : 4, zIndex: "var(--z-live)", pointerEvents: "none" }}>
      {mine.map((of) => (
        <HitsFor key={of[0]!.god} of={of} small={small} />
      ))}
    </span>
  );
}

function HitsFor(props: { readonly of: readonly Mine[]; readonly small: boolean }) {
  const { of, small } = props;
  const { god, per, hits } = of[0]!;
  const one = of.length === 1;
  const whose = `${gods[god].name}'s ${one ? "Bailiff" : `${of.length === 2 ? "two" : "three"} Bailiffs`}`;
  const name = `${whose.charAt(0).toUpperCase()}${whose.slice(1)}`;
  const says = `${name} ${one ? "is" : "are"} on your side. Land now and ${one ? "he hits" : "each hits"} for ${hits}: ${per} for each ${KIND_WORD[god][0]} you've landed this fight.`;
  const tip = useTermTip(TERM.bailiff, { title: name, line: says });
  const all = of.reduce((n, b) => n + b.hits, 0);
  return (
    <span {...tip} data-yours={god} data-held={of.length} data-hits={all} role="img" aria-label={says} style={{ display: "inline-flex", alignItems: "center", gap: 2, whiteSpace: "nowrap", fontSize: small ? "var(--fs-xs)" : "var(--fs-sm)", lineHeight: 1, padding: small ? "1px 3px" : "3px 5px", borderRadius: 6, background: "var(--game-gods-ground, var(--ink))", color: "var(--game-bone, var(--paper))", border: "1px solid var(--game-gods, var(--focus))", cursor: "help", pointerEvents: "auto" }}>
      <Glyph name={godGlyph(god)} size={small ? 11 : 15} />
      {!small && <Glyph name="hit" size={12} />}
      <span>{all}</span>
    </span>
  );
}
