// The bunk's page (2026-12-22): a night in a shelter on the way, spent one way. While the night is still to spend the page holds its
// choices side by side, each showing what it gives before it is pressed: sleep, with Wren's health as it would stand; any
// card raised a tier at the forge for no ore; a card burned. The two that take a card open their list over the page
// (as the trader's removal does, LN539), with a way back with the night unspent: the forge's with the card under the
// pointer drawn large beside it, as it is and raised; the fire's as every card taken out of the deck is (takeout.tsx).
// Then the page says what the night did, over the ways on. The bunk stands open behind it, on the act's own ground
// (skin/bunkhouse.ts), and each choice is one of its rooms; the forge that takes ore stays open at the right, as on every
// page between fights.
//
// 2026-12-23, asked for (of both games): "no line that is not needed to play; a first gift, a shop, a rest is a place and
// not a person". Nobody stands here and no word names anybody: a bed, a forge still hot, a fire, and what each does.
//
// What a night does is the engine's (content/map.ts `bunk`, mechanics/course/bunk.ts). The phone's page is
// phone/views.tsx `PhoneRest`, drawn from the same parts.

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { useMemo, useRef, useState } from "react";
import type { CardView } from "../../../packages/core/src/index.ts";
import { cardLabel } from "../../../packages/core/src/index.ts";
import type { ActionKey, Size, ViewProps } from "../../../packages/shell/src/game.ts";
import { WAY_BACK, saysAttrs } from "../../../packages/shell/src/page.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { listArrows } from "../../../packages/shell/src/ui/CardList.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Nugget, seamMetal } from "./bar.tsx";
import { Card, Together } from "./card.tsx";
import { swallowAgain, useOpenedByPress } from "../../../packages/shell/src/ui/click.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { TAP_WHOLE, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { cardPage } from "../../../packages/shell/src/wiki/pages.ts";
import { useSignPx } from "./sign-px.ts";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { NIGHT_ACT, burnsWith } from "../mechanics/course/bunk.ts";
import { besideHer, hersIn } from "./frame/herself.tsx";
import type { Hers } from "./frame/herself.tsx";
import { OverPage } from "./frame/over.tsx";
import { WALL, overBelt } from "./frame/room.ts";
import { useStillHere } from "./gave.tsx";
import { WaysOn, placeOfAct } from "./grid.tsx";
import { LISTED, Strip, markedNew, useListed } from "./listed.tsx";
import { Peekable, nextFace } from "./peek.tsx";
import type { DelveObs, Model, Msg, Night, NightWork, Shape, Spent } from "./shape.tsx";
import { CONTROL, HERO, VALUE } from "./shape.tsx";
import { ALIKE_H, NIGHT_CHOICE } from "./phone/pages.tsx";
import type { NightRooms } from "./phone/pages.tsx";
import { cardFrame } from "./skin.tsx";
import { EAVES, roofsAt } from "./skin/bunkhouse.ts";
import type { Rooms } from "./skin/bunkhouse.ts";
import { NO_SLAB } from "./shelves.ts";
import { PlankSign } from "./plank.tsx";
import { hammer } from "./skin/cards.ts";
import { Bunkhouse, useNightAhead } from "./skin/theatre.tsx";
import { GOES, Morning, NightPasses, ON_LEDGE, mended, raisedIn, rises } from "./nightfall.tsx";
import { useReplayed } from "./replayed.ts";
import { raisesFrom } from "../mechanics/course/forge.ts";
import { NEVER_RAISED, neverRaised, numberWord, raiseName } from "../mechanics/course/words.ts";
import { faceOf, playedGame, raisedTier } from "./table.tsx";
import { Alike, DeckOut, eachForFire } from "./takeout.tsx";
import type { Faced } from "./table.tsx";
import { Forge } from "./forge.tsx";
import { CARD, CARD_BUTTON, Gain, GoneCard, Leftover, ON_SLAB, PAD, Page, RUN_SLAB, SmallCard, forgeTop, pageObs, runForge, runParts } from "./views.tsx";
import { laidAs } from "./wide.ts";

type Props = ViewProps<Shape>;

// ---- what the night offers ------------------------------------------------------------------------------------------

/** A card one of the nights takes: its act, the card, and how many just like it the deck holds; for the fire, how many go, and which (`goes`). */
export type NightCard = { readonly key: ActionKey; readonly card: CardView; readonly alike: number; readonly goes?: readonly number[] };

/** A card the forge could raise in the night, and the tier and words it would have. */
export type RaisedCard = NightCard & { readonly to: { readonly tier: number; readonly text: string } };

/** A card the forge can't raise tonight, and why: in the few words drawn on it, and in its tooltip's line. */
export type KeptCard = { readonly card: CardView; readonly alike: number; readonly why: string; readonly line: string };

/** The bunk's choices while its night is still to spend: the sleep and the health it gives back, each other night's cards, and those the forge can't raise. */
export type Nights = { readonly sleep: ActionKey; readonly heals: number; readonly cards: { readonly sit: readonly RaisedCard[]; readonly burn: readonly NightCard[] }; readonly kept: readonly KeptCard[] };

