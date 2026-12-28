// UNDO where the turn is planned (the owner, 2026-12-21: "also, undo button! IMO these sorts of games are better when
// they give precise combat calculations and let you undo, since a lot of people will be playing it as a beginner"; "I
// like how Beast did undo, where when you draw a card (something that you couldn't know beforehand) you can't do that
// and then undo"). Pelagic had the shell's undo, a 40 px arrow with no word at the stage's top left, and he never found
// it: this one stands by the hand and END TURN (table.tsx `layoutOf`'s `undo`), says its word, and is a finger's size on
// a phone. It keeps the Beast's rule (engine.tsx `keptBy`): it takes back every step that showed nothing hidden, one a
// press (engine.tsx `undoSpan`), back to the turn's start;
// a step that drew or showed a card stays, and while nothing is left to take back the control says why in one short
// line on its face ("CAN'T UNDO / card drawn"), its tooltip the whole of it. Ctrl+Z, or Cmd+Z on a Mac, does the same (the shell's keys).
//
// Between two hunts it stands at the same place of the page, on the map too, while there is something to take back (the
// owner, 2026-12-24: "It should also let you undo shopping decisions and choices when you haven't moved on yet").
//
// That is Hard's. On Regular a press goes back over draws and turns as well (the owner, 2026-12-24), and the tooltip says where to.

import type { CSSProperties } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { ActionKey, DesignBox, Rect } from "../../../packages/shell/src/game.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import type { Leads, Stood } from "../../../packages/shell/src/session/stood.ts";
import { HELD, undoLine, useOwnUndo, useUndoPress } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { VERB, engine } from "./engine.tsx";
import { route } from "./route.ts";
import type { ClientKey, GlyphName, Kept, Model, PgObs } from "./shape.tsx";
import { KEY, pageObs, readKey } from "./shape.tsx";
import { footTaken } from "./stays.tsx";
import { layoutOf } from "./table.tsx";
import { NO_DRAFT, orderOf, toldNow } from "./turn.tsx";

/**
 * What UNDO says of a step it cannot take back (`Local.kept`): the short line on its face and the tooltip's sentence.
 * The turn's end is no step of this turn, so it says nothing of it.
 */
export const KEPT_WORDS: Readonly<Record<Exclude<Kept, "turn">, { readonly short: string; readonly line: string }>> = {
  draw: { short: "card drawn", line: "Your last step drew a card you could not know before, so it stays." },
  look: { short: "cards seen", line: "Your last step showed you cards from your deck, so it stays." },
  shuffle: { short: "deck shuffled", line: "Your last step shuffled your deck, so it stays." },
  intent: { short: "move shown", line: "Your last step showed a move of the hunt's you could not see before, so it stays." },
  arrive: { short: "a small one came", line: "A small one of the hunter's came in with your last step, so it stays." },
  step: { short: "it stays", line: "Your last step can't be taken back." },
};

/** A press that only shuts a menu standing open: what it does, said as itself, since nothing planned is taken back. */
const SHUTS: Partial<Readonly<Record<ClientKey["t"], string>>> = { spendOpen: "Goes back to your turn, with no card spent." };

/** What UNDO's tooltip says: what a press takes back (`key` and its name), why nothing can be, or that nothing is yet. */
function undoWords(depth: number, key: string | null, name: string | null, kept: Kept | null, /** Between two hunts, where nothing draws a card. */ road = false): string {
  const shuts = key === null ? undefined : SHUTS[readKey(key)?.t ?? "order"];
  if (depth > 0 && shuts !== undefined) return shuts;
  if (depth > 0) return `Takes back${name === null ? " your last step" : `: ${name.replace(/\.$/, "")}`}. ${road ? "All you chose here can be taken back until you go on to the next stop." : "Anything that drew or showed a card stays."}`;
  if (kept !== null && kept !== "turn") return `${KEPT_WORDS[kept].line} What you do after it can be taken back.`;
  return road ? "Nothing to take back." : "Nothing to take back yet. Each step you take this turn can be, one a press, unless it draws or shows a card.";
}

