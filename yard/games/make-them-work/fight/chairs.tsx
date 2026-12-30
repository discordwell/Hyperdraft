// The three chairs: after a fight one of those who signed may come along, and before any stop the ones who sit there can change
// places. The chairs stand in the order they work in, he before all of them. While a chair is free one press seats whoever signed on
// it. Once all are taken somebody is pressed and then the chair is; and anybody can be dragged onto any chair, which says before
// they are let go what comes of it.

import type { CSSProperties, PointerEvent as Press } from "react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { designPoint } from "../../../packages/shell/src/ui/drag.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { WorksWith } from "../../../packages/shell/src/ui/WorksWith.tsx";
import { person } from "../content/goes.ts";
import { HERO } from "../content/who.ts";
import { turnOf } from "../client/town.ts";
import { asksAlong, hardToBear, ownerStays } from "../content/words.ts";
import { canCome } from "./door.ts";
import { useQuiet } from "../client/carry.ts";
import { Face, Him } from "../client/figure/index.tsx";
import type { Props } from "../client/parts.tsx";
import { Bar, Behind, CORNER, GoOn, PLATE, barOf, key, looksOf } from "../client/parts.tsx";
import { CHAIRS } from "./along.ts";
import { Bits } from "./board.tsx";
import { One, useDot } from "./crowd.tsx";
import { HIGHER_TODAY, PEOPLE, bearing, inSentence } from "./people.ts";
import { type Bit, jobOf, signsOf } from "./says.ts";

/** Who is held: one who signed, or one of the chairs. */
type Held = { readonly who: string; readonly chair: number | null };
type Drag = Held & { readonly x: number; readonly y: number; readonly over: number | null };
/** How far a press may stray and still be a press. */
const STRAYS = 6;