/** The choices open at the bunk, or null anywhere else and once the night is spent. */
export function nightsAt(o: DelveObs | null): Nights | null {
  if (o === null || o.inner.screen.view !== "board") return null;
  const inner = o.legal.flatMap((l) => (l.action.t === "inner" ? [{ key: l.key, a: l.action.action }] : []));
  const sleep = inner.find((x) => x.a.t === "offDuty" && x.a.what === "rest");
  if (sleep === undefined) return null;
  const { deck } = o.inner.run;
  const hub = o.inner.screen.hub ?? [];
  const alike = (card: CardView): number => deck.filter((c) => c.card === card.card && c.tier === card.tier).length;
  const cards = (work: NightWork): readonly NightCard[] =>
    inner.flatMap(({ key, a }) => {
      const [, on, uid] = (a.t === "mech" ? NIGHT_ACT.exec(a.payload) : null) ?? [];
      const card = on === work ? deck.find((c) => String(c.uid) === uid) : undefined;
      return card === undefined ? [] : [{ key, card, alike: alike(card) }];
    });
  const raised = (n: NightCard): RaisedCard => {
    const offer = hub.find((h) => (h.key as string) === (n.key as string));
    return { ...n, to: { tier: raisedTier(n.card, o.inner), text: offer?.gives ?? "" } };
  };
  const sit = cards("sit").map(raised);
  const burn = cards("burn").map((n) => {
    const goes = burnsWith(playedGame(o.inner), deck, n.card.uid) as readonly unknown[] as readonly number[];
    return { ...n, alike: goes.length, goes };
  });
  const kind = (c: CardView): string => `${c.card}:${c.tier}`;
  const listed = new Set(sit.map((n) => kind(n.card)));
  const kept = deck.flatMap((card) => (listed.has(kind(card)) ? [] : (listed.add(kind(card)), [{ card, alike: alike(card), ...staysAs(card, o) }])));
  return { sleep: sleep.key, heals: o.inner.screen.restHeals, cards: { sit, burn }, kept: KEPT.flatMap((why) => kept.filter((k) => k.why === why)) };
}

/** Why the forge can't raise a card tonight, as the card says it, in the order the list shows them: those a later act raises first. */
const KEPT = ["No higher in this act", "As high as it goes", "The forge can't raise it"] as const;

/** Which of them holds for a card it can't raise, and its tooltip's line. */
function staysAs(c: CardView, o: DelveObs): { readonly why: (typeof KEPT)[number]; readonly line: string } {
  const g = playedGame(o.inner);
  if (g.content.cards[c.card]?.type === "junk" || neverRaised(g, c.card)) return { why: KEPT[2], line: NEVER_RAISED };
  const now = `It is level ${c.tier} now`;
  return raisesFrom(g, c.card, c.tier).length === 0 ? { why: KEPT[1], line: `${now}, and it goes no higher.` } : { why: KEPT[0], line: `${now}, and it goes no higher in this act.` };
}

/** Whether the run stands at the bunk with its night still to spend. */
export const atBunk = (o: DelveObs | null): boolean => nightsAt(o) !== null;

/** Every key the bunk's choices take, for the page to draw no plain button for. */
export const nightKeys = (n: Nights | null): readonly ActionKey[] => (n === null ? [] : [n.sleep, ...n.cards.sit.map((c) => c.key), ...n.cards.burn.map((c) => c.key)]);

// ---- its words ------------------------------------------------------------------------------------------------------

/** The three choices, as they are read out. */
const NIGHT_LINE = "One night. Pick one.";

/** Each choice by its name; what it gives stands under it in signs (`Gives`), and in words under the pointer. */
export const NIGHT_TITLES = { sleep: "Sleep", sit: "Raise a card", burn: "Burn a card" } as const satisfies Readonly<Record<"sleep" | NightWork, string>>;

/** What a night asleep gives back, as its choice's tooltip says it. */
export const sleepLine = (heals: number): string => (heals > 0 ? `You get back ${heals} health. The night is over then, with no card raised or burned.` : "You're at full health, so sleep gives nothing back.");

/** What a night on a card does and costs, as its choice's tooltip says it; why it cannot be spent so, where no card can take it. */
export function workLine(work: NightWork, o: DelveObs, cards: number): string {
  if (work === "burn") return cards > 0 ? "Pick a card. Every copy of it at its level burns. You get no sleep." : "No card in your deck can burn.";
  const top = forgeTop(o.inner);
  const g = playedGame(o.inner);
  const never = [...new Set(o.inner.run.deck.filter((c) => neverRaised(g, c.card)).map((c) => c.name))];
  const not = never.length === 0 ? "" : ` The forge can't raise ${never.join(" or ")}.`;
  return cards > 0 ? `Pick a card below level ${top}. It goes up a level, for no ore. You get no sleep.${not}` : `No card in your deck can go higher here.${not}`;
}

/** What the sign over the list of cards to raise says. */
export const LIST_SAYS = { title: "The forge", line: "Pick the card you raise. It goes up a level, for no ore." } as const;

/** A listed card's tooltip: what a press does to it. */
export const pickWords = ({ card: c, to }: RaisedCard): { readonly title: string; readonly line: string } => ({ title: raiseName(c.name, to.tier), line: "It costs no ore. You get no sleep." });

