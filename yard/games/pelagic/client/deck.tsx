// Her deck between fights: she owns every card she takes, and the player chooses which go down with her (mechanics/fall/home.ts).
// The words of it, the order her cards stand in everywhere, who is hunted next, her plain sources, and `WentNote`. The page
// where they are moved is going.tsx.
//
// `WentNote` is the word by her cards at the foot of the line, or on a phone at the page's foot, after a card is taken: which card stays home for it, with one tap to put it
// back, and which came back as an act asks for more cards. It covers no stop and holds nothing up: it goes as she
// travels on.

import type { CSSProperties } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CardFaceView, CardView, MapView } from "../../../packages/core/src/index.ts";
import type { DesignBox, Send } from "../../../packages/shell/src/game.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { KIT } from "../content/keys.ts";
import { sourcesLeaving, sourcesWith } from "../mechanics/fall/button.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { needsSaid } from "../mechanics/fall/home.ts";
import { bodyWord } from "../mechanics/fall/observe.ts";
import { KIT_FIXED, type KitPiece, kitName } from "../mechanics/fall/run.ts";
import { COLOUR_WORD } from "../mechanics/types.ts";
import { faceOf, glyphOfCard, headOf } from "./cards.tsx";
import { Bank } from "./bank.tsx";
import { GANG_DRAWER } from "./drawers.ts";
import { byHerCards } from "./frame.ts";
import { called } from "./meant.ts";
import { STAYED } from "./run-said.ts";
import type { Model, PgObs, Shape } from "./shape.tsx";
import { ART, moveKey, pageObs } from "./shape.tsx";