/** The two steps that lead furthest back on Regular. Their own names say every order she gave, and a stop she has not been at yet. */
const ENDS = /^endTurn\b/, GOES = /^travel:/;

/** What UNDO's tooltip says on Regular, where a press goes back over anything: where it leads. */
function farWords(leads: Leads | null, key: string | null, why: Parameters<typeof undoLine>[1]): string {
  if (leads !== null && key !== null && ENDS.test(key)) return `Back to ${turnOf(leads.to) ?? "your last turn"}, before you ended it.`;
  if (leads !== null && key !== null && GOES.test(key)) return "Back to the map, before you chose where to go.";
  return undoLine(leads, why);
}
const turnOf = (to: Stood | null): string | null => (to !== null && "turn" in to ? `turn ${to.turn}` : null);

/** The mark of what a fish was sent to do: the sign its place in the water wears (board/skin-paint.ts `sign`). */
const DID: Readonly<Record<keyof typeof VERB, GlyphName>> = { s: "strike", g: "guard", e: "eat", w: "wait" };

/** The key of the step a press takes back, by the page it was taken on: of a follower's order what that step told it, not all it does now. */
export function backKey(before: PgObs, key: ActionKey): ActionKey {
  const k = readKey(key);
  return k?.t === "order" ? KEY.order(k.follower, toldNow(orderOf(before.turn?.draft ?? NO_DRAFT, k.follower), k.order)) : key;
}

/**
 * What a press takes back, short enough to stand whole on UNDO's face: whose step it was, and for a fish the mark of what
 * it was sent to do ("Whisk", a shield). Regression (Pelagic's screen, 2026-12-22): the whole sentence was cut to "Whisk
 * guards ..." and on a phone to "Rockfish ...", which named no order. The tooltip says it whole (`undoWords`).
 */
export function undoFace(key: string, name: string, /** Where the press leads. */ to: Stood | null = null): { readonly who: string; readonly did: GlyphName | null } {
  const k = readKey(key);
  const said = name.replace(/\.$/, "");
  if (ENDS.test(key)) return { who: turnOf(to)?.replace("t", "T") ?? "Last turn", did: null };
  if (GOES.test(key)) return { who: "The map", did: null };
  const stop = STOP_FACE.find(([at]) => at.test(key));
  if (stop !== undefined) return { who: stop[1], did: null };
  const chose = CHOSE.exec(key);
  if (chose !== null) return { who: said.replace(/^(?:Buy|Take|Practise|Leave out|Leave|Put|Give up) /, "").replace(/,? for .*$/, "").replace(/ (?:at home|in the deck)$/, ""), did: (chose[1] ?? chose[2]) === undefined ? null : "practise" };
  if (k?.t === "order") return { who: said.split(` ${VERB[k.order.kind]}`)[0]!, did: DID[k.order.kind] };
  if (k?.t === "light") return { who: "Dazzle", did: "dazzled" };
  // An ink and the stones are named by themselves: the cards and colours of either are more than the button holds.
  if (/^mech:fall:ink:/.test(key)) return { who: "Ink", did: null };
  if (/^mech:fall:stones:/.test(key)) return { who: "Stones", did: null };
  if (/^mech:fall:act:/.test(key)) return { who: said.split(" acts")[0]!, did: "act" };
  if (/^mech:fall:rise:/.test(key)) return { who: said.split(" rises")[0]!, did: "rise" };
  return { who: said.replace(/^(?:Play|Spend) /, "").replace(/ (?:young|aboard|in the place|on|with)\b.*$/, ""), did: null };
}