/** What a night spent on a card did, once it is done; `n`: how many copies burned. */
export const spentWords = (work: NightWork, c: CardView, n = 1): string => (work === "sit" ? `You raised ${c.name} to level ${c.tier}.` : n > 1 ? `You burned ${numberWord(n)} copies of ${cardLabel(c)}.` : `You burned ${cardLabel(c)}.`);

/** The messages that open a night's list, pick a card to raise, and shut a list with the night still to spend. */
export const openNight = (work: NightWork): Msg => ({ t: "night", open: work });
export const pickNight = (uid: number): Msg => ({ t: "night", open: "sit", pick: uid });
/** The card picked to raise, or null while none is. */
export const pickedOf = (picks: readonly RaisedCard[], uid: number | null): RaisedCard | null => picks.find((p) => (p.card.uid as unknown as number) === uid) ?? null;
export const SHUT_NIGHT: Msg = { t: "night", open: null };

/** What Back does on a phone, where a picked card stands in the list's place: back to the list, then shut. No night is spent. */
export const phoneBack = (picked: boolean): Msg => (picked ? openNight("sit") : SHUT_NIGHT);

// ---- its parts, the desk's and the phone's ----------------------------------------------------------------------------

/** Wren's health now and after the sleep: the numbers, and the bar with the part she gets back drawn lighter. `runs`: she sleeps, and it goes up from the one to the other. */
export function HealthAfter(props: { readonly hp: number; readonly max: number; readonly heals: number; readonly height: number; readonly font: string; readonly runs?: boolean }) {
  const { hp, heals, runs = false } = props, most = useSignPx()(11.5);
  const count = useRef<HTMLSpanElement>(null);
  const full = useRef<HTMLSpanElement>(null);
  const max = Math.max(1, props.max);
  const share = (n: number): string => `${(100 * n) / max}%`;
  useReplayed(
    runs
      ? (t) => {
          const n = hp + heals * mended(t);
          count.current!.firstChild!.nodeValue = String(Math.round(n));
          full.current!.style.width = share(n);
        }
      : null,
  );
  return (
    <span className="col" data-health-after={String(hp + heals)} style={{ alignItems: "stretch", gap: 6, width: "100%" }}>
      <span className="display" style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 6, fontSize: props.font, lineHeight: 1.1, whiteSpace: "nowrap" }}>
        <span ref={count} {...(runs ? {} : { "data-value-of": valueField.hp(HERO) })}>{hp}</span>
        {heals > 0 && !runs && (
          <>
            <span aria-hidden="true">→</span>
            <span data-value-of={VALUE.afterHp(HERO)} style={{ color: "var(--hp-hero)" }}>
              {hp + heals}
            </span>
          </>
        )}
        <span data-value-of={valueField.maxHp(HERO)} style={{ fontSize: `max(${most}px, 0.62em)` }}>
          /{props.max}
        </span>
      </span>
      <span role="img" aria-label={heals > 0 ? `Health ${hp}, ${hp + heals} after a night's sleep, of ${props.max}` : `Health ${hp} of ${props.max}`} style={{ position: "relative", display: "block", height: props.height, border: "1.5px solid var(--ink)", borderRadius: 3, background: "var(--hp-trough)", overflow: "hidden" }}>
        <span ref={full} style={{ position: "absolute", left: 0, top: 0, bottom: 0, zIndex: 1, width: share(hp), background: "var(--hp-hero)" }} />
        {heals > 0 && <span data-heals={String(heals)} style={{ position: "absolute", left: share(hp), top: 0, bottom: 0, width: share(heals), background: "repeating-linear-gradient(135deg, var(--hp-hero) 0 5px, var(--paper) 5px 9px)", boxShadow: "inset 2px 0 0 var(--ink)" }} />}
      </span>
    </span>
  );
}

/** What a night on a card gives: a level for no ore, or a card and its copies out of the deck. */
function Gives(props: { readonly on: NightWork; readonly metal: number; readonly px: string }) {
  const { on, metal, px } = props, size = 22;
  return (
    <span className="display" data-night-gives={on} style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: px, lineHeight: 1.1, whiteSpace: "nowrap" }}>
      {on === "burn" ? <Glyph name="out" size={size} /> : <><Glyph name="tier" size={size} /><span>+1</span><Nugget metal={metal} size={size} style={{ marginLeft: 6 }} /><span>0</span></>}
    </span>
  );
}