/** "Nip", "Nip and Scraps", "Nip, Scraps and Whisk". */
const listed = (names: readonly string[], last = "and"): string => (names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} ${last} ${names.at(-1)}`);

/** Every word the deck's page says, and the note by her cards. */
export const DECK_WORDS = {
  home: "Staying home",
  down: "Going down",
  /** Looked back at from the page a run ends on. */
  stayed: STAYED,
  went: "Went down",
  cards: (n: number) => (n === 1 ? "1 card" : `${n} cards`),
  /** The act's least, by how many go; and under the pointer what it counts and how many are over it. */
  needs: (act: number, least: number, down: number) => ({ title: `At least ${least}`, line: needsSaid(act, least, down) }),
  cast: (n: number) => (n === 0 ? "not cast yet" : n === 1 ? "cast once" : `cast ${n} times`),
  hunt: (marks: readonly string[]) => `Next fight: ${listed(marks, "or")}`,
  leave: (name: string) => `Leave ${name} home`,
  take: (name: string) => `Take ${name} down`,
  cannot: (name: string, act: number, least: number) => `${name} cannot stay: Act ${act} needs ${least} cards.`,
  always: (name: string) => `${name} always goes down.`,
  /** The same on the card itself, which has the name over it: one line, as the shortest of them has room for no more (a phone, 2026-12-28: the second was cut off). */
  stuck: { cannot: (act: number, least: number) => `Act ${act} needs ${least} cards.`, always: "Always goes down." },
  later: "Not here.",
  stays: (names: readonly string[]) => `${listed(names)} ${names.length === 1 ? "stays" : "stay"} home`,
  back: (names: readonly string[], act: number, least: number) => `You need ${least} cards in Act ${act}, so ${listed(names)} ${names.length === 1 ? "is" : "are"} back in your deck.`,
  /** Opens her cards, where she takes another in its place. */
  choose: "CHOOSE",
  chooseTip: { title: "Choose for yourself", line: "Opens your cards: who goes down and who stays home." },
  /** Two of one kind in one line. */
  grew: (name: string, bodies: readonly string[]) => `${name} grew: now ${listed(bodies)}.`,
  /**
   * Who will stand with her in the last fight, beside their picture. Regression (two players, 2026-12-28): "The First Ones There will be beside you
   * against Carmine", and neither knew who they are, who he is, or what she had done for it.
   */
  come: (piece: KitPiece) => piece === KIT_FIXED ? "Carmine, the squid at the foot of the map, chased these off the whale. They will fight him with you." : `${kitName(game, piece)} will help you fight Carmine, the squid at the foot of the map.`,
  /** Asked as a card is taken (stays.tsx), under the picture of who came: a stranger read "Who stays home?" twice (2026-12-23), and another, asked with "instead of" alone, why so few were offered and once a Wreckfish only (2026-12-24): those she took on the way are not asked. A third could not tell whether one must go (2026-12-27). And one kind of those who may, `n` of them going down. */
  insteadOf: ["for one you began", "with, if you like"],
  /** The rest of those who may stay home, where a low window has no room for them all. */
  more: "More",
  kind: (name: string, n: number) => (n === 1 ? name : `${name} ×${n}`),
  putBack: "PUT BACK",
  putBackTip: (name: string) => ({ title: `Take ${name} down`, line: "It goes down with the rest." }),
} as const;

/**
 * Who is hunted next, in the map's own words: the marks of the nearest fights the ways open now lead to. None where the
 * map tells none (a boss has none).
 */
export function huntsAhead(map: Pick<MapView, "at" | "next" | "stops" | "paths"> | undefined): readonly string[] {
  if (map === undefined) return [];
  const on = (ids: readonly string[]): string[] => [...new Set(map.paths.flatMap(([from, to]) => (ids.includes(from) ? [to] : [])))];
  for (let row: readonly string[] = map.next.length > 0 ? map.next : map.at === null ? [] : on([map.at]); row.length > 0; row = on(row)) {
    const marks = map.stops.flatMap((s) => (row.includes(s.id) ? (s.marks ?? []) : []));
    if (marks.length > 0) return [...new Set(marks)];
  }
  return [];
}

/** What a card costs in all, the order its row is drawn in; a source and a card that is neither come last. */
const costOf = (c: CardView): number => {
  const cost = headOf(c.card, c.tier)?.cost;
  return cost == null ? 99 : cost.generic + Object.values(cost.pips).reduce((n, x) => n + (x ?? 0), 0);
};
export const inOrder = (a: CardView, b: CardView): number => costOf(a) - costOf(b) || a.name.localeCompare(b.name) || (a.uid as number) - (b.uid as number);

/** How long a plain source is seen to come or to go, in ms. */
const FOLLOWS = 700;
/**
 * Her plain sources, one mark each in the order of the colours: one that comes in as the deck changes is seen to come, and one that goes to go, or a card
 * sent home took a Glow source with it and nobody saw it (a stranger's run, 2026-12-23). A phone has a mark for each colour and how many.
 */
export function Sources(props: { readonly plain: readonly { readonly uid: number; readonly card: string | undefined }[]; readonly line: string; readonly why?: string; readonly phone: boolean }) {
  const { phone } = props;
  const tip = useTip({ title: props.line, line: props.why ?? "They follow your deck." });
  const opened = useRef(true);
  useEffect(() => void (opened.current = false), []);
  const size = phone ? 17 : 26;
  const order = ["glow", "drift", "heat"];
  const marks = props.plain.flatMap((s) => (s.card === undefined ? [] : [{ uid: s.uid, glyph: glyphOfCard(s.card) }])).sort((a, b) => order.indexOf(a.glyph) - order.indexOf(b.glyph) || a.uid - b.uid);
  type Mark = { readonly uid: number | string; readonly glyph: (typeof marks)[number]["glyph"]; readonly n: number | null };
  const now: readonly Mark[] = phone ? marks.filter((s, i) => marks[i - 1]?.glyph !== s.glyph).map((s) => ({ ...s, uid: s.glyph, n: marks.filter((x) => x.glyph === s.glyph).length })) : marks.map((s) => ({ ...s, n: null }));
  const was = useRef(now);
  const [gone, setGone] = useState<readonly Mark[]>([]);
  useLayoutEffect(() => {
    const left = was.current.filter((s) => !now.some((x) => x.glyph === s.glyph && (phone || x.uid === s.uid)));
    was.current = now;
    setGone((g) => (left.length === 0 && g.length === 0 ? g : left));
    if (left.length === 0) return;
    const t = setTimeout(() => setGone([]), FOLLOWS);
    return () => clearTimeout(t);
  }, [now.map((s) => `${s.uid} ${s.n}`).join()]);
  const shown = [...now.map((s) => ({ ...s, goes: false })), ...gone.map((s) => ({ ...s, goes: true }))].sort((a, b) => order.indexOf(a.glyph) - order.indexOf(b.glyph));
  return (
    <span {...tip} role="img" aria-label={props.line} data-words="sources" style={{ display: "inline-flex", alignItems: "center", gap: phone ? 5 : 3, minHeight: size + 4 }}>
      <style>{"@keyframes pg-come{from{opacity:0;scale:.3}50%{scale:1.45}}@keyframes pg-go{30%{opacity:1;scale:1.45}75%{opacity:0;translate:0 18px;max-width:40px}to{opacity:0;translate:0 18px;max-width:0}}"}</style>
      {shown.map((s) => (
        <span key={`${s.uid} ${s.n}`} data-goes={s.goes ? "" : undefined} style={{ display: "inline-flex", alignItems: "center", gap: 2, ...(s.goes ? { animation: `pg-go ${FOLLOWS}ms forwards` } : opened.current ? {} : { animation: `pg-come ${FOLLOWS}ms` }) }}>
          <Glyph name={s.glyph} size={size} />
          {s.n !== null && <span style={{ fontSize: 14 }}>{s.n}</span>}
        </span>
      ))}
    </span>
  );
}

/**
 * The sources that would come into her deck with a card offered, of a colour she has none of yet. (A stranger's run,
 * 2026-12-23: two of three cards asked for Heat, "I do not know if I can ever get a Heat source", and all three were passed.)
 * With a special source, the plain one that leaves for it, as less than none. (A careful reader's run, 2026-12-25: King Tide
 * was taken, and only the log said afterwards that a Drift Source was gone.)
 */
export function comesWith(o: PgObs | null, face: Pick<CardFaceView, "card" | "tier">): ReturnType<typeof sourcesWith> {
  if (o === null || o.deck === null) return [];
  const home = new Set(o.deck.cards.flatMap((c) => (c.home ? [c.uid] : [])));
  const deck = o.run.deck.filter((c) => !home.has(c.uid as number));
  return [...sourcesWith(game, deck, face), ...sourcesLeaving(game, deck, face).map(({ colour, n }) => ({ colour, n: -n }))];
}
export const comesSaid = (all: ReturnType<typeof comesWith>): string =>
  all.map(({ colour, n }) => n < 0 ? `${n === -1 ? `A plain ${COLOUR_WORD[colour]} source leaves` : `${-n} plain ${COLOUR_WORD[colour]} sources leave`} your deck for this one.` : `${COLOUR_WORD[colour]}: You have no source of it yet. ${n === 1 ? "One comes" : `${n} come`} into your deck with this card.`).join("\n");

/** By the price of a card offered: how many sources come with it, or leave for it. */
export function ComesWith(props: { readonly all: ReturnType<typeof comesWith>; readonly size: number }) {
  const { size } = props;
  return props.all.length === 0 ? null : (
    <span data-comes-with={props.all.map((x) => `${x.colour}:${x.n}`).join()} className="ink display" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "2px 7px 2px 9px", borderRadius: 99, border: "1.6px solid var(--line)", fontSize: Math.round(size * 0.8), fontWeight: 800, lineHeight: 1, whiteSpace: "nowrap" }}>
      {props.all.map(({ colour, n }) => <span key={colour} style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>{n < 0 ? "\u2212" : "+"}{Math.abs(n)}<Glyph name={colour} size={size} /></span>)}
    </span>
  );
}

/** On a card offered for practice: that it stays home, so what is paid for it goes down with nobody. */
export function StaysHome(props: { readonly uid: number }) {
  const o = pageObs(useSnap().model as Model);
  if (o?.deck?.cards.some((c) => c.uid === props.uid && c.home) !== true) return null;
  return (
    <span style={{ position: "relative", zIndex: 3, width: 0, marginLeft: -4, alignSelf: "flex-end" }}>
      <span className="ink" style={{ position: "absolute", left: -12, bottom: -14, transform: "translateX(-50%)", padding: "2px 8px", border: "var(--stroke-hair) solid var(--line)", fontSize: 16, whiteSpace: "nowrap" }}>
        {DECK_WORDS.home}
      </span>
    </span>
  );
}

// ---- the note under the bar -----------------------------------------------------------------------------------------------------

/** How long a card taken is on its way to the deck, in ms (homing.tsx): the note comes after it. */
const ON_ITS_WAY = 820;
/** How large its words are on a desk: nothing one has to read is under 16 px at the owner's size. */
const NOTE_WORDS = 18;
/** How high the bank it lies on is with one line on it, and how much each more adds on a desk. */
const NOTE_HIGH = { desk: 60, phone: 72 } as const;
const NOTE_MORE = 42;
/** A line of words alone is no higher than its letters: two of them lie under the cards a won hunt offers, not over what those say. */
const NOTE_LINE = 24;

type Said = { readonly out: readonly CardView[]; readonly back: readonly CardView[]; /** Those of one name, and how big each is now. */ readonly grew: readonly (readonly [name: string, bodies: readonly string[]])[]; readonly come: readonly KitPiece[] };
/** What the note says now: who stays home for a card, who came back, who grew and who joined for the last fight; null with nothing to say, or while she is asked who stays, for whoever may stands there then (stays.tsx).
 * On a phone it waits till the reward is taken: it lay over the words of the cards laid out and over PASS (by hand, 2026-12-27). */
export function wentOf(m: Model, phone: boolean): Said | null {
  const o = pageObs(m);
  if (o === null || o.deck === null || o.screen.view === "encounter" || (phone && o.screen.view === "reward") || o.deck.asks.length > 0) return null;
  const mine = (uids: readonly number[] = []): CardView[] => uids.flatMap((uid) => o.run.deck.find((c) => c.uid === uid) ?? []);
  const grew = new Map<string, string[]>();
  for (const c of mine(m.local.went?.grew)) {
    const body = faceOf(c, c.uid).head?.body;
    if (body != null) grew.set(called(c), [...(grew.get(called(c)) ?? []), bodyWord(body)]);
  }
  const went = { out: mine(o.deck.sent), back: mine(m.local.went?.back), grew: [...grew], come: KIT.filter((k) => m.local.went?.come?.includes(kitName(game, k))) };
  return went.out.length + went.back.length + went.grew.length + went.come.length === 0 ? null : went;
}

/** How high the bank under it is; on a phone's map, which is the only page of a phone's with nothing at its foot. */
export function noteHigh(m: Model, phone: boolean): number {
  const went = wentOf(m, phone);
  if (went === null) return 0;
  if (phone) return NOTE_HIGH.phone;
  // Who comes takes two lines, beside their picture.
  const { out, back, grew, come } = went, lines = Math.min(1, back.length) + 2 * come.length + grew.length;
  return NOTE_HIGH.desk + (out.length > 0 ? NOTE_MORE * (out.length - 1) + (NOTE_LINE + 4) * lines : NOTE_LINE * Math.max(0, lines - 2));
}

/**
 * The word of it, in one line, on a bank of the hand's sand (bank.tsx) at the page's foot: on a desk by her cards at the foot
 * of the line, on a phone at the right, and at a stop over LEAVE.
 */
export function WentNote(props: { readonly m: Model; readonly send: Send<Shape>; readonly box: DesignBox }) {
  const o = pageObs(props.m);
  const choose = useTip(DECK_WORDS.chooseTip);
  const phone = props.box.form === "phone";
  const went = wentOf(props.m, phone);
  if (o === null || went === null) return null;
  const { out, back, grew, come } = went;
  const map = o.screen.view === "board";
  const { speed, motion } = props.m.shell.settings;
  const after = (props.m.local.brought?.cards.length ?? 0) > 0 && levelOf(motion) !== "off" ? ON_ITS_WAY * speedFactor[speed] : 250;
  const lines = Math.min(1, back.length) + 2 * come.length + grew.length;
  // LEAVE stands under it.
  const under = phone && !map ? PHONE.tap + PHONE.gap : 0;
  const high = noteHigh(props.m, phone) + (phone ? under - (map ? 0 : 14) : 0);
  const wide = !phone ? 520 : map ? props.box.size.w + 80 : 480;
  const place: CSSProperties = phone ? { right: map ? -80 : -40, padding: `${map ? 16 : 10}px ${(map ? 80 : 40) + PHONE.edge}px 0 70px`, justifyContent: "flex-end" } : map ? { left: 0, padding: `10px 90px 0 ${byHerCards("board").left + 14}px` } : { left: byHerCards(o.screen.view).left - 26, padding: `${lines > 1 && out.length === 0 ? 6 : 10}px 90px 0 70px` };
  const word: CSSProperties = { fontSize: phone ? 16 : NOTE_WORDS, lineHeight: 1.25, whiteSpace: phone ? "normal" : "nowrap" };
  const uids = (cards: readonly CardView[]): string => cards.map((c) => c.uid).join(" ");
  return (
    <div key={`${uids(out)}:${uids(back)}:${grew.join()}:${come.join()}`} role="status" data-region="went" style={{ position: "absolute", bottom: 0, height: high, minWidth: wide, boxSizing: "border-box", zIndex: 4, display: "flex", flexDirection: phone ? "row" : "column", alignItems: phone ? "flex-start" : "stretch", gap: phone ? 12 : out.length > 0 ? 4 : 1, color: "var(--ink)", fontFamily: "var(--font-display)", pointerEvents: "none", animation: `pg-bank .36s cubic-bezier(.2,.8,.3,1) ${after}ms backwards`, ...place }}>
      <style>{"@keyframes pg-bank{from{transform:translateY(110%)}}@keyframes pg-swim{from{translate:-110% 0;opacity:0}}"}</style>
      <Bank o={o} w={wide} h={high} open={map} />
      {back.length > 0 && (
        <div style={{ display: "flex", gap: 16, alignItems: "center", pointerEvents: "auto" }}>
          <span style={word}>{DECK_WORDS.back(back.map(called), props.m.local.went!.act, props.m.local.went!.least)}</span>
          {/* Two players, 2026-12-27: the game had picked who comes back. */}
          {o.deck!.cards.some((c) => c.home && c.stands === "counts") && (
            <UiButton control="choose-back" tip={choose} onClick={() => props.send({ kind: "drawer", open: GANG_DRAWER })} style={{ flex: "none", minHeight: phone ? PHONE.tap : 36, padding: "0 14px", fontSize: phone ? 16 : NOTE_WORDS }}>
              {DECK_WORDS.choose}
            </UiButton>
          )}
        </div>
      )}
      {grew.map(([name, bodies]) => <span key={name} style={word}>{DECK_WORDS.grew(name, bodies)}</span>)}
      {come.map((piece) => (
        <span key={piece} style={{ ...word, display: "flex", alignItems: "center", gap: 10, ...(phone ? {} : { whiteSpace: "normal", maxWidth: 500, lineHeight: 1.2 }) }}>
          <span aria-hidden="true" style={{ flex: "none", padding: "2px 5px", borderRadius: 10, background: "color-mix(in srgb, var(--ink) 80%, transparent)" }}><Art artKey={ART.crew(idOf(piece))} w={52} h={36} fit="contain" /></span>
          {DECK_WORDS.come(piece)}
        </span>
      ))}
      {out.map((c) => (
        <OneOut key={c.uid} c={c} phone={phone} after={after} />
      ))}
    </div>
  );
}

/** One card that stays home: its picture swimming in, its name, and PUT BACK. */
function OneOut(props: { readonly c: CardView; readonly phone: boolean; readonly after: number }) {
  const { c, phone, after } = props;
  const tip = useTip(DECK_WORDS.putBackTip(called(c)));
  const pic = { w: 46, h: 32 };
  return (
    <div style={{ display: "flex", gap: 16, alignItems: "center", justifyContent: "space-between", minHeight: 38, pointerEvents: "auto" }}>
      <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span aria-hidden="true" style={{ flex: "none", ...{ width: pic.w, height: pic.h }, borderRadius: 4, overflow: "hidden" }}>
          <span style={{ display: "block", animation: `pg-swim .7s ease-out ${after + 150}ms backwards` }}>
            <Art artKey={ART.card(c.card)} w={pic.w} h={pic.h} fit="cover" />
          </span>
        </span>
        <span style={{ fontSize: NOTE_WORDS, lineHeight: 1.25, whiteSpace: "nowrap" }}>{DECK_WORDS.stays([called(c)])}</span>
      </span>
      <ActionButton actionKey={moveKey(c.uid, "down")} tip={tip} control="put-back" style={{ minHeight: phone ? PHONE.tap : 36, padding: "0 14px", fontSize: phone ? 16 : NOTE_WORDS }}>
        {DECK_WORDS.putBack}
      </ActionButton>
    </div>
  );
}