export function ChairsPage(props: Props) {
  const { model: m, send, box: { size: { w, h } } } = props, phone = useForm() === "phone", { obs, legal } = m, looks = looksOf(m);
  const [held, hold] = useState<Held | null>(null), [drag, setDrag] = useState<Drag | null>(null), from = useRef<(Held & { readonly x: number; readonly y: number }) | null>(null), dragged = useRef(false);
  const HOME = -1, keyOf = (a: Held, chair: number): string => (chair === HOME ? `home:${a.chair}` : a.chair === null ? `come:${a.who}@${chair}` : `move:${a.chair}@${chair}`);
  useEffect(() => {
    const chairAt = (e: PointerEvent): number | null => ((el) => (el === null || el === undefined ? null : Number(el.dataset["drop"]!.slice(6))))(document.elementsFromPoint(e.clientX, e.clientY).map((x) => x.closest<HTMLElement>('[data-drop^="chair:"]')).find((x) => x !== null));
    const move = (e: PointerEvent): void => {
      const f = from.current;
      if (f === null || (!dragged.current && Math.hypot(e.clientX - f.x, e.clientY - f.y) < STRAYS)) return;
      dragged.current = true;
      setDrag({ who: f.who, chair: f.chair, ...designPoint(e.clientX, e.clientY), over: chairAt(e) });
    };
    const drop = (e: PointerEvent): void => {
      const f = from.current, chair = chairAt(e);
      from.current = null;
      setDrag(null);
      if (f === null || !dragged.current || chair === null || !legal.has(keyOf(f, chair))) return;
      hold(null);
      send({ kind: "act", key: key(keyOf(f, chair)) });
    };
    const away = (): void => void ((from.current = null), setDrag(null));
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", drop);
    window.addEventListener("pointercancel", away);
    return () => (window.removeEventListener("pointermove", move), window.removeEventListener("pointerup", drop), window.removeEventListener("pointercancel", away));
  }, [send, legal]);
  useQuiet(drag !== null);
  const page = obs?.page;
  if (obs === null || looks === null || page === undefined || !("ask" in page) || page.ask !== "chairs") return null;
  const { along, bears = false } = obs.own, moves = bears ? 1 : 2, busy = drag ?? held, came = page.came;
  // Whoever sat at the top signed last. An owner does not come along, and says why.
  const top_ = obs.own.signed.at(-1), stays = page.from.length > 0 && top_ !== undefined && !canCome(top_), first = stays ? top_ : page.from.at(-1);
  const takes = (a: Held) => ({
    onPointerDownCapture: (e: Press) => void (e.button === 0 && ((from.current = { ...a, x: e.clientX, y: e.clientY }), (dragged.current = false))),
    onClickCapture: (e: { stopPropagation(): void; preventDefault(): void }) => void (dragged.current && (e.stopPropagation(), e.preventDefault(), (dragged.current = false))),
  });
  const top = barOf(phone), wide = Math.min(phone ? 104 : 176, (w - 40) / Math.max(4, page.from.length)), figure = phone ? 76 : bears ? 126 : 150, seat = { w: phone ? 124 : 210, figure: phone ? 82 : 176 };
  // On a phone the row makes room for the two buttons beside it.
  const aside = !phone ? 0 : w < 780 ? 170 : 100;
  const title = page.from.length === 1 ? `${inSentence(page.from[0]!)} wants to come along.` : page.from.length > 0 ? "One of them comes along." : came !== null ? `${inSentence(came)} comes along.` : "Your row";
  return (
    <div data-region="chairs" style={{ position: "absolute", inset: 0 }}>
      <Behind {...props} at="street" clear />
      <Bar {...props} />
      <div className="col" style={{ position: "absolute", left: 0, right: 0, top, bottom: 0, alignItems: "center", justifyContent: "space-evenly", gap: phone ? 2 : 12, padding: phone ? "2px 8px" : "12px 24px", boxSizing: "border-box" }}>
        <div className="row" style={{ gap: 16, alignItems: "center", flexWrap: "nowrap", height: phone ? 30 : 66, flex: "none", ...PLATE }}>
          <h1 className="display" style={{ margin: 0, fontSize: phone ? 20 : 44, whiteSpace: "nowrap" }}>{title}</h1>
          {page.from.length > 0 && first !== undefined && !phone && <span className="row" data-words="story" style={{ gap: 10, alignItems: "center", flexWrap: "nowrap", fontSize: 18 }}><Face who={first} mood="glad" h={64} /><span style={{ maxWidth: 460 }}>&ldquo;{stays ? ownerStays(first, obs.own.signed) : asksAlong(turnOf(obs))}&rdquo;</span></span>}
        </div>
        {/* It keeps its room once somebody sits, so that nothing under it moves. */}
        <div className="row" data-region="who-signed" style={{ gap: phone ? 2 : 8, justifyContent: "center", alignItems: "flex-start", flexWrap: "nowrap", height: figure + (phone ? 50 : bears ? 151 : 98), flex: "none" }}>
          {/* Whoever costs him something can be sent home again: this is the street, and they are let go on it or on its button. */}
          {bears && busy !== null && busy.chair !== null
            ? <span data-drop={`chair:${HOME}`} style={{ alignSelf: "stretch", width: Math.min(w * 0.7, 720), display: "grid", placeItems: "center", border: `3px ${drag?.over === HOME ? "solid" : "dashed"} var(--focus)`, background: `color-mix(in srgb, var(--focus) ${drag?.over === HOME ? 34 : 12}%, var(--ground))` }}><ActionButton actionKey={keyOf(busy, HOME)} control="home" onPressed={() => hold(null)} style={{ fontSize: phone ? 16 : 26, padding: phone ? "6px 14px" : "12px 24px" }}>SEND HOME</ActionButton></span>
            : page.from.map((who) => <Signed key={who} who={who} bears={bears} w={wide} h={figure} phone={phone} act={along.length < CHAIRS ? keyOf({ who, chair: null }, along.length) : null} picked={held?.who === who && held.chair === null} faint={drag?.who === who && drag.chair === null} onPick={() => hold(held?.who === who && held.chair === null ? null : { who, chair: null })} takes={takes({ who, chair: null })} />)}
        </div>
        <div className="row" data-region="row" style={{ marginRight: aside, gap: phone ? 6 : 14, justifyContent: "center", alignItems: "flex-end", flexWrap: "nowrap" }}>
          <div className="col" style={{ alignItems: "center", gap: 2, width: phone ? 70 : 130 }}>
            <Him {...looks} sign={false} h={seat.figure} dot={phone ? 1 : 2} /><b style={{ fontSize: phone ? 12 : 17 }}>{HERO}</b>
            {bears && along.length > 0 && <Price n={along.reduce((n, who) => n + bearing(who), 0)} phone={phone} words=" a fight" />}
          </div>
          {Array.from({ length: CHAIRS }, (_, i) => {
            const who = along[i] ?? null, can = busy !== null && legal.has(keyOf(busy, i)), over = drag?.over === i;
            const says = busy === null || !can ? null : busy.chair !== null ? "Moves here" : along.length < CHAIRS ? (who === null ? "Sits down here" : phone ? "Before this one" : `Before ${inSentence(who).replace("The ", "the ")}`) : ((goes) => (phone ? goes : `${inSentence(who!)} ${goes}`))(over ? "goes home" : "would go home");
            return <Chair key={i} nth={i} who={who} bears={bears} w={seat.w} h={seat.figure} phone={phone} act={can ? keyOf(busy!, i) : null} over={over} says={says} picked={held?.chair === i} faint={drag?.chair === i} dim={who === null && (page.from.length === 0 || i > along.length)} onPick={() => who !== null && along.length >= moves && hold(held?.chair === i ? null : { who, chair: i })} onSeated={() => hold(null)} takes={who === null || along.length < moves ? {} : takes({ who, chair: i })} />;
          })}
        </div>
        <span style={{ ...PLATE, marginRight: aside, fontSize: phone ? 12 : 17 }}>{phone && stays ? `${PEOPLE[top_]!.name}: “${ownerStays(top_, obs.own.signed)}”` : bears && came !== null ? <>{inSentence(came)} {hardToBear(came)}.{along.length > 1 && <>{phone ? <br /> : " "}{ORDER}</>}</> : along.length > 1 ? ORDER : bears ? "In every fight they work for you, and cost you this much." : "They work from left to right, from the first day of every fight."}</span>
      </div>
      <div className="row" style={{ position: "absolute", ...CORNER[phone ? "phone" : "desk"], gap: 10, flexWrap: "nowrap", alignItems: "flex-end" }}><span style={{ visibility: held !== null && held.chair === null ? "hidden" : undefined }}><GoOn at="done" word={page.from.length > 0 ? "NOBODY" : "GO ON"} /></span><UndoButton /></div>
      {drag !== null && <div aria-hidden="true" style={{ position: "absolute", left: drag.x - 60, top: drag.y - figure * 0.6, width: 120, height: figure, pointerEvents: "none", zIndex: 50, opacity: 0.9 }}><Standing who={drag.who} h={figure} pose="signed" phone={phone} /></div>}
    </div>
  );
}

