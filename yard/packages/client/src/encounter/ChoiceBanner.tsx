// The hand choices (SPEC §6.6): a heavy spot frame on the stage's foot just above the hand, with the choice's symbol, how
// many cards it still takes, and DONE beside them for an Exhaust when finishing early is legal; what it asks and what comes
// of it are under the pointer. It stood over the spend slots, which a choice cannot use; since staged spends stay staged
// through a choice (the owner, 2026-12-06, BRIEF 5.12: "it shouldn't move cards that I've placed in the (I guess) symbol box
// back into the main deck"), the slots show what is staged, and a press on one still returns it to the hand. Each hand
// card's foot is a labelled button (ON TOP, EXHAUST) in place of its spend band: the owner's first game, 2026-12-06, read a
// choice with no words on its controls as the turn ending.

//
// Two choices are answered on the table: a card that may go on the case at once (The Old One-Two), which lies lit in the
// hand and has KEEP IT here, and the symbols that come off the case for a blow (The Murder Weapon). For those this is the
// fist: each symbol taken flies into it off its step, HIT is lit from the start, and the blow stands over his head as it
// grows (`OverHim`).

import type { Tears } from "@yard/core";
import { useId, useLayoutEffect, useRef } from "react";
import { keyOf } from "../shared/app/legal.ts";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { Fact } from "../run/parts.tsx";
import { stepAt, tearsOf } from "./asked.ts";
import { domLocate } from "./fx/fx.ts";
import type { EncounterModel } from "./model.ts";
import { atFoot } from "./place.ts";
import { slideIn } from "./slide.ts";

/** A hand choice's title and line, from the pending choice. */
export function handChoiceWords(choice: "topdeck" | "exhaustFromHand", remaining: number): { readonly title: string; readonly line: string } {
  if (choice === "topdeck") return remaining === 1 ? { title: "Put a card on top of your draw pile", line: "You draw it next." } : { title: `Put ${remaining} cards on top of your draw pile`, line: "You draw them next: the last one you put there comes first." };
  return { title: `Exhaust up to ${remaining} card${remaining === 1 ? "" : "s"}`, line: `${remaining === 1 ? "It is" : "They are"} gone until the case ends.` };
}

const SPEND_NOW: TipWords = { title: "Spend it now", line: "Put the lit card on a step that takes it. It does not count against your spend limit. Or keep it." };
const TEAR_OFF: TipWords = { title: "Tear the case up", line: "Press a lit step to empty one of its circles. Each one adds to the blow. Hit when you have enough." };

/** The banner's least width, for its title on one or two lines and DONE, and its least height. */
const MIN_W = 360;
const MIN_H = 56;

export function ChoiceBanner(props: { readonly m: EncounterModel }) {
  const { enc, layout, obs } = props.m;
  const p = enc.pending;
  if (p === null || p.choice === "scryPlace" || !props.m.live) return null;
  const done = keyOf(obs, "doneChoosing");
  const tears = tearsOf(props.m);
  const words = tears !== null ? TEAR_OFF : p.cards !== undefined ? SPEND_NOW : handChoiceWords(p.choice, p.remaining);
  const press = layout.phone === true ? 44 : 36;
  // One strip at the stage's foot, standing on the plates' row in the clear stretch between Augie and the enemies, so it
  // covers no plate's HP, harm chip or statuses and none of the hand's cards: the title and the line, and DONE beside
  // them when finishing early is legal. Regression (the tidy look, 2026-12-06): laid over the plates' row above the
  // hand, at 1440 it covered Augie's incoming harm (♥ −6) and the first enemy's HP. Where that stretch is too narrow for
  // the words it stands over the stage above the hand's middle, still clear of the plates.
  const mid = layout.midStage;
  const room = mid.w - 16;
  const inGap = room >= MIN_W;
  const w = Math.round(Math.min(640, inGap ? room : layout.hand.w));
  const foot = Math.min(layout.playerPlate.y, ...layout.enemyPlates.map((r) => r.y)) - 6;
  const centre = inGap ? mid.x + mid.w / 2 : layout.hand.x + layout.hand.w / 2;
  // Standing on `foot` at its words' width, centred, growing up as they need, never past the stage's top.
  const box = { x: Math.round(centre - w / 2), y: mid.y, w, h: foot - mid.y };
  return (
    <div
      data-region="choice-banner"
      data-choice-prompt={p.choice}
      role="dialog"
      aria-label={`${words.title}. ${words.line}`}
      className="paper"
      style={atFoot(box, layout.backdrop.h, { width: "max-content", maxWidth: w, left: Math.round(centre), transform: "translateX(-50%)", minHeight: MIN_H, zIndex: "var(--z-dialog)", border: "var(--stroke-heavy) solid var(--spot)", boxShadow: "var(--shadow-hard)", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, padding: "2px 10px", textAlign: "center", boxSizing: "border-box" })}
    >
      {tears !== null ? <InFist m={props.m} tears={tears} /> : <Fact sym={p.cards !== undefined ? "spend" : p.choice === "topdeck" ? "deck" : "exhaust"} n={p.cards !== undefined ? null : p.remaining} size={30} data={{ "choice-title": "true" }} tip={words} />}
      {done !== null && (
        // A tap's height on a phone (DESIGN 1.1 sizes; verify r1: 36), inside the banner's 56.
        <ActionButton actionKey={done} moveOn="choice-done" suggested={tears !== null} style={{ minHeight: press, height: press, padding: "0 16px", flex: "none" }}>
          {tears !== null ? "HIT" : p.cards !== undefined ? "KEEP IT" : "DONE"}
        </ActionButton>
      )}
    </div>
  );
}

