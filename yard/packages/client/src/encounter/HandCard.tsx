// A card in the hand (SPEC §6.1, §6.3). Press it to select it, and PLAY
// (or AIM, with several targets) and SPEND stand on the half the press did not
// land on; press its spend band to stage it in one press; or drag it up to
// the stage to play it, or right to the clip or the case to spend it. A
// staged card leaves an empty dashed place. During a hand choice each card shows the choice's glyph instead. A drawn
// card slides in from the pile as its draw cue plays.
//
// owner 2026-12-02, BRIEF §5: a card is played for its effect or spent for its
// symbols; a few premium cards do both.

import { useLayoutEffect, useRef } from "react";
import type { CardUid, HandCardView } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { useInputKind } from "../shared/app/input.ts";
import { keyOf } from "../shared/app/legal.ts";
import { RAISED_K } from "../shared/layout/encounter.ts";
import type { Rect } from "../shared/layout/screens.ts";
import { ActionButton, UiButton } from "../shared/ui/Button.tsx";
import type { CardMarks } from "../shared/ui/card/Card.tsx";
import { Card, overBand, wordsStand } from "../shared/ui/card/Card.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import { aimedFace, cardNow, cardWords } from "../shared/ui/card/words.ts";
import { useTip } from "../shared/ui/Tip.tsx";
import { Words } from "../shared/ui/Words.tsx";
import { dragOf, pressCard, startPress } from "./drag.ts";
import { around, center, ease, fxOf, lerpRect } from "./fx/fx.ts";
import { guideMarks } from "./guide.ts";
import type { HandTag } from "./Holds.tsx";
import { HandTagWords } from "./Holds.tsx";
import type { EncounterModel, HandSlot } from "./model.ts";
import { currentModel } from "./model.ts";
import { at } from "./place.ts";
import { slideIn } from "./slide.ts";
import { aimOf, playControl } from "./targeting.ts";
import { plainWhy } from "./why.ts";

/** The key that selects the card in slot `index` (SPEC §6.12): 1 to 9, then 0; an eleventh card has none, and Left and Right reach it. */
export function slotKey(index: number): string {
  return index === 9 ? "0" : index > 9 ? "" : String(index + 1);
}

/** The slot's key on its card. */
export function SlotNo(props: { readonly index: number }) {
  const key = slotKey(props.index);
  return key === "" ? null : (
    <span className="enc-slot-no keycap" aria-hidden="true">
      {key}
    </span>
  );
}

/** Why a card cannot be played, in a sentence: the core's reason (request K5's field, `why`), with no rule's number. */
export function cannotPlay(face: HandCardView | null): string {
  const why = face === null || face.why === null ? null : plainWhy(face.why);
  if (why === null) return "You cannot play this now.";
  return `You cannot play this now: ${why}.`;
}

/** A card as it comes off the pile, against its size in the hand, and the share of its way it takes to turn over. */
const PILED = 0.42;
const TURNS = 0.7;

/** How far down a card `w` wide its name ends: what stands on the card's top stands under this. */
const underName = (w: number): number => (w < 136 ? 32 : 38);

/**
 * Where a selected card's controls stand: on its top, under its name, when the press that selected it landed on its lower
 * half (the spend band, the text), over its symbols otherwise and for a key, so no control appears under the pointer.
 */
export function controlsAt(pressY: number | null, cardH: number): "top" | "foot" {
  return pressY !== null && pressY > cardH / 2 ? "top" : "foot";
}

/** How far a selected card's controls reach past its two sides: they stand half on it, so its words and symbols stay to be read. */
const PAST = 66;

/**
 * Across which stretch they stand. At an end of the row one side has no room for that: there they stay within the card's own
 * width. Regression (a reviewer's film, 2026-12-23): held inside the row, the first card's SPEND lay whole on the picture of
 * the card beside it, and read as that one's.
 */
export function controlsAcross(card: Rect, row: { readonly x: number; readonly w: number }): { readonly x: number; readonly w: number } {
  const x = card.x - PAST;
  const w = card.w + 2 * PAST;
  return x >= row.x && x + w <= row.x + row.w ? { x, w } : { x: card.x, w: card.w };
}

/** A staged card's place in the hand: an empty dashed outline; pressing it returns the card, its tooltip says so. */
function StagedPlace(props: { readonly uid: CardUid; readonly name: string; readonly rect: Rect; readonly aside: number; readonly index: number }) {
  const store = useStore();
  const tip = useTip({ page: "t:spend", title: props.name, line: "It is in a spend slot. Press it to take it back into your hand." });
  return (
    <button type="button" {...tip} className="enc-ghost" data-ghost-uid={props.uid} onClick={() => store.unstage(props.uid)} aria-label={`${props.name} is in a spend slot. Return it to the hand.`} style={at(props.rect, { zIndex: 1, background: "none", minHeight: 0, borderRadius: "var(--radius-card)", translate: `${props.aside}px` })}>
      <SlotNo index={props.index} />
    </button>
  );
}