function Standing({ who, h, pose, phone }: { readonly who: string; readonly h: number; readonly pose: "signed" | "wait"; readonly phone: boolean }) {
  return <span style={{ position: "relative", display: "block", width: "100%", height: h }}><One who={who} pose={pose} wait={0.25} grey={0} h={h * 0.95} dot={useDot(phone ? 1 : 2)} seed={who.length} /></span>;
}
const plate = (phone: boolean) => ({ display: "inline-flex", alignItems: "center", gap: 2, background: "var(--paper)", color: "var(--ink)", border: "2px solid var(--ink)", borderRadius: 4, padding: "1px 6px", fontSize: phone ? 11 : 17, whiteSpace: "nowrap", lineHeight: 1.15 }) as const;
/** Said as soon as there are two of them, and not when the third comes (a player at a desk, 2026-12-29). */
const ORDER = "They work from left to right. Drag them to change places.";
// "Costs you 4 patience a fight": main's words, 2026-12-28.
const wordsOf = (who: string, bears: boolean) => ({ title: PEOPLE[who]!.name, line: `${jobOf(who, 1, 0, 0, HIGHER_TODAY)}${bears ? ` Costs you ${bearing(who)} patience a fight: ${hardToBear(who)}.` : ""}` });
/** What it costs him to have them along, as it is written on whoever costs him patience in a fight. */
const Price = ({ n, phone, words = "", style }: { readonly n: number; readonly phone: boolean; readonly words?: string; readonly style?: CSSProperties }) => <span data-price={n} style={{ display: "inline-flex", alignItems: "center", gap: 3, background: "var(--game-red)", color: "var(--paper)", borderRadius: 4, padding: phone ? "0 4px" : "1px 7px", fontSize: phone ? 12 : 18, fontWeight: 700, lineHeight: 1.25, whiteSpace: "nowrap", ...style }}><Glyph name="health" size={phone ? 11 : 16} />−{n}{words}</span>;