/** The blow as it stands, seen as a sum: what the fist does alone, and what each symbol taken off the case adds, as the disc it was on its step. */
function InFist(props: { readonly m: EncounterModel; readonly tears: Tears }) {
  const { m, tears } = props;
  const tip = useTip(TEAR_OFF);
  const [alone, ...adds] = tears.sum;
  const held = tears.held.flatMap((x) => Array.from({ length: x.n }, (_, i) => ({ step: x.step, i })));
  return (
    <span {...tip} data-choice-title="true" data-in-fist={held.length} className="enc-in-fist" role="img" aria-label={`${[alone, ...adds].join(" plus ")}. ${TEAR_OFF.line}`}>
      <Sym name="fist" size={34} />
      <span className="display">{alone}</span>
      {held.map(({ step, i }, k) => (
        <Torn key={`${step}:${i}`} ring={`[data-step-key="${step}"] [data-ring-index="${stepAt(m.enc, step)?.placed ?? 0}"]`} adds={adds[k] ?? 0} />
      ))}
    </span>
  );
}

/** One of them, off its ring on the step (`ring`, a selector) and into the fist. */
function Torn(props: { readonly ring: string; readonly adds: number }) {
  const el = useRef<HTMLSpanElement>(null);
  const id = useId();
  useLayoutEffect(() => {
    const to = domLocate(`[data-torn="${id}"]`);
    if (to !== null) slideIn(el.current, domLocate(props.ring), to);
  }, []);
  return (
    <span ref={el} data-torn={id} className="enc-torn display">
      +{props.adds}
    </span>
  );
}

/** By the head of the man the case is being torn up for, on the side the blow comes from and under what he shows: what it does to him as it stands, bigger the harder it is. */
export function OverHim(props: { readonly m: EncounterModel }) {
  const { m } = props;
  const tears = tearsOf(m);
  const target = tears?.target ?? null;
  const i = target === null ? -1 : m.pv.enemies.findIndex((e) => e.uid === target);
  const n = i < 0 ? 0 : tears!.sum.reduce((a, b) => a + b, 0);
  const was = useRef(n);
  const more = was.current > 0 && n > was.current ? n - was.current : 0;
  useLayoutEffect(() => {
    was.current = n;
  });
  const feet = m.layout.enemyFeet[i];
  if (feet === undefined || n === 0) return null;
  const size = Math.min(1.9, 1 + n / 60) * (m.layout.phone === true ? 34 : 58 * m.layout.u);
  const tall = m.layout.enemyDrawn[i] ?? m.layout.figureH;
  return (
    <span data-over-him={n} aria-label={`The blow does ${n}.`} role="img" className="display enc-over-him" style={{ left: feet.x - tall * 0.3, top: feet.y - tall * 0.88, fontSize: size }}>
      <span key={n} className="enc-over-him-n">{n}</span>
      {more > 0 && <span key={`+${n}`} className="enc-over-him-more" aria-hidden="true">+{more}</span>}
    </span>
  );
}