/** One of the night's choices: its room in the bunk behind the page, and what it is and gives on a slab under it, the whole of it the button. Dark, its words dim, where no card can take it: why is under the pointer. */
function NightChoice(props: { readonly on: "sleep" | NightWork; readonly nights: Nights; readonly o: DelveObs; readonly rooms: NightRooms; readonly px: string; readonly runs: boolean; readonly send: Props["send"] }) {
  const { on, nights, o, rooms } = props;
  const run = o.inner.run;
  const cards = on === "sleep" ? 1 : nights.cards[on].length;
  const title = NIGHT_TITLES[on];
  const tip = useTip({ title, line: on === "sleep" ? sleepLine(nights.heals) : workLine(on, o, cards) });
  const look: CSSProperties = { ...CARD_BUTTON, width: rooms.w, height: rooms.h, display: "flex", flexDirection: "column", justifyContent: "flex-end", opacity: 1 };
  const inside: ReactNode = (
    <span className="col" style={{ ...ON_SLAB, height: rooms.words, flex: "none", alignItems: "center", justifyContent: "center", gap: rooms.w < NIGHT_CHOICE.narrow ? 4 : 6, padding: rooms.w < NIGHT_CHOICE.narrow ? 4 : "4px 10px", textAlign: "center", boxSizing: "border-box", width: "100%" }}>
      <span className="display" style={{ fontSize: props.px, lineHeight: 1.1, ...(cards === 0 ? { opacity: 0.55 } : {}) }}>
        {title}
      </span>
      {on === "sleep" ? (
        <HealthAfter hp={run.hp} max={run.maxHp} heals={nights.heals} height={rooms.words > 100 ? 14 : 10} font={props.px} runs={props.runs} />
      ) : (
        <span style={cards === 0 ? { opacity: 0.55 } : {}}><Gives on={on} metal={seamMetal(o)!} px={props.px} /></span>
      )}
    </span>
  );
  if (on === "sleep")
    return (
      <span data-night={on} {...(nights.heals > 0 ? saysAttrs({ what: "gains", of: valueField.hp(HERO), n: nights.heals, on: [nights.sleep as string] }) : {})}>
        <ActionButton actionKey={nights.sleep} tip={tip} style={look}>
          {inside}
        </ActionButton>
      </span>
    );
  return (
    <span data-night={on}>
      <UiButton control={CONTROL[on]} tip={tip} label={title} disabled={cards === 0} onClick={() => props.send({ kind: "local", msg: openNight(on) })} style={look}>
        {inside}
      </UiButton>
    </span>
  );
}

/** The night's choices, as their rooms stand from the left. */
const NIGHTS = ["sleep", "sit", "burn"] as const;

/** Those no card can be spent in, by their number. */
export const darkOf = (nights: Nights): readonly number[] => NIGHTS.flatMap((on, i) => (on !== "sleep" && nights.cards[on].length === 0 ? [i] : []));

/** The bunk behind a page `page` large, its rooms over the words of the choices (`Bunkhouse`'s shares). */
export const roomsOn = (page: Size, r: NightRooms): Rooms => ({ left: r.x / page.w, pitch: (r.w + r.gap) / page.w, foot: (page.h - r.y - r.h + r.words + 4) / page.h });

/** The bunk with its night still to spend, on the desk and on a phone: its three rooms, each its choice's button. One under the pointer or the keys burns up; one no card can use is dark. Once the night is spent it passes here (`passes`), and `lands` is where the page after has the card it raised. */
export function NightsOpen(props: { readonly nights: Nights; readonly model: Model; readonly o: DelveObs; readonly page: Size; readonly rooms: NightRooms; readonly hers: Hers; readonly lands: { readonly x: number; readonly y: number; readonly w: number }; readonly px: string; readonly send: Props["send"] }) {
  const { nights, model: m, o, page, rooms } = props;
  const passes = m.passes ?? null;
  const place = placeOfAct(o.inner.run.act);
  const shares = roomsOn(page, rooms);
  const [up, setUp] = useState<number | null>(null);
  const out = darkOf(nights);
  // As the night begins, only the forge or the fire she sits up at goes on burning up, where it did.
  const burning = up === null || out.includes(up) || (passes !== null && (passes === "sleep" || NIGHTS[up] !== passes)) ? null : up;
  useNightAhead(passes ?? m.night ?? "sleep", place, shares, page.w, page.h, out);
  const spent: Spent | null = m.spent ?? null;
  return (
    <>
      <Bunkhouse place={place} rooms={shares} out={out} up={burning} />
      {passes !== null && <NightPasses on={passes} place={place} page={page} rooms={shares} hers={props.hers} lands={props.lands} o={o} raises={raisedIn(nights.cards.sit, passes, spent?.on === "sit" ? spent.uid : null)} burns={spent?.on === "burn" ? spent : null} />}
      <div data-region="nights" role="group" aria-label={NIGHT_LINE}>
        {NIGHTS.map((on, i) => (
          // Only what rests on a room lights it, a mouse or the keys: a finger's press is over before the room is painted.
          <div key={on} onPointerEnter={(e) => e.pointerType === "mouse" && setUp(i)} onPointerLeave={() => setUp(null)} onFocus={(e) => e.target.matches(":focus-visible") && setUp(i)} onBlur={() => setUp(null)} style={{ position: "absolute", left: rooms.x + i * (rooms.w + rooms.gap), top: rooms.y, width: rooms.w, height: rooms.h, ...(passes === null ? {} : on === passes && on === "sleep" ? { pointerEvents: "none" } : GOES) }}>
            <NightChoice on={on} nights={nights} o={o} rooms={rooms} px={props.px} runs={passes === "sleep"} send={props.send} />
          </div>
        ))}
      </div>
    </>
  );
}

/** The second of two quick presses does nothing on what the first brought (the shell's `swallowAgain`), as in the deck opened for the fire. */
const once = (e: MouseEvent<HTMLElement>): void => {
  if (e.detail !== 0) swallowAgain({ x: e.clientX, y: e.clientY, at: e.timeStamp });
};

/** How a card of a night's list is drawn: whole on a desk (`LISTED`), and on a phone a strip so wide and at least so tall. */
export type AsListed = { readonly strip?: Size };
/** A listed card's place: a face's is its own size, a strip's as tall as its row. */
const LISTED_IN: CSSProperties = { position: "relative", display: "block", height: "100%" };