/**
 * A hand choice's button on a card (SPEC §6.6): the glyph of what the choice does to it (the draw pile for "put on top",
 * the Exhaust card for "Exhaust"), its word (ON TOP, EXHAUST) and its number as a keycap. Screen look 2, defect 3
 * (2026-12-04) cut every card's CHOOSE; the owner's first game (2026-12-06) read a button with no word as nothing to
 * press, so the word is the option's own, counted with the choice's prompt.
 */
function ChooseButton(props: { readonly actionKey: string | null; readonly choice: "topdeck" | "exhaustFromHand"; readonly name: string; readonly index: number; readonly size: number }) {
  const tip = useTip(props.choice === "topdeck" ? { page: "t:window", title: `Put ${props.name} on top`, line: "On top of your draw pile, so you draw it again." } : { page: "t:exhaust", title: `Exhaust ${props.name}`, line: "Gone until the case ends." });
  return (
    <ActionButton tip={tip} actionKey={props.actionKey} style={{ width: "100%", height: "100%", minHeight: 0, minWidth: 0, padding: "0 4px", borderWidth: "var(--stroke)", display: "flex", alignItems: "center", justifyContent: "center", gap: 5, fontSize: props.size < 24 ? "var(--fs-sm)" : "var(--fs-md)", whiteSpace: "nowrap" }}>
      <Sym name={props.choice === "topdeck" ? "deck" : "exhaust"} size={props.size} />
      <span data-words="prompt">{props.choice === "topdeck" ? "ON TOP" : "EXHAUST"}</span>
      {slotKey(props.index) !== "" && (
        <span className="keycap" aria-hidden="true" style={{ position: "static" }}>
          {slotKey(props.index)}
        </span>
      )}
    </ActionButton>
  );
}

