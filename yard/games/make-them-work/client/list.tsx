// His deck, as the list it is (the owner's story, letter 699, 2026-12-27): on his fridge hung THIS WEEKEND, a line for each
// thing he has put off for years, and he took it along on the first morning. A new card is written under the others in
// another pen, one that got better is underlined, and one he got rid of is crossed out and stays. Every line says what its
// card does, so that all of them are read at once; the one pointed at stands large beside the list, in one place, and
// where a line is to be picked its button is under that card.

import type { CSSProperties, MouseEvent, ReactNode, Ref } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { CardFace, Size } from "../../../packages/shell/src/game.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { listArrows, usePutBack } from "../../../packages/shell/src/ui/CardList.tsx";
import { LISTS } from "../../../packages/shell/src/ui/CardsBeside.tsx";
import { Card, RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { swallowAgain } from "../../../packages/shell/src/ui/click.ts";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { TAP_WHOLE, against, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import type { CardInDeck } from "../../../packages/run/src/index.ts";
import { STARTER } from "../content/index.ts";
import { LIST } from "../content/words.ts";
import { dayOff, startsOf, whoOf } from "../fight/joins.ts";
import { faceOf, uidOf, useAdds } from "./parts.tsx";
import { HAND, INK } from "./skin.tsx";

/** A line of the list: equal cards that were written with the same pen stand on one, by the first of them. */
export type Line = CardInDeck & { readonly n: number; readonly pen: "first" | "later"; readonly crossed: boolean; readonly uids: readonly string[]; /** Somebody who started the last fight, and has the day off in the next. */ readonly rests?: true };
export function linesOf(deck: readonly CardInDeck[], crossed: readonly CardInDeck[] = [], started: readonly string[] = []): readonly Line[] {
  // Two of one name are two lines where one of them has the day off: he underlined "Thought Leader ×2", and the better one was not there for the last boss: "wasted, and I swore" (a player on Hard, 2026-12-30).
  const lines = new Map<string, Line>(), off = dayOff(deck.filter((c) => whoOf(c.id) !== null).map((c) => c.uid), started);
  const all = [...deck.map((c) => ({ ...c, crossed: false })), ...crossed.map((c) => ({ ...c, crossed: true }))].sort((a, b) => uidOf(a.uid) - uidOf(b.uid));
  for (const c of all) {
    const pen = uidOf(c.uid) <= STARTER.length ? "first" : "later", rests = !c.crossed && off.includes(c.uid), same = `${c.id} ${c.level} ${pen} ${c.crossed} ${rests}`, had = lines.get(same);
    lines.set(same, had === undefined ? { ...c, pen, n: 1, uids: [c.uid], ...(rests ? { rests: true as const } : {}) } : { ...had, n: had.n + 1, uids: [...had.uids, c.uid] });
  }
  return [...lines.values()];
}

const PEN = { first: INK.pencil, later: INK.biro } as const;
const SHEET: CSSProperties = { background: INK.list, color: INK.pencil, border: `3px solid ${INK.dark}`, boxSizing: "border-box" };
const bare: CSSProperties = { border: "none", minHeight: 0, minWidth: 0, textTransform: "none", textAlign: "left", letterSpacing: 0 };

/** Its name as the card itself has it. */
const titled = (id: string, level: number): string => `${faceOf(id, level).title}${level > 0 ? "+" : ""}`;
/** How long the pencil takes, and the page stays for it: the change was only promised, half a second later the map stood there (a player on a phone, 2026-12-27). */
const PENCIL = 340, STAYS = 620;
/**
 * A line's name in its pen: `struck`, `under` for what has been done to it, or is about to be. `drawn` is what the
 * pencil does to it now; until then it is seen faintly where it will go.
 */
function Name(props: { readonly line: Pick<Line, "id" | "level" | "n" | "pen">; readonly size: number; /** `one`: the last of so many. */ readonly struck?: "all" | "one" | undefined; readonly under?: boolean | "one"; readonly drawn?: Deed["why"] | undefined; /** The room for it, where one of so many may stand by itself: beside the others, or under them. */ readonly within?: { readonly w: number; readonly h: number } }) {
  const { line: { id, level, n: had, pen }, size, drawn } = props, title = titled(id, level), n = drawn === "copy" ? had + 1 : had;
  const lined = { textDecoration: "underline 2px", textUnderlineOffset: 4 }, one = n > 1 && (props.struck === "one" || props.under === "one");
  // It gets its + and must not grow by it: the row grew by a line, and the last one of the list was gone (a player at a desk, 2026-12-27).
  const { within } = props, stacked = one && within !== undefined && (2 * title.length + 4) * size * 0.5 > within.w, small = stacked ? Math.min(size, within.h / 2) : size;
  const faint = { textDecoration: `${props.struck === "one" ? "line-through" : "underline"} 2px color-mix(in srgb, currentColor 30%, transparent)`, textUnderlineOffset: 4 };
  const pencil = { display: "inline-block", backgroundImage: "linear-gradient(currentColor, currentColor)", backgroundRepeat: "no-repeat", backgroundSize: "100% 2px", backgroundPosition: drawn === "remove" ? "0 56%" : "0 100%", animation: `pencil ${PENCIL}ms cubic-bezier(.4, 0, .5, 1) both` };
  return (
    <span style={{ fontFamily: HAND, fontSize: small, lineHeight: stacked ? 1 : 1.15, color: PEN[pen], ...(one ? { whiteSpace: "nowrap" } : {}), ...(props.under === true ? lined : {}) }}>
      {one && <span style={stacked ? { display: "block" } : {}}>{title}{n > 2 && ` ×${n - 1}`}{!stacked && <>&nbsp; </>}</span>}
      <span style={drawn === "remove" || drawn === "upgrade" ? pencil : props.struck === "all" ? { textDecoration: "line-through 2px", opacity: 0.6 } : props.struck === "one" || props.under === "one" ? faint : {}}>{title}{drawn === "upgrade" && "+"}{!one && n > 1 && <span data-many={n}> ×{n}</span>}</span>
    </span>
  );
}
const Head = (props: { readonly size: number }) => <h2 style={{ margin: 0, fontFamily: HAND, fontWeight: 400, fontSize: props.size, lineHeight: 1.2, whiteSpace: "nowrap", textAlign: "center", borderBottom: `2px solid ${INK.pencil}` }}>{LIST}</h2>;

const OFF_NEXT = "day off next fight";
/** What is done to the line picked: `why` is the run's, `keyOf` the act for a card or null where it can't be done to that one. */
export type Deed = { readonly why: "remove" | "upgrade" | "copy"; readonly words: { readonly ask: string; readonly gone: string; readonly take: string }; readonly price: ReactNode; readonly keyOf: (uid: string) => string | null; readonly becomes?: (line: Line) => CardFace; readonly stays: string };

const SIZES = { desk: { paper: 780, large: 264, two: 214, gap: 32, name: 24, words: 16, pad: "14px 22px", row: 42 }, phone: { paper: 640, large: 148, two: 126, gap: 8, name: 18, words: 15, pad: "6px 10px", row: 44 } } as const;
/** A card as it is drawn at its own size, and how much higher than wide. */
const CARD = { w: 210, h: 292 } as const;
const Large = (props: { readonly face: CardFace | null; readonly w: number; readonly zone: string }) => {
  const by = props.w / CARD.w, h = CARD.h * by;
  if (props.face === null) return <span aria-hidden="true" style={{ flex: "none", boxSizing: "border-box", width: props.w, height: h, border: "2px dashed var(--line)", borderRadius: 12 }} />;
  return <span style={{ flex: "none", display: "block", width: props.w, height: h }}><span style={{ display: "block", width: CARD.w, transformOrigin: "0 0", transform: `scale(${by})` }}><Card face={props.face} {...CARD} zone={`${props.zone}-large`} read tips kindWord={false} /></span></span>;
};

/** How far a list was scrolled when it went: whoever has one line more to pick finds the next one where he was (a player by hand, 2026-12-30). */
const WAS = new Map<string, { readonly top: number; readonly at: number }>();
/** The whole list, in all the room it is given. */
export function TheList(props: { readonly deck: readonly CardInDeck[]; readonly crossed: readonly CardInDeck[]; /** The cards of those who started the last fight. */ readonly started?: readonly string[] | undefined; readonly zone: string; readonly deed?: Deed; readonly back?: ReactNode; readonly style?: CSSProperties }) {
  const { deed, zone } = props, adds = useAdds(), phone = useForm() === "phone", z = SIZES[phone ? "phone" : "desk"], px = useTextPx();
  // A phone's drawer has no room for two columns of words: what a card does stands under its name.
  const narrow = phone && deed === undefined;
  const all = linesOf(props.deck, deed === undefined ? props.crossed : [], props.started), scroll = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<string | null>(null), [pointed, setPointed] = useState<string | null>(null);
  const keyed = (l: Line): string | null => (l.crossed ? null : (deed?.keyOf(l.uid) ?? null));
  // Where a line is to be picked, those that can be stand first: five lines are all a phone shows, and half of them were done with already (a player by hand, 2026-12-28).
  const lines = deed === undefined ? all : [...all.filter((l) => keyed(l) !== null), ...all.filter((l) => keyed(l) === null)];
  const at = (uid: string | null) => lines.find((l) => !l.crossed && l.uid === uid);
  const up = at(picked), large = up ?? at(pointed) ?? (deed === undefined ? lines.find((l) => !l.crossed) : undefined) ?? null;
  usePutBack(up !== undefined, () => setPicked(null));
  useLayoutEffect(() => {
    const paper = scroll.current, had = WAS.get(zone);
    if (paper === null) return;
    if (had !== undefined && performance.now() - had.at < 1000) paper.scrollTop = had.top;
    return () => void WAS.set(zone, { top: paper.scrollTop, at: performance.now() });
  }, [zone]);
  const two = deed?.becomes !== undefined, w = two ? z.two : phone ? 118 : z.large, side = two ? 2 * w + 26 : phone && !narrow ? 172 : w;
  // The pencil first, and then the page goes on: the press waits for it, and nothing else takes one meanwhile.
  const [drawn, draw] = useState(false), sent = useRef(false), calm = levelOf(useSnap().shell.settings.motion) === "off";
  const press = (e: MouseEvent): void => {
    if (sent.current || calm || up === undefined) return once(e);
    const button = (e.target as Element).closest("button");
    e.preventDefault();
    e.stopPropagation();
    if (drawn || button === null) return;
    draw(true);
    setTimeout(() => void ((sent.current = true), button.click()), STAYS);
  };
  const his = lines.reduce((n, l) => n + (l.crossed || whoOf(l.id) === null ? 0 : l.n), 0);
  const first = useTip({ title: deed?.words.take ?? "", line: "Pick a line first." });
  const once = (e: MouseEvent) => void (e.detail !== 0 && swallowAgain({ x: e.clientX, y: e.clientY, at: e.timeStamp }));
  const now = large === null ? null : faceOf(large.id, large.level, uidOf(large.uid), adds), next = now === null || large === null || !two || keyed(large) === null ? null : against(now, [deed!.becomes!(large)])[0]!;
  return (
    <div className="row" data-cards-beside={zone} style={{ flex: "1 1 0", alignSelf: "stretch", width: "100%", height: "100%", minHeight: 0, minWidth: 0, flexWrap: "nowrap", alignItems: "stretch", justifyContent: "center", gap: z.gap, ...(drawn ? { pointerEvents: "none" } : {}), ...props.style }}>
      <div className="col" data-take-out-deck="" style={{ ...SHEET, flex: `0 1 ${z.paper}px`, minWidth: 0, minHeight: 0, maxHeight: "100%", alignSelf: "center", padding: z.pad, gap: phone ? 2 : 8, alignItems: "stretch" }}>
        {drawn && <style>{"@keyframes pencil { from { background-size: 0 2px } }"}</style>}
        <Head size={phone ? 19 : 30} />
        <div className="col" style={{ minHeight: 0, flex: "0 1 auto" }}>
          <div ref={scroll} data-region={`${zone}-list`} data-beside-list="" data-zone={zone} data-glide="" onKeyDown={listArrows} style={{ overflowY: "auto", minHeight: 0, display: "flex", flexDirection: "column", touchAction: "pan-y" }}>
            {lines.map((l) => <Row key={`${l.uid}${l.crossed}`} line={l} z={z} px={px} narrow={narrow} act={deed?.why} takes={keyed(l) !== null} shown={large === l && (up !== undefined || deed === undefined || pointed === l.uid)} picked={up === l} drawn={drawn && up === l} stays={deed === undefined ? null : deed.stays} onPoint={() => setPointed(l.uid)} onPick={() => (setPicked(l.uid === picked ? null : l.uid), setPointed(l.uid))} />)}
          </div>
          <ScrollMore list={scroll} name={`${zone}-list`} bare pieces="[data-list-card], [data-crossed]" />
        </div>
        {deed === undefined && his > 0 && <p data-words="rules" style={{ margin: 0, fontSize: phone ? 12 : 16, lineHeight: 1.2, textWrap: "balance" }}>{startsOf(his)}</p>}
      </div>
      <div className="col" data-beside-side="" data-take-out-side="" style={{ flex: "none", width: side, minHeight: 0, alignItems: "center", justifyContent: "center", gap: phone ? 6 : 14, ...(phone && two ? { paddingBottom: 50 } : {}) }}>
        {deed !== undefined && <h2 className="display" data-take-out-ask="" style={{ margin: 0, fontSize: phone ? 16 : "var(--fs-xl)", lineHeight: 1.1, textAlign: "center", textWrap: "balance" }}>{deed.words.ask}</h2>}
        <div className="row" data-beside-place="" style={{ flex: "none", flexWrap: "nowrap", alignSelf: "stretch", justifyContent: two ? "space-between" : "center", alignItems: "center", gap: 0 }}>
          <Large face={now} w={w} zone={zone} />
          {two && <><svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24"><path d="M8 4l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="3" /></svg><Large face={next} w={w} zone={zone} /></>}
        </div>
        {deed !== undefined && large?.rests === true && <b style={{ textAlign: "center", color: "var(--focus)" }}>Has the day off in the next fight.</b>}
        {deed !== undefined && (
          <>
            {!phone && <span style={{ minHeight: 42, fontSize: px(16), lineHeight: "21px", textAlign: "center", textWrap: "balance" }}>{large === null ? null : keyed(large) === null ? deed.stays : deed.words.gone}</span>}
            <div className={phone && two ? "row" : "col"} style={{ alignItems: "center", justifyContent: "center", gap: phone ? 6 : 14, flexWrap: "nowrap" }}>
              <span data-list-act="" onClickCapture={press} style={{ display: "inline-flex" }}>
                <ActionButton pays actionKey={up === undefined ? null : keyed(up)} {...(up === undefined ? { tip: first } : {})} control={TAKE_OUT.take} style={{ display: "inline-flex", alignItems: "center", gap: 10, whiteSpace: "nowrap", minHeight: phone ? 44 : 52, padding: phone ? "4px 6px" : undefined, ...(phone ? { gap: 5, fontSize: 14 } : {}), textTransform: "none" }}><span className="display">{deed.words.take}</span>{deed.price}</ActionButton>
              </span>
              {props.back}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

type Rowed = { readonly line: Line; readonly z: (typeof SIZES)["desk" | "phone"]; readonly px: (n: number) => number; readonly narrow: boolean; readonly act: Deed["why"] | undefined; readonly takes: boolean; readonly shown: boolean; readonly picked: boolean; readonly drawn: boolean; readonly stays: string | null; readonly onPoint: () => void; readonly onPick: () => void };
function Row({ line, z, px, narrow, act, takes, shown, picked, drawn, stays, onPoint, onPick }: Rowed) {
  const face = faceOf(line.id, line.level, uidOf(line.uid), useAdds()), uid = uidOf(line.uid), can = act === undefined || takes;
  const tip = useTip({ title: face.title, line: face.text }, { page: `c:${line.id}`, hovers: false, focusOpens: false });
  // One column for what it costs, one for its name, and one for what it does.
  const laid = { display: "grid", gridTemplateColumns: narrow ? "30px minmax(0, 1fr)" : `30px minmax(0, ${z.name * 12}px) minmax(0, 1fr)`, alignItems: "center", columnGap: 10, width: "100%", boxSizing: "border-box", padding: "3px 8px" } as const;
  if (line.crossed) return <div data-crossed={line.id} aria-label={`Crossed off: ${face.title}`} style={{ ...laid, minHeight: z.row * 0.7 }}><span /><Name line={line} size={px(z.name)} struck="all" />{!narrow && <span />}</div>;
  return (
    <span data-list-card="" onPointerMove={(e) => void (e.pointerType === "mouse" && (e.movementX !== 0 || e.movementY !== 0) && !shown && onPoint())} onFocus={onPoint} style={{ display: "block" }}>
      <UiButton
        control={act !== undefined && takes ? LISTS.pick(uid) : `${LISTS.reads}${uid}`} selected={picked} tip={tip} attrs={{ [TAP_WHOLE]: "", ...(can ? {} : { "data-stays-in": "" }) }}
        label={`${act !== undefined && takes ? "Pick" : "Read"} ${face.title}${line.n > 1 ? `, ${line.n} of them` : ""}. ${face.text}${can || stays === null ? "" : ` ${stays}`}`}
        onClick={onPick}
        style={{ ...bare, ...laid, outlineOffset: -4, minHeight: z.row, borderRadius: 0, color: INK.pencil, background: picked ? INK.paper : shown ? INK.listed : "transparent", opacity: can ? 1 : 0.55, boxShadow: picked ? `inset 0 0 0 3px ${INK.red}` : "none" }}
      >
        <span className="card-cost display" style={{ width: 26, height: 26, fontSize: 16 }}>{face.cost}</span>
        <Name line={line} size={px(z.name)} under={picked && act === "upgrade" ? "one" : line.level > 0} struck={picked && act === "remove" ? "one" : undefined} drawn={drawn ? act : undefined} within={{ w: z.name * 12, h: z.row - 6 }} />
        <span className="card-text" data-words="rules" style={{ gridColumn: narrow ? 2 : undefined, fontFamily: "var(--font-body)", fontSize: px(z.words), lineHeight: 1.2 }}>{/* Marked, they say what they mean here too, and not on the large card alone (a player at a desk, 2026-12-29). */}{line.rests === true && <b style={{ background: INK.pencil, color: INK.list, borderRadius: 3, padding: "1px 6px", marginRight: 7, whiteSpace: "nowrap", fontSize: "0.86em" }}>{OFF_NEXT}</b>}<RulesText text={face.text} size={px(z.words)} tips={!narrow} /></span>
      </UiButton>
    </span>
  );
}

/** A line of the foot: pointed at, it says what its card does. */
function FootLine({ line: l, h, size }: { readonly line: Line; readonly h: number; readonly size: number }) {
  const face = faceOf(l.id, l.level, 0, useAdds()), tip = useTip({ title: titled(l.id, l.level), line: face.text }, { page: `c:${l.id}`, focusable: false });
  return <span {...tip} style={{ flex: "none", height: h, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}><Name line={l} size={size} struck={l.crossed ? "all" : undefined} under={l.level > 0} /></span>;
}
/**
 * The foot of the list, `h` high: its last lines, and the place for the next one. `next`: the card that would be written there. The lines
 * over them are scrolled to, or pressed for: whoever chose a card had to open the list to see what he has (a player at a desk, 2026-12-29).
 */
export function Foot(props: { readonly deck: readonly CardInDeck[]; readonly crossed: readonly CardInDeck[]; readonly next: { readonly id: string; readonly level: number } | null; readonly large: boolean; /** A card is carried: whether it would be written if it were let go now. */ readonly takes?: boolean | undefined; readonly at?: Ref<HTMLDivElement> } & Size) {
  const size = props.large ? 22 : 19, lines = linesOf(props.deck, props.crossed), holds = (row: number): number => Math.max(1, Math.floor((props.h - size * 2.1 - 26) / row) - 1);
  // Closer together before one of them is left out.
  const row = size * (lines.length > holds(size * 1.5) ? 1.22 : 1.5), room = holds(row);
  const over = lines.length > room, scroll = useRef<HTMLDivElement>(null), [top, setTop] = useState<number | null>(null);
  // What does not fit is counted over the lines that do: so many of them stand over the first one seen, or under the last.
  const seen = room - 1, above = !over ? 0 : top === null ? lines.length - seen : Math.min(lines.length - seen, Math.round(top / row)), sized = (l: Pick<Line, "id" | "level">): number => Math.min(size, (props.w - 40) / (titled(l.id, l.level).length * 0.54));
  const cards = (of: readonly Line[]): number => of.reduce((n, l) => n + (l.crossed ? 0 : l.n), 0), hidden = above > 0 ? `${cards(lines.slice(0, above))} more above` : `${cards(lines.slice(seen))} more below`;
  // A new line is written at the foot, so that is what one sees of it at first.
  useLayoutEffect(() => { if (over && scroll.current !== null) scroll.current.scrollTop = scroll.current.scrollHeight; }, [lines.length, over]);
  const goes = (): void => scroll.current?.scrollTo({ top: above > 0 ? 0 : scroll.current.scrollHeight, behavior: "smooth" });
  return (
    <div ref={props.at} data-region="list-foot" data-drop="list" className="col" style={{ ...SHEET, ...(props.takes === undefined ? {} : { boxShadow: `0 0 0 ${props.takes ? 6 : 3}px ${props.takes ? "var(--hot)" : INK.paper}` }), flex: "none", width: props.w, height: props.h, padding: "8px 14px", gap: 6, alignItems: "stretch", overflow: "hidden" }}>
      <Head size={Math.round(size * 1.15)} />
      <div className="col" style={{ gap: 0, alignItems: "stretch" }}>
        {over && <UiButton control="list-more" onClick={goes} style={{ ...bare, height: row, padding: 0, justifyContent: "flex-start", background: "transparent", fontFamily: HAND, fontWeight: 400, fontSize: size * 0.85, color: PEN.first, textDecoration: "underline 1px", textUnderlineOffset: 3 }}>{hidden}</UiButton>}
        <div ref={scroll} onScroll={(e) => setTop(e.currentTarget.scrollTop)} className="col" style={{ gap: 0, alignItems: "stretch", ...(over ? { height: seen * row, overflowY: "auto", scrollbarWidth: "none", touchAction: "pan-y" } : {}) }}>
          {lines.map((l) => <FootLine key={`${l.uid}${l.crossed}`} line={l} h={row} size={sized(l)} />)}
        </div>
        <span data-next-line={props.next?.id ?? ""} style={{ height: row, whiteSpace: "nowrap", borderBottom: `2px solid ${PEN.later}`, background: INK.listed }}>{props.next !== null && <Name line={{ ...props.next, n: 1, pen: "later" }} size={sized(props.next)} under={props.next.level > 0} />}</span>
      </div>
    </div>
  );
}