/**
 * What a card of a night's list says, held by its place and not by the card drawn there. It says all it does itself, so
 * none of it opens under a mouse that passes, over the rest of the list, nor has a word of it (2026-12-24: one lay over
 * three other cards); a right click or a finger's hold keeps them all. Regression (2026-12-25): the card had lost its
 * words' tooltips and kept its own, which lay over three others of the second row; a card opens none where what stands
 * round it has the words.
 */
function useNightCard(c: CardView, o: DelveObs) {
  const { face, said } = faceOf(c, c.uid as unknown as number, o.inner);
  return { face, tip: useListed(said, cardPage(face)) };
}

/** A card that can be raised, as it is now: a press picks it, as one picks a card for the fire, and spends nothing. */
export function NightPick(props: AsListed & { readonly pick: RaisedCard; readonly picked: boolean; readonly o: DelveObs; readonly send: Props["send"] }) {
  const { pick, strip } = props;
  const c = pick.card;
  const uid = c.uid as unknown as number;
  const words = pickWords(pick), { face, tip } = useNightCard(c, props.o);
  return (
    <span data-night-card={String(uid)} onClickCapture={once} style={{ ...LISTED_IN, ...cardFrame(c.tier) }}>
      <Peekable card={c} uid={uid} o={props.o.inner} {...(strip ?? LISTED)} grows={strip !== undefined} face={CARD} frame={false} note={{ title: words.title, line: `${words.line} It will read: ${pick.to.text}` }}>
        <UiButton control={TAKE_OUT.pick(uid)} tip={tip} label={`Pick ${cardLabel(c)}`} selected={props.picked} onClick={() => props.send({ kind: "local", msg: pickNight(uid) })} attrs={{ [TAP_WHOLE]: "" }} style={strip === undefined ? CARD_BUTTON : { ...CARD_BUTTON, display: "block", width: "100%", height: "100%" }}>
          {strip === undefined ? <Card face={face} {...LISTED} zone="sit" tips={false} kindWord={false} /> : <Strip card={c} o={props.o.inner} alike={pick.alike} />}
        </UiButton>
      </Peekable>
      {strip === undefined && <Alike n={pick.alike} hangs="under" />}
    </span>
  );
}

/**
 * A card the forge can't raise tonight, in the list after those it can: dim, with the reason over its picture. The coordinator,
 * 2026-12-23, from a first-time player's words: "cards that are already raised are not on it, and nothing says why or
 * whether they can go higher. Show them, greyed, with the reason on them". A press on it does nothing.
 */
export function NightKept(props: AsListed & { readonly kept: KeptCard; readonly o: DelveObs }) {
  const { strip } = props;
  const { card: c, alike, why, line } = props.kept;
  const uid = c.uid as unknown as number, { face, tip } = useNightCard(c, props.o);
  return (
    <span data-night-kept={String(uid)} style={{ ...LISTED_IN, ...cardFrame(c.tier) }}>
      <Peekable card={c} uid={uid} o={props.o.inner} {...(strip ?? LISTED)} grows={strip !== undefined} face={CARD} frame={false} note={{ title: cardLabel(c), line }}>
        <span {...tip} {...{ [TAP_WHOLE]: "" }} role="img" aria-label={`${cardLabel(c)}. ${line}`} style={LISTED_IN}>
          {strip !== undefined ? (
            <Strip card={c} o={props.o.inner} alike={alike} dim>
              <span data-words="rules" style={{ fontSize: asText(15), lineHeight: 1.2 }}>{why}</span>
            </Strip>
          ) : (
            <>
              <span style={{ display: "block", opacity: 0.6 }}>
                <Card face={face} {...LISTED} zone="kept" tips={false} kindWord={false} />
              </span>
              <span data-words="rules" style={{ position: "absolute", left: 6, right: 6, top: "36%", transform: "translateY(-50%)", padding: "3px 2px", background: "var(--paper)", color: "var(--on-paper)", border: "1.5px solid var(--ink)", borderRadius: 6, fontSize: 15, lineHeight: 1.2, textAlign: "center", textWrap: "balance", pointerEvents: "none" }}>
                {why}
              </span>
            </>
          )}
        </span>
      </Peekable>
      {strip === undefined && <Alike n={alike} hangs="under" />}
    </span>
  );
}

/** The room round a raise's card on its button, and the height of its name under it, in px. */
export const RAISE = { pad: 8, label: 30 } as const;

/**
 * The card picked to raise, as it would be, the whole of it the button that spends the night (the kit's
 * lead, 2026-12-22: one press on the list spent it, where the fire beside it asks for a second). `live` false: the raise
 * of a card only pointed at, in the same room and no button.
 */