/** What was chosen at a stop, by its key: a step that is no thing's by a word of its own, any other by the name of the card or the keepsake it was about. */
const STOP_FACE: readonly (readonly [RegExp, string])[] = [[/^mech:fall:way:/, "Your choice"], [/^skipCard$/, "Pass"], [/^(?:leaveFence|leaveRelic|leavePiece)\b/, "Leave"], [/^offDuty:rest$/, "Rest"], [/^offDuty:study$/, "Practise"], [/^finishStudy$/, "Back"]];
const CHOSE = /^(?:chooseCard|scryPlace|buyCard|buyRelic|takeCard|takeRelic|setting:fall:(?:home|down)|mech:fall:(?:take|give|out|(practice|practise))|(upgrade)):/;

/** The mark of a step taken back, here and where a thing bought or taken is put back (stops.tsx `Hung`, stays.tsx). */
export function Arrow(props: { readonly size: number }) {
  return (
    <svg width={props.size} height={props.size} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none" }}>
      <path d="M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3" style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" }} />
    </svg>
  );
}

export function UndoControl(props: { readonly rect: Rect; readonly phone: boolean; readonly kept: Kept | null; /** The card given to her arms last, where a press takes that back. */ readonly given: string | null; /** Between two hunts. */ readonly road?: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const { given } = props;
  const steps = snap.shell.undoDepth;
  const depth = given === null ? steps : steps + 1;
  const session = given === null && steps > 0 ? store.currentSession() : null;
  const before = (session?.undoTo() ?? null) as PgObs | null, step = (session?.undoKey() ?? null) as ActionKey | null;
  const key = before === null || step === null ? null : backKey(before, step);
  const name = before === null || key === null || key === step ? (session?.undoName() ?? null) : engine.name(before, key);
  const far = snap.shell.free === true;
  const leads = far && given === null ? store.undoLeads() : null;
  const face = given !== null ? { who: given, did: null } : key === null || name === null ? null : undoFace(key, name, leads?.to);
  const kept = depth === 0 && props.kept !== null && props.kept !== "turn" ? props.kept : null;
  const line = given !== null ? `Takes ${given} back out of her arms.` : far ? farWords(leads, key, store.nothingToUndo()) : undoWords(depth, key, name, kept, props.road);
  // A tap is UNDO's own, on or off: a hold opens the way back, and reads it where there is none. Regression (the undo
  // check, 2026-12-21): on a phone one press too many opened its card, and that card took the next touch, a card's drag
  // or END TURN.
  const { on, button, arrow } = useUndoPress({ line, first: given !== null, tip: { acts: true } });
  const { phone } = props;
  const nothing = depth === 0 && kept === null;
  const style: CSSProperties = {
    ...at(props.rect),
    ...HELD,
    minWidth: 0,
    minHeight: 0,
    padding: phone ? 2 : 0,
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
    background: "var(--chip)",
    // Nothing to take back: its word dimmed; a step kept says why at full strength, so it is read. The stone under it stays whole.
    color: nothing ? "color-mix(in srgb, var(--on-chip) 55%, var(--chip))" : "var(--on-chip)",
    border: `1.5px ${kept === null ? "solid" : "dashed"} ${nothing ? "color-mix(in srgb, var(--chip-frame) 55%, var(--chip))" : "var(--chip-frame)"}`,
    borderRadius: 12,
    lineHeight: 1,
    textTransform: "none",
    cursor: on ? "pointer" : "default",
    opacity: 1,
    zIndex: 13,
    pointerEvents: "auto",
  };
  const word = phone ? 13 : 16;
  // Where the button is too low for the word and a name of two lines, such a name takes the word's place beside its arrow.
  const low = phone || props.rect.h < 54;
  const long = !phone && low && face !== null && face.who.length + (face.did === null ? 0 : 2) > 13;
  // What a fish did is marked beside the word where the name has its line to itself: "Squat Lobster" and its mark were
  // wider than the button (the lead, 2026-12-23).
  const did = face?.did == null ? null : <Glyph name={face.did} size={phone ? 12 : 16} style={{ flex: "none" }} />;
  const small: CSSProperties = { fontSize: phone ? 11 : 16, maxWidth: props.rect.w - (phone ? 4 : 8), textTransform: "none", letterSpacing: 0, ...(phone ? { lineHeight: 1.05, textAlign: "center", textWrap: "balance" } : { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }) };
  return (
    <button {...button} className="display" data-kept={kept ?? undefined} aria-label={kept === null ? "Undo" : `Can't undo: ${KEPT_WORDS[kept].short}`} style={style}>
      {kept === null ? (
        <>
          {!long && (
            <span data-words="undo" style={{ fontSize: word, display: "inline-flex", alignItems: "center", gap: phone ? 3 : 6, marginRight: phone ? 10 : 0 }}>
              {/* On a phone the mark of what a fish did stands in the arrow's place: beside the name it pushed "Greenland" over the button's edge (2026-12-28). */}
              {phone && did !== null ? null : <Arrow size={phone ? 14 : 18} />}
              UNDO
              {(phone || !low) && did}
            </span>
          )}
          {/* What a press takes back, by its card's or its fish's own name (the owner's page, 2026-12-21); its tooltip says it whole. */}
          {face !== null && (
            <span data-words="undo-name" data-did={face.did ?? undefined} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: phone ? 3 : 4, maxWidth: props.rect.w - (phone ? 6 : 3) }}>
              {long && <Arrow size={16} />}
              <span style={{ fontSize: phone ? 11 : 16, lineHeight: 1.05, textAlign: "center", textWrap: "balance", textTransform: "none", letterSpacing: 0, whiteSpace: phone || long || !low ? "normal" : "nowrap" }}>{face.who}</span>
              {low && !phone && did}
            </span>
          )}
        </>
      ) : (
        <>
          <span data-words="undo" style={{ fontSize: phone ? 11 : 16, letterSpacing: phone ? 0 : undefined, whiteSpace: "nowrap" }}>
            CAN'T UNDO
          </span>
          <span data-words="undo-kept" style={small}>
            {KEPT_WORDS[kept].short}
          </span>
        </>
      )}
      {/* A name fills its line to the edge, and UNDO never does: "Spawning Run" ran under it, and on a phone "Greenland Shark" (2026-12-27). */}
      {arrow({ right: 5, ...(long && !phone ? { bottom: 5 } : { top: 5 }) })}
    </button>
  );
}