export function HandCard(props: { /** It stands up, under the pointer or selected; and where it is drawn: larger and over its place, or aside for the one that is up. */ readonly up: boolean; readonly box: Rect; readonly m: EncounterModel; readonly slot: HandSlot; readonly index: number; readonly rect: Rect; readonly spendable: boolean; /** It hangs on a chain with the card beside it, which says that it is Paired. */ readonly tied?: boolean; /** Playing it pitches the card after it. */ readonly pulls?: boolean; /** What the room's rule hangs on it. */ readonly tag?: HandTag }) {
  const store = useStore();
  const snap = useSnap();
  const fx = fxOf(store);
  const drag = dragOf(store);
  const { m, slot, index } = props;
  const uid = slot.uid;
  const options = m.playsOf(uid);
  const raw = aimedFace(m.faceOf(uid), snap.aiming === uid ? aimOf(uid, snap.aimAt, options, m.pv.enemies).focus : null);
  const face = raw !== null && "playable" in raw ? raw : null;
  // The owner, 2026-12-06: "when I right-click on a card, I should be able to see the upgraded version".
  const tip = useTip(raw === null ? { title: "", line: "" } : cardWords(raw, cardNow(raw, slot.paired)));
  // Where on the card, in its own pixels from its top, the last press that could select it landed; null for a key.
  const pressY = useRef<number | null>(null);
  // Taken back out of the clip, it comes home from there.
  const el = useRef<HTMLDivElement>(null);
  const inClip = useRef(slot.staged);
  useLayoutEffect(() => {
    if (inClip.current && !slot.staged) slideIn(el.current, drag.letGoAt(uid as CardUid, store.clock.now()) ?? drag.clipped.get(uid as CardUid) ?? null, props.rect);
    inClip.current = slot.staged;
  }, [slot.staged]);
  // The P a play's control names is a key: by touch a tap plays it, and it names no key.
  const keyWord = useInputKind() === "touch" ? "" : "P: ";
  if (raw === null) return null;
  const pending = m.live ? m.enc.pending : null;
  const choosing = pending !== null && pending.choice !== "scryPlace";
  const selected = snap.selected === uid;
  // Hidden while it is carried, while it springs back from a drop nothing took, and once it is let go to be played.
  const dragging = drag.holds(uid as CardUid);
  const marks = guideMarks(snap);
  const aside = props.up ? 0 : props.box.x - props.rect.x;

  if (slot.staged) {
    // A staged card leaves an empty dashed place, so no card moves when another is staged (ui-v2 D19: "a staged card
    // leaves the hand and sits in its slot"); what it is and that a press returns it is its tooltip.
    return <StagedPlace uid={uid} name={raw.name} rect={props.rect} aside={aside} index={index} />;
  }

  let r = props.rect;
  let faceDown = false;
  let comes: string | undefined;
  const arrival = fx.arrival(uid);
  if (arrival !== null) {
    const p = (fx.now() - arrival.t0) / Math.max(1, arrival.t1 - arrival.t0);
    r = lerpRect(around(center(arrival.from), r.w, r.h), r, ease(p));
    // Out of the pile it comes as large as it lies there, and is turned over on its way.
    const k = PILED + (1 - PILED) * ease(p);
    faceDown = arrival.faceDown && p < TURNS / 2;
    comes = `${arrival.faceDown ? k * Math.max(0.04, Math.abs(Math.cos((Math.PI * Math.min(p, TURNS)) / TURNS))) : k} ${k}`;
  }
  const control = playControl(options);
  const playable = face?.playable ?? control.kind !== "none";
  // Its controls stand at the card's two sides as it stands up, half on it: its words and symbols stay to be read.
  const big = props.up ? { ...props.box, x: props.box.x + r.x - props.rect.x } : r;
  // Up, it is laid as wide as it stands, so its words have a whole card's room however narrow its place is.
  const laid = props.up ? big.w / RAISED_K : r.w;
  const middle = big.x + big.w / 2 - r.x;
  // How far under its place's foot it ends, once up.
  const below = big.y + big.h - r.y - r.h;
  const ctl = controlsAcross(big, m.layout.hand);
  const ctlTop = big.y - r.y + underName(laid) * RAISED_K;
  const stage = props.spendable && !choosing ? () => store.stage(uid as CardUid) : undefined;
  // Rules 167, 168, 81: this turn's draw as the engine rolled it, on the card (ui-v2 D18).
  const misses = m.live && face?.miss === "misses";
  const drink: CardMarks | undefined =
    m.live && face !== null && (face.miss !== null || face.deadSymbols.length > 0 || face.refused)
      ? { miss: face.miss, missPaid: m.enc.drinking.relief.missPaid, dead: face.deadSymbols, deadSpendsWild: m.enc.drinking.relief.deadSpendsWild, refused: face.refused }
      : undefined;
  const controls = controlsAt(pressY.current, r.h);
  const row = { position: "absolute", left: ctl.x - r.x, width: ctl.w, display: "flex", gap: 4, flexWrap: "nowrap", alignItems: "stretch", zIndex: 2 } as const;
  const reason =
    control.kind !== "none" ? null : (
      <span className="paper small" data-cannot-play={uid} style={{ flex: 1, padding: "4px 6px", border: "var(--stroke-hair) dashed var(--ink)" }}>
        <Words text={cannotPlay(face)} />
      </span>
    );
  const chooseKey = choosing ? keyOf(m.obs, "chooseCard", (a) => a.card === uid) : null;
  return (
    <div
      ref={el}
      className="enc-hand-card"
      data-card-uid={uid}
      data-hand-uid={uid}
      data-staged="false"
      data-arriving={arrival !== null ? "true" : undefined}
      data-selected={selected ? "true" : undefined}
      data-serves={m.serves.up.has(uid) ? "true" : undefined}
      data-up={props.up ? "true" : undefined}
      // Where it stands once it is up, for what is said beside it: on its way there it is somewhere else (TipLayer.tsx).
      data-stands={props.up ? [big.x, big.y, big.w, big.h].map((v) => Math.round(v * 10) / 10).join(" ") : undefined}
      data-pulls={props.pulls === true ? (dragging || selected ? "now" : "true") : undefined}
      data-guide={marks?.card === uid ? "play" : marks?.spend.includes(uid) === true ? "spend" : undefined}
      style={at(r, { ...({ "--up": `${big.y - r.y}px`, "--under": `${Math.max(0, -below) + 8}px`, "--tilt": `${[-0.5, 0.4, -0.3, 0.5, -0.4][index % 5]}deg`, "--grew": r.w / laid, "--slid": `${r.w / 2 - middle}px` } as object), zIndex: props.up ? "var(--z-inspect)" : selected || dragging ? "var(--z-preview)" : 2 + index, ...(aside === 0 ? {} : { transform: `translateX(${aside}px)` }), ...(comes === undefined ? {} : { scale: comes }) })}
    >
      {selected && props.up && !choosing && (
        // The selected card's controls sit on the card, never over a plate's preview cut (the plates stand right over
        // the hand since the stage shows the whole picture: the maintainer's ruling, 2026-12-03), and never where the
        // press that selected it was: over its symbols after a press on its upper half or a key, over its picture after a
        // press on its lower half, so the next click there cannot play it by accident. Regression (screen look 1,
        // 2026-12-04): a press on the symbol band selected the card and put PLAY under the pointer. Its name stays in
        // sight above them, and why it cannot be played is said over its picture, whichever half was pressed.
        <>
          {reason !== null && controls === "foot" && <div style={{ ...row, left: big.x - r.x, width: big.w, top: ctlTop }}>{reason}</div>}
          <div className="row enc-controls" data-card-controls={uid} data-words="prompt" data-controls-at={controls} style={{ ...row, ...(controls === "top" ? { top: ctlTop } : { bottom: (overBand(laid) + 2) * RAISED_K - below }) }}>
            {(control.kind === "play" || control.kind === "playOn") && (
              // At whom, the aim's line and ring show: his name here lay over the card's words, cut short (2026-12-23).
              <span style={{ flex: 1, display: "flex" }}>
                <ActionButton keyboardOnly actionKey={control.key}>{keyWord}PLAY ▲</ActionButton>
              </span>
            )}
            {control.kind === "aim" && (
              <span style={{ flex: 1, display: "flex" }}>
                <UiButton onClick={() => store.aim(uid as CardUid)} selected={snap.aiming === uid} data={{ aim: String(uid), ...(marks?.card === uid && snap.aiming !== uid ? { guide: "aim" } : {}) }}>
                  {snap.aiming === uid ? "PICK A TARGET" : "AIM ▲"}
                </UiButton>
              </span>
            )}
            {controls === "top" && reason}
            {props.spendable && (
              <UiButton onClick={() => store.stage(uid as CardUid)} data={{ "spend-selected": String(uid) }}>
                SPEND ▸
              </UiButton>
            )}
          </div>
        </>
      )}
      {choosing && m.enc.pending !== null && m.enc.pending.choice !== "scryPlace" && (
        // The choice's button sits on the spend band, which a choice cannot use; the rest of the card presses it too.
        <div data-choose-band={uid} style={{ position: "absolute", bottom: 3 - below, left: big.x - r.x + 3, width: big.w - 6, height: big.w < 136 ? 30 : 34, zIndex: 1 }}>
          <ChooseButton actionKey={chooseKey} choice={m.enc.pending.choice} name={raw.name} index={index} size={big.w < 136 ? 20 : 24} />
        </div>
      )}
      <div
        {...tip}
        className="enc-lift"
        role="button"
        aria-label={`${slotKey(index) || index + 1}: ${raw.name}${raw.upgraded ? "+" : ""}, ${raw.type}, cost ${raw.cost ?? "none"}. ${raw.text} Symbols: ${raw.symbols.join(" ") || "none"}.${slot.paired ? " Paired." : ""}${misses ? " Drunk: played now, it misses." : ""}${face !== undefined && face !== null && face.deadSymbols.length > 0 ? " Drunk: its symbols are dead this turn, so it cannot be spent." : ""}`}
        data-misses={misses ? "true" : undefined}
        data-select={uid}
        style={{ position: "absolute", left: middle - laid / 2, width: laid, height: "100%", cursor: "grab", visibility: dragging ? "hidden" : "visible" }}
        onPointerDown={(e) => {
          tip.onPointerDown(e);
          const box = e.currentTarget.getBoundingClientRect();
          pressY.current = ((e.clientY - box.top) * r.h) / Math.max(1e-9, box.height);
          if (!pressCard(store, uid as CardUid, e.currentTarget, arrival !== null) || choosing) return;
          startPress(store, () => currentModel(store), uid as CardUid, "hand", e.nativeEvent, { ...r, w: m.layout.card.w }, big);
        }}
        onClick={() => {
          if (!drag.meant(uid as CardUid)) return;
          if (chooseKey !== null) store.press(chooseKey);
          else if (!choosing) store.select(uid as CardUid);
        }}
        onKeyDown={(e) => {
          pressY.current = null;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.stopPropagation();
            store.select(uid as CardUid);
          }
        }}
      >
        <Card face={raw} act={m.act} w={laid} h={r.h} trueSize wordless={!props.up && !wordsStand(r.w, r.h)} uid={uid} playable={playable} paired={slot.paired && props.tied !== true} onSpend={stage === undefined ? undefined : () => drag.meant(uid as CardUid) && stage()} tips faceDown={faceDown} marks={drink} lit={m.serves.lit} tip={false} typeWord={false} />
        {/* During a scry a number picks the panel's card at that place, not the hand's (keys.ts). */}
        {pending?.choice !== "scryPlace" && <SlotNo index={index} />}
        {props.tag !== undefined && <HandTagWords tag={props.tag} />}
      </div>
    </div>
  );
}