export function RaiseIt(props: { readonly pick: RaisedCard; readonly live: boolean; readonly o: DelveObs; readonly size: Size }) {
  const { pick, o, size } = props;
  const uid = pick.card.uid as unknown as number;
  const tip = useTip(pickWords(pick));
  const is = faceOf(pick.card, uid, o.inner), next = nextFace(pick.card, uid, o.inner, pick.to) ?? is;
  const box: CSSProperties = { display: "flex", flexDirection: "column", alignItems: "center", padding: RAISE.pad, boxSizing: "border-box", width: size.w + 2 * RAISE.pad, height: size.h + 2 * RAISE.pad + RAISE.label, minHeight: 0, flex: "none" };
  const face = <PaneFace faced={markedNew(next, is)} tier={pick.to.tier} size={size} />;
  if (!props.live) return <span style={box}>{face}</span>;
  return (
    <span onClickCapture={once} style={{ display: "block", flex: "none" }}>
      <ActionButton pays actionKey={pick.key} tip={tip} style={box}>
        {face}
        <span className="display" style={{ flex: 1, display: "flex", alignItems: "flex-end", fontSize: "var(--fs-lg)", lineHeight: 1.1, whiteSpace: "nowrap" }}>
          Raise it
        </span>
      </ActionButton>
    </span>
  );
}

// ---- the desk's page --------------------------------------------------------------------------------------------------

/** The choices on the desk: the gap between two, the most each is wide, the height of its words, and the room over the first and under all, in px. */
const CHOICE = { gap: 20, w: 290, words: 104, over: 28, under: 28 } as const;

/** Where the three choices stand on a page `room` large, `from` her to what is `clear` for the forge at its right: each its room of the bunk, from its roof down, and its words under it. */
export function choicesAt(room: Size, from: number, clear: number): NightRooms {
  const free = room.w - clear - from;
  const wide = EAVES.left + 3 + EAVES.right;
  const pitch = Math.min(CHOICE.w + CHOICE.gap, Math.floor(free / wide));
  const texel = room.h / 168;
  const y = Math.max(CHOICE.over, Math.round(room.h - CHOICE.under - CHOICE.words - (roofsAt(pitch / texel) + 2) * texel));
  return { x: Math.round(from + (free - wide * pitch) / 2 + EAVES.left * pitch), y, w: pitch - CHOICE.gap, h: room.h - y - CHOICE.under, gap: CHOICE.gap, words: CHOICE.words };
}

export const deskBunk = (box: Props["box"]): NightRooms => choicesAt(overBelt(box.size, "desk"), besideHer(box).from, runForge(box).clear);

export function Rest(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const { layer, stops, tiles, rest, nights } = runParts(m);
  if (o === null) return <Page {...props} region="rest">{null}</Page>;
  const room = overBelt(props.box.size, "desk"), { from, to } = besideHer(props.box);
  const f = runForge(props.box);
  const mid = (from + room.w - f.clear) / 2;
  const at = deskBunk(props.box), hers = hersIn(props.box);
  const open = nights === null ? null : (m.night ?? null);
  const under = open !== null && nights!.cards[open].length > 0;
  const passes = m.passes ?? null;
  const place = placeOfAct(o.inner.run.act);
  // The page's own things go as a night begins, and come up with the morning after it.
  const comes = (k: number): CSSProperties => (passes === null ? {} : nights !== null ? GOES : rises(k));
  return (
    <Page {...props} region="rest" body={{ padding: 0, isolation: "isolate" }} her={{ place: { act: o.inner.run.act, deep: room.h - hers.feet.y + 6 }, figure: ON_LEDGE }}>
      {nights === null && <Bunkhouse place={place} rooms={roomsOn(room, at)} day />}
      {nights === null && <Morning on={passes} place={place} page={room} rooms={roomsOn(room, at)} hers={hers} />}
      <div inert={under} aria-hidden={under ? true : undefined} style={{ position: "absolute", inset: 0 }}>
        {nights !== null ? (
          <>
            <NightsOpen nights={nights} model={m} o={o} page={room} rooms={at} hers={hers} lands={{ x: mid - CARD.w / 2, y: PAD + DONE.pad, w: CARD.w }} px={at.w < 240 ? "var(--fs-lg)" : "var(--fs-xl)"} send={props.send} />
          </>
        ) : (
          <div className="col" style={{ position: "absolute", left: mid, top: PAD, bottom: CHOICE.under, transform: "translateX(-50%)", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
            <div style={passes === "sit" ? {} : comes(0)}>
              <NightDone model={m} o={o} />
            </div>
            {layer.map !== undefined && (
              <div style={{ ...ON_SLAB, padding: `${RUN_SLAB}px ${RUN_SLAB * 2}px`, ...comes(1) }}>
                <WaysOn map={layer.map} place={placeOfAct(o.inner.run.act)} open={stops} heads={o.heads} />
              </div>
            )}
          </div>
        )}
        <div style={{ position: "absolute", right: room.w - to, top: PAD, padding: RUN_SLAB, ...NO_SLAB, ...comes(1) }}>
          <Forge tiles={tiles} raised={m.raised} o={o} lay={f.lay} pane="left" />
        </div>
        {rest.length > 0 && (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: PAD, ...comes(1) }}>
            <Leftover legal={rest} />
          </div>
        )}
      </div>
      {under && open === "sit" && <OverPage><NightList picks={nights!.cards.sit} kept={nights!.kept} picked={m.nightPick ?? null} o={o} room={{ ...room, w: room.w - WALL.desk }} send={props.send} /></OverPage>}
      {under && open === "burn" && <FireOut picks={nights!.cards.burn} o={o} send={props.send} />}
    </Page>
  );
}

/** What a night asleep gave back, as its mark on the page says it. */
export const sleptWords = (n: number): string => `You slept and got back ${n} health.`;