type Takes = { readonly onPointerDownCapture?: (e: Press) => void; readonly onClickCapture?: (e: { stopPropagation(): void; preventDefault(): void }) => void };
/** What somebody does, in signs; and that they go up a step every morning, which is the whole reason to take them. */
const bitsOf = (who: string): readonly Bit[] => [...signsOf(who, 1, 0, 0, HIGHER_TODAY), ...(PEOPLE[who]!.odd === "rises" ? [{ mark: "+" }, { sign: "step" } as const] : [])];
function Signed(props: { readonly who: string; readonly bears: boolean; readonly w: number; readonly h: number; readonly phone: boolean; /** The act of sitting down on the first free chair, or null while every one is taken. */ readonly act: string | null; readonly picked: boolean; readonly faint: boolean; readonly onPick: () => void; readonly takes: Takes }) {
  const { who, w, h, phone } = props, tip = useTip(wordsOf(who, props.bears));
  const look = { width: "100%", padding: phone ? 3 : 8, display: "flex", flexDirection: "column", alignItems: "center", gap: phone ? 1 : 5, textTransform: "none", cursor: "grab", minWidth: 0, outline: props.picked ? "4px solid var(--focus)" : undefined } as const;
  const inside = (
    <>
      <Standing who={who} h={h} pose="signed" phone={phone} />
      <span style={plate(phone)}><Bits of={bitsOf(who)} size={phone ? 11 : 17} /></span>
      <b style={{ fontSize: phone ? 11 : 15, lineHeight: 1.05, height: phone ? 23 : 32, display: "grid", placeItems: "center", textAlign: "center", whiteSpace: "normal" }}>{PEOPLE[who]!.name}</b>
      {/* The joke stands beside its price: whoever found it in a box on the last evening wanted it here (a player by hand, 2026-12-28). */}
      {props.bears && !phone && <span data-words="story" style={{ fontSize: 14, lineHeight: 1.12, height: 48, display: "grid", placeItems: "center", textAlign: "center", whiteSpace: "normal", textWrap: "balance", fontWeight: 400, letterSpacing: 0 }}>{hardToBear(who)}</span>}
      {/* Whoever could come along is on offer as a card is: how many of his cards have to do with them. In their own box: over its edge it lay on the price of whoever stands before them (seen 2026-12-29). */}
      <WorksWith thing={person(who)} style={{ top: phone ? 3 : 6, left: phone ? 3 : 6, right: "auto" }} />
    </>
  );
  return (
    <span data-comes={who} {...props.takes} style={{ position: "relative", display: "block", width: w, touchAction: "none", opacity: props.faint ? 0.3 : 1 }}>
      {props.act !== null ? <ActionButton actionKey={props.act} control={`comes:${who}`} tip={tip} style={look}>{inside}</ActionButton> : <UiButton control={`comes:${who}`} selected={props.picked} tip={tip} label={PEOPLE[who]!.name} onClick={props.onPick} style={look}>{inside}</UiButton>}
      {props.bears && <Price n={bearing(who)} phone={phone} style={AT_THE_TOP} />}
    </span>
  );
}
const AT_THE_TOP = { position: "absolute", top: -4, right: -4, pointerEvents: "none" } as const;
function Chair(props: { readonly nth: number; readonly who: string | null; readonly bears: boolean; readonly w: number; readonly h: number; readonly phone: boolean; /** The act of letting go here whoever is held. */ readonly act: string | null; readonly over: boolean; readonly says: string | null; readonly picked: boolean; readonly faint: boolean; /** Nobody can sit down on it yet. */ readonly dim: boolean; readonly onPick: () => void; readonly onSeated: () => void; readonly takes: Takes }) {
  const { nth, who, w, h, phone, act, says } = props;
  const tip = useTip(who === null ? { title: `Chair ${nth + 1}`, line: "Nobody sits here." } : wordsOf(who, props.bears));
  const inside = (
    <>
      {who === null ? <span style={{ position: "relative", display: "block", width: "100%", height: h }}><Empty h={h} /></span> : <Standing who={who} h={h} pose="wait" phone={phone} />}
      <span style={{ ...plate(phone), visibility: who === null ? "hidden" : undefined }}><Bits of={who === null ? [{ n: "0" }] : bitsOf(who)} size={phone ? 11 : 17} /></span>
      <b style={{ fontSize: phone ? 11 : 16, lineHeight: 1.05, height: phone ? 24 : 34, display: "grid", placeItems: "center", textAlign: "center", whiteSpace: "normal" }}>{who !== null && <span style={{ background: "var(--ink)", padding: "1px 6px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{PEOPLE[who]!.name}</span>}</b>
    </>
  );
  const look = { width: "100%", padding: phone ? 3 : 8, display: "flex", flexDirection: "column", alignItems: "center", gap: phone ? 1 : 5, textTransform: "none", minWidth: 0, background: "color-mix(in srgb, var(--game-week) 22%, transparent)", color: "var(--paper)", border: `3px ${act !== null ? "dashed var(--focus)" : "solid var(--game-kerb)"}`, ...(props.over && act !== null ? { borderStyle: "solid", background: "color-mix(in srgb, var(--focus) 34%, transparent)" } : {}), ...(props.picked ? { outline: "4px solid var(--focus)" } : {}) } as const;
  return (
    <span data-drop={`chair:${nth}`} {...(who === null ? {} : { "data-chair": nth })} {...props.takes} style={{ position: "relative", display: "block", width: w, touchAction: "none", opacity: props.faint || props.dim ? 0.35 : 1 }}>
      {act !== null && !props.picked ? <ActionButton actionKey={act} tip={tip} onPressed={props.onSeated} style={look}>{inside}</ActionButton> : <UiButton control={`chair:${nth}`} tip={tip} label={who === null ? `Chair ${nth + 1}, empty` : PEOPLE[who]!.name} onClick={props.onPick} style={look}>{inside}</UiButton>}
      {props.bears && who !== null && says === null && <Price n={bearing(who)} phone={phone} style={AT_THE_TOP} />}
      {/* On a phone it stands in the chair: above it is the row one chooses from. */}
      {says !== null && <span className="display" style={{ position: "absolute", left: 0, right: 0, ...(phone ? { top: 0 } : { bottom: "100%" }), background: props.over ? "var(--focus)" : "var(--ink)", color: props.over ? "var(--ink)" : "var(--paper)", padding: "3px 4px", fontSize: phone ? 11 : 16, lineHeight: 1.05, textAlign: "center", pointerEvents: "none" }}>{says}</span>}
    </span>
  );
}
/** A chair with nobody on it. */
const Empty = ({ h }: { readonly h: number }) => <svg aria-hidden="true" viewBox="0 0 24 48" width={h / 2} height={h} style={{ position: "absolute", left: "50%", marginLeft: -h / 4, bottom: 0 }} shapeRendering="crispEdges"><path d="M6 18h2v14h10v2h-1v13h-2V34H8v13H6Z" fill="var(--ink)" /></svg>;