/** Where UNDO stands between two hunts: on a desk where a hunt has it, over LEAVE; on a phone in the row of LEAVE, at its right, and on the map over the sand that lies there. */
export function roadUndo(m: Model, box: DesignBox): Rect {
  if (box.form !== "phone") return layoutOf(box).undo;
  const w = 104, h = PHONE.tap, sand = pageObs(m)?.screen.view === "board" ? footTaken(m, box) : 0;
  return { x: box.size.w - PHONE.edge - w, y: box.size.h - Math.max(PHONE.gap, sand) - h, w, h };
}

/** No page between two hunts has the shell's UNDO: ours stands there, or BACK does its work. */
function Owned(): null {
  useOwnUndo();
  return null;
}

/**
 * UNDO on a page between two hunts, `left` of which its room begins: there while something can be taken back; dimmed once all of it
 * is, since held it still leads forward again; and dimmed on Regular where she came to the stop, to say why nothing can. A page of practices with BACK has none: its stones fill that side.
 */
export function RoadUndo({ m, box, left }: { readonly m: Model; readonly box: DesignBox; readonly left: number }) {
  const o = pageObs(m), store = useStore();
  if (o === null || ["fight", "ending"].includes(route(m).view)) return null;
  const { undoDepth, aheadDepth = 0, free, drawer } = m.shell;
  const stands = drawer === null && (undoDepth > 0 || aheadDepth > 0 || (free === true && store.nothingToUndo() === "came"));
  if (!stands || m.local.removal || (o.screen.view === "study" && o.screen.back === true)) return <Owned />;
  const r = roadUndo(m, box);
  return <UndoControl rect={{ ...r, x: r.x - left }} phone={box.form === "phone"} kept={null} given={null} road />;
}