/** A night spent on a card, as the page after it says it; `n`: how many copies burned. */
export type SpentNight = { readonly on: NightWork; readonly card: CardView; readonly n?: number };

/** The card a night was spent on, as the page after it draws it: raised, as the deck holds it now; burned, as it was. */
export function spentCard(m: Model, o: DelveObs): SpentNight | null {
  const s = m.spent ?? null;
  if (s === null) return null;
  if (s.on === "burn") return s;
  const card = o.inner.run.deck.find((c) => (c.uid as unknown as number) === s.uid);
  return card === undefined ? null : { on: s.on, card };
}

/** The card the forge raised in the night, as the deck holds it now. */
function NightRaised(props: { readonly card: CardView; readonly o: DelveObs; readonly size: Size }) {
  const { card, o, size } = props, uid = card.uid as unknown as number, said = { title: spentWords("sit", card), line: "It stays raised for the rest of the run." }, tip = useTip(said);
  return (
    <Peekable card={card} uid={uid} o={o.inner} w={size.w} h={size.h} note={said}>
      <span {...tip} role="group" aria-label={said.title} style={{ display: "block" }}>
        <Card face={faceOf(card, uid, o.inner).face} w={size.w} h={size.h} zone="sit" tips kindWord={false} />
      </span>
    </Peekable>
  );
}

/** The card a night was spent on, drawn: as the forge made it, or crossed out for the fire. The desk's page and the phone's both draw it. */
export function SpentFace(props: { readonly spent: SpentNight; readonly o: DelveObs; readonly size: Size }) {
  const { spent, o, size } = props;
  const n = spent.n ?? 1;
  if (spent.on === "burn")
    return (
      <span style={{ position: "relative", display: "block" }}>
        <GoneCard card={spent.card} o={o.inner} says={{ title: spentWords("burn", spent.card, n), line: n > 1 ? "They're out of your deck for the rest of the run." : "It's out of your deck for the rest of the run." }} size={size} />
        <Alike n={n} says={`${n} copies burned`} />
      </span>
    );
  return <NightRaised card={spent.card} o={o} size={size} />;
}

/** The room over the card a night was spent on, inside its slab. */
const DONE = { pad: 16 } as const;

/** What the night did: the health it gave back, or the card it was spent on, which says it where it is pointed at (2026-12-23, as asked: no sentence beside it). */
function NightDone(props: { readonly model: Model; readonly o: DelveObs }) {
  const { model: m, o } = props;
  const spent = spentCard(m, o), here = useStillHere(m);
  if (m.rested > 0)
    return (
      <div style={{ ...ON_SLAB, padding: `6px ${RUN_SLAB * 1.5}px` }}>
        <Gain glyph="health" n={m.rested} size={30} font="var(--fs-xl)" says={{ title: "The bunk", line: sleptWords(m.rested) }} attrs={{ "data-slept": String(m.rested) }} />
      </div>
    );
  if (spent === null || (spent.on === "sit" && !here)) return null;
  return (
    <div className="col" data-night-done={spent.on} style={{ ...ON_SLAB, alignItems: "center", gap: 14, padding: `${DONE.pad}px 24px` }}>
      <SpentFace spent={spent} o={o} size={CARD} />
    </div>
  );
}

/** The gap between an open list's cards, its most cards a line, and the sheet's own room round them, in px. */
const LIST = { gap: 10, most: 8, pad: 18, between: 28 } as const;
/** The place between a card as it is and as it would be: the hammer that makes the one of the other. */
export const FORGED_W = 52;
/** The two faces beside a list: as large as two of them stand in a third of the page, and no smaller than a card. Read as it is drawn: this file and views.tsx import each other. */
export function paneFace(room: Size): Size {
  const w = Math.round(Math.max(CARD.w, Math.min(232, (room.w / 3 - FORGED_W - 2 * RAISE.pad) / 2)));
  return { w, h: Math.round((w * LISTED.h) / LISTED.w) };
}

/** A list's columns for `n` cards in a room `w` wide beside its pane: its lines as even as they go. */
export function listCols(n: number, w: number, pane: number): number {
  const fit = Math.max(1, Math.min(LIST.most, Math.floor((w - 2 * PAD - 2 * LIST.pad - pane - LIST.between + LIST.gap) / (LISTED.w + LIST.gap))));
  return Math.max(1, Math.ceil(n / Math.ceil(n / fit)));
}

/** One of the pane's faces, in the frame of its metal, as the forge's peek draws a raised card: the listed one grown, words and all, where there is room for it so large. */
export function PaneFace(props: { readonly faced: Faced; readonly tier: number; readonly size: Size }) {
  const { size } = props, layout = size.h > LISTED.h ? laidAs(size, LISTED) : size;
  return (
    <span data-pane-tier={String(props.tier)} style={{ display: "block", ...cardFrame(props.tier) }}>
      <SmallCard layout={layout} size={size}>
        <Card face={props.faced.face} w={layout.w} h={layout.h} zone="peek" tips kindWord={false} />
      </SmallCard>
    </span>
  );
}

