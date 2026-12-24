// The hunter's own rule under the beads of its turns, as one sign (signs.ts). The first time in a player's life that a hunter
// is met its rule stands there in words through turn 1, and then draws together into its sign (the owner, 2026-12-23: "an
// icon with numbers is all you need", and it "is expected for new players" that they have to learn what one means).

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { THING } from "../shape.tsx";
import type { Hush } from "../../mechanics/fall/own.ts";
import type { Hunter } from "./board.ts";
import { Barred, Struck, fainter, useCrossing, whyNot } from "./crossed.tsx";
import type { Part, Sign } from "./signs.ts";

/** A row that stands under a hunter's life. */
export const ROW: CSSProperties = { display: "inline-flex", alignItems: "center", gap: 2, height: "1.6em", padding: "0 .45em", boxSizing: "border-box", borderRadius: 99, fontWeight: 800, lineHeight: 1, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" };

const COLOUR = { hers: "var(--game-hers)", hunt: "var(--game-hunt)" } as const;

function PartView(props: { readonly part: Part; readonly size: number; readonly lit: boolean }) {
  const { part: p, size, lit } = props;
  const mark = Math.round(size * 1.15);
  return (
    <span data-part={typeof p.mark === "string" ? p.mark : p.mark.art} data-of={p.of} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
      <span style={{ position: "relative", display: "inline-flex", color: lit ? "var(--ink)" : COLOUR[p.of] }}>
        {typeof p.mark === "string" ? <Glyph name={p.mark} size={mark} /> : <Art artKey={p.mark.art} w={Math.round(size * p.mark.wide)} h={Math.round(size * 1.5)} fit="contain" />}
        {p.not === true && <span data-not="" style={{ position: "absolute", left: "-12%", right: "-12%", top: "50%", height: 2.6, marginTop: -1.3, borderRadius: 2, background: lit ? "var(--ink)" : "var(--paper)", boxShadow: `0 0 0 1.2px ${lit ? COLOUR[p.of] : "var(--ink)"}`, transform: "rotate(-38deg)" }} />}
      </span>
      {p.n !== undefined && <span data-n="" data-value-of={p.field}>{p.n}</span>}
      {p.then !== undefined && <><span aria-hidden="true" style={{ fontWeight: 600, opacity: 0.8 }}>→</span><span data-then="">{p.then}</span></>}
      {p.most !== undefined && <span style={{ opacity: 0.75 }}>/{p.most}</span>}
    </span>
  );
}

/** A sign alone: what brings it, and what comes of it, that side lit where this turn does it. */
export function SignRow(props: { readonly sign: Sign; readonly size: number; readonly faint?: boolean; readonly ring?: CSSProperties }) {
  const { sign, size, faint = false } = props;
  const [first] = sign.right;
  const side = (parts: readonly Part[], lit: boolean, style: CSSProperties) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: ".28em", height: "100%", padding: "0 .5em", ...style }}>
      {parts.map((p, i) => <span key={i} style={fainter(faint)}><PartView part={p} size={size} lit={lit} /></span>)}
    </span>
  );
  return (
    <span data-sign="" data-lit={sign.lit ? "" : undefined} className="display" style={{ ...ROW, gap: 0, padding: 0, overflow: "hidden", fontSize: size, background: "var(--ink)", color: "var(--paper)", border: "1.6px solid var(--game-hunt)", ...props.ring }}>
      {sign.left.length > 0 && side(sign.left, false, {})}
      {side(sign.right, sign.lit, { transition: "background calc(.25s * var(--pace, 1))", ...(sign.left.length > 0 ? { borderLeft: "1.6px solid var(--game-hunt)" } : {}), ...(sign.lit ? { background: COLOUR[first?.of ?? "hunt"], color: "var(--ink)" } : {}) })}
    </span>
  );
}

/** `words`: this is the first turn that a player ever has with this hunter, and its rule stands in words under its sign: so they say what that means, and how fast it counts is seen from turn 1. `held`: the card in her hand crosses it out, or finds nothing to. */
export function RuleSign(props: { readonly h: Hunter; readonly sign: Sign | null; readonly held: Hush | null; readonly words: boolean; readonly size: number; readonly letter: number; readonly width: number }) {
  const { h, sign, words } = props;
  const { says, hushed } = h.own!;
  const { attrs, ring } = useCrossing({ held: props.held, hushed });
  const tip = useTip({ title: "Its own rule", line: `${whyNot(props.held)}${says}${sign?.now == null ? "" : ` ${sign.now}`}` }, { page: THING.foe(h.foe.enemy as string) });
  // Its words are gone once they have drawn together.
  const [said, over] = useState(!words);
  // One hunt may follow another in the same water.
  if (words && said) over(false);
  useEffect(() => {
    if (words || said) return;
    const t = setTimeout(() => over(true), 900);
    return () => clearTimeout(t);
  }, [words, said]);
  if (sign === null && said) return null;
  // They are drawn up into the sign over them.
  const goes: CSSProperties = { transformOrigin: "50% 0", transition: "opacity calc(.3s * var(--pace, 1)) ease-in-out, transform calc(.46s * var(--pace, 1)) cubic-bezier(.4, 0, .2, 1)", ...(words ? {} : { opacity: 0, transform: "translateY(-50%) scale(.5, .3)", position: "absolute", top: "100%", pointerEvents: "none" }) };
  return (
    <span {...tip} {...attrs} data-region="own-rule" data-words={words ? "" : undefined} style={{ position: "relative", display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 4, pointerEvents: "auto" }}>
      {/* On a phone a finger finds the row a little beside it too; over it are the beads. */}
      {props.size < 14 && <span aria-hidden="true" style={{ position: "absolute", inset: "-2px -10px -14px" }} />}
      {sign !== null && <Barred on={hushed > 0}>{sign.by !== undefined && <SignRow sign={sign.by} size={props.size} />}<SignRow sign={sign} size={props.size} faint={hushed > 0} ring={ring} /></Barred>}
      {!said && <span aria-hidden={words ? undefined : true} className="display" style={{ width: props.width, padding: ".3em .7em", boxSizing: "border-box", borderRadius: 10, fontSize: props.letter, fontWeight: 650, lineHeight: 1.2, textWrap: "balance", textAlign: "center", background: "var(--ink)", color: "var(--paper)", border: "1.6px solid var(--game-hunt)", ...ring, ...goes }}><Struck on={hushed > 0}>{says}</Struck></span>}
    </span>
  );
}