/** What stands between a card as it is and as the forge would make it: the hammer over the way from the one to the other. */
export function Forged(props: { readonly style: CSSProperties }) {
  const h = useMemo(hammer, []);
  return (
    <span aria-hidden="true" className="display" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, fontSize: "var(--fs-xl)", lineHeight: 1, ...props.style }}>
      <svg width={Math.round((44 * h.w) / h.h)} height={44} viewBox={`0 0 ${h.w} ${h.h}`} shapeRendering="crispEdges" dangerouslySetInnerHTML={{ __html: h.paths() }} />
      →
    </span>
  );
}

/** The deck opened for a card to burn, the desk's and the phone's (takeout.tsx). */
export function FireOut(props: { readonly picks: readonly NightCard[]; readonly o: DelveObs; readonly send: Props["send"] }) {
  return <DeckOut o={props.o} cards={eachForFire(props.o, props.picks)} by="burn" price={null} zone="burn" onBack={() => props.send({ kind: "local", msg: SHUT_NIGHT })} />;
}

/**
 * The cards to raise on a sheet over the page, each drawn whole, so all are read at once; and beside them, in a place that
 * never moves, the one under the pointer (the first until one is) large, as it is and as the forge would make it, with what
 * is new on it marked. A press on a listed card picks it, which holds it there, and a press on its raise spends the night
 * (`RaiseIt`); Back and Escape shut the sheet with the night unspent. The cards the forge can't raise stand after them, each
 * with why. The page under it is inert.
 */
function NightList(props: { readonly picks: readonly RaisedCard[]; readonly kept: readonly KeptCard[]; readonly picked: number | null; readonly o: DelveObs; readonly room: Size; readonly send: Props["send"] }) {
  const { picks, kept, o, room } = props;
  const [over, setOver] = useState<CardView["uid"] | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const backTip = useTip({ title: "Back", line: "The night is still yours to spend." });
  useOpenedByPress();
  const held = pickedOf(picks, props.picked), all: readonly (RaisedCard | KeptCard)[] = [...picks, ...kept];
  const at = held ?? all.find((p) => p.card.uid === over) ?? picks[0]!;
  const face = paneFace(room), pane = 2 * (face.w + RAISE.pad) + FORGED_W;
  const cols = listCols(all.length, room.w, pane);
  const listed = (c: CardView, card: ReactNode): ReactNode => (
    <span key={c.uid} data-list-card="" onPointerEnter={() => setOver(c.uid)} onFocus={() => setOver(c.uid)} style={{ display: "block", borderRadius: "var(--radius-card)", outline: c === at.card ? "4px solid var(--game-ink-lamp)" : undefined, outlineOffset: 1 }}>
      {card}
    </span>
  );
  return (
    <div data-region="night-list" className="col" style={{ position: "absolute", inset: 0, zIndex: 2, alignItems: "center", justifyContent: "center", padding: PAD, boxSizing: "border-box", background: "color-mix(in srgb, var(--ground) 60%, transparent)" }}>
      <div className="row" style={{ gap: LIST.between, flexWrap: "nowrap", alignItems: "stretch", ...ON_SLAB, padding: LIST.pad, maxHeight: "100%", boxSizing: "border-box" }}>
        <div className="col" style={{ minHeight: 0, flex: "none", justifyContent: "center" }}>
          <div ref={list} data-zone="sit" onKeyDown={listArrows} style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${LISTED.w}px)`, columnGap: LIST.gap, rowGap: all.some((p) => p.alike > 1) ? ALIKE_H + 4 : LIST.gap, padding: `6px 8px ${ALIKE_H + 2}px 14px`, minHeight: 0, overflowY: "auto", overflowX: "hidden" }}>
            <Together faces={all.map(({ card: c }) => ({ face: faceOf(c, c.uid as unknown as number, o.inner).face, ...LISTED }))}>
              {picks.map((p) => listed(p.card, <NightPick pick={p} picked={p === held} o={o} send={props.send} />))}
              {kept.map((k) => listed(k.card, <NightKept kept={k} o={o} />))}
            </Together>
          </div>
          <ScrollMore list={list} name="night-list" bare />
        </div>
        <div data-night-pane={String(at.card.uid)} className="col" style={{ width: pane, flex: "none", alignItems: "center", gap: 14, paddingTop: 6 }}>
          <PlankSign name="forge" says={LIST_SAYS} />
          <div className="row" style={{ flexWrap: "nowrap", alignItems: "flex-start" }}>
            <span style={{ display: "block", paddingTop: RAISE.pad }}>
              <PaneFace faced={faceOf(at.card, at.card.uid as unknown as number, o.inner)} tier={at.card.tier} size={face} />
            </span>
            <Forged style={{ width: FORGED_W, marginTop: RAISE.pad, height: face.h, ...("to" in at ? {} : { visibility: "hidden" }) }} />
            {"to" in at ? (
              <RaiseIt pick={at} live={held !== null} o={o} size={face} />
            ) : (
              <p data-words="rules" style={{ boxSizing: "border-box", width: face.w + RAISE.pad, height: face.h + 2 * RAISE.pad + RAISE.label, margin: 0, display: "grid", placeItems: "center", fontSize: "var(--fs-lg)", lineHeight: 1.3, textAlign: "center", textWrap: "balance" }}>
                {at.line}
              </p>
            )}
          </div>
          <UiButton control={WAY_BACK} tip={backTip} onClick={() => props.send({ kind: "local", msg: SHUT_NIGHT })}>
            Back
          </UiButton>
        </div>
      </div>
    </div>
  );
}
