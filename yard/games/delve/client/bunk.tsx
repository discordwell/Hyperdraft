// The bunk's page (2026-12-22): a night at home, spent one way. While the night is still to spend the page holds its
// choices side by side, each showing what it gives before it is pressed: sleep, with Wren's health as it would stand; up
// with Keld, any card raised a tier for nothing; a card burned. The two that take a card open their list over the page
// (as Tansy's removal does, LN539), with a way back with the night unspent: Keld's with the card under the pointer drawn
// large beside it, as it is and as she would make it; the fire's as every card taken out of the deck is (takeout.tsx). Then the
// page says what the night did, over the ways on. The house stands behind it at night, Keld's forge in its yard
// (skin/theatre.tsx `RestYard`); the forge that takes ore stays open at the right, as on every page between fights.
//
// What a night does is the engine's (content/map.ts `bunk`, mechanics/course/bunk.ts). The phone's page is
// phone/views.tsx `PhoneRest`, drawn from the same parts.

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { useRef, useState } from "react";
import type { CardView } from "../../../packages/core/src/index.ts";
import type { ActionKey, Size, ViewProps } from "../../../packages/shell/src/game.ts";
import { WAY_BACK, saysAttrs } from "../../../packages/shell/src/page.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Card } from "./card.tsx";
import { swallowAgain, useOpenedByPress } from "../../../packages/shell/src/ui/click.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { TAP_WHOLE, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { NIGHT_ACT, burnsWith } from "../mechanics/course/bunk.ts";
import { metalName } from "./bar.tsx";
import { WaysOn, placeOfAct } from "./grid.tsx";
import { Peekable, nextFace } from "./peek.tsx";
import type { DelveObs, Model, Msg, NightWork, Shape } from "./shape.tsx";
import { CONTROL, HERO, VALUE } from "./shape.tsx";
import { ALIKE_H } from "./phone/pages.tsx";
import { cardFrame } from "./skin.tsx";
import { RestYard } from "./skin/theatre.tsx";
import { raisesFrom } from "../mechanics/course/forge.ts";
import { NEVER_RAISED, neverRaised, numberWord } from "../mechanics/course/words.ts";
import { faceFor, faceOf, playedGame, raisedTier } from "./table.tsx";
import { Alike, DeckOut, TAKE_OUT_WORDS, eachForFire } from "./takeout.tsx";
import type { Faced } from "./table.tsx";
import { BAR, CARD, CARD_BUTTON, Forge, Gain, GoneCard, Leftover, ON_SLAB, PAD, Page, RUN_SLAB, SMALL, SmallCard, forgeGrid, forgeShort, forgeTop, pageObs, runForge, runParts, SMALL_LAYOUT } from "./views.tsx";

type Props = ViewProps<Shape>;

// ---- what the night offers ------------------------------------------------------------------------------------------

/** A card one of the nights takes: its act, the card, and how many just like it the deck holds; for the fire, how many go, and which (`goes`). */
export type NightCard = { readonly key: ActionKey; readonly card: CardView; readonly alike: number; readonly goes?: readonly number[] };

/** A card Keld could raise in the night, and the tier and words she would give it. */
export type RaisedCard = NightCard & { readonly to: { readonly tier: number; readonly text: string } };

/** A card Keld can't raise tonight, and why: in the few words drawn on it, and in its tooltip's line. */
export type KeptCard = { readonly card: CardView; readonly alike: number; readonly why: string; readonly line: string };

/** The bunk's choices while its night is still to spend: the sleep and the health it gives back, each other night's cards, and those Keld can't raise. */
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

/** Why Keld can't raise a card tonight, as the card says it, in the order the list shows them: those a later act raises first. */
const KEPT = ["No higher in this act", "As high as it goes", "No forge raises it"] as const;

/** Which of them holds for a card her list leaves out, and its tooltip's line. */
function staysAs(c: CardView, o: DelveObs): { readonly why: (typeof KEPT)[number]; readonly line: string } {
  const g = playedGame(o.inner);
  if (g.content.cards[c.card]?.type === "junk" || neverRaised(g, c.card)) return { why: KEPT[2], line: NEVER_RAISED };
  const now = `It's ${metalName(c.tier)} now`;
  return raisesFrom(g, c.card, c.tier).length === 0 ? { why: KEPT[1], line: `${now}, and it goes no higher.` } : { why: KEPT[0], line: `${now}, and Keld can't take it higher in this act.` };
}

/** Whether the run stands at the bunk with its night still to spend. */
export const atBunk = (o: DelveObs | null): boolean => nightsAt(o) !== null;

/** Every key the bunk's choices take, for the page to draw no plain button for. */
export const nightKeys = (n: Nights | null): readonly ActionKey[] => (n === null ? [] : [n.sleep, ...n.cards.sit.map((c) => c.key), ...n.cards.burn.map((c) => c.key)]);

// ---- its words ------------------------------------------------------------------------------------------------------

/** The page's line over the choices: one night, so one of them. */
export const NIGHT_LINE = "You have one night at home.";

/** Each choice by its name, and what it gives in a line under it. */
export const NIGHT_WORDS = {
  sleep: { title: "Sleep", line: null },
  sit: { title: "Sit up with Keld", line: "She raises a card you pick, for nothing." },
  burn: { title: "Burn a card", line: "Every copy of it leaves your deck for good." },
} as const satisfies Readonly<Record<"sleep" | NightWork, { readonly title: string; readonly line: string | null }>>;

/** What a night asleep gives back, as its choice's tooltip says it. */
export const sleepLine = (heals: number): string => (heals > 0 ? `You get back ${heals} health.` : "You're at full health, so a night's sleep gives nothing back.");

/** What a night on a card does and costs, as its choice's tooltip says it; why it cannot be spent so, where no card can take it. */
export function workLine(work: NightWork, o: DelveObs, cards: number): string {
  if (work === "burn") return cards > 0 ? "Pick a card and put it on the fire, every copy of it at its tier. You get no sleep, so no health back." : "No card in your deck can burn.";
  const top = forgeTop(o.inner);
  const g = playedGame(o.inner);
  const never = [...new Set(o.inner.run.deck.filter((c) => neverRaised(g, c.card)).map((c) => c.name))];
  const not = never.length === 0 ? "" : ` No forge raises ${never.join(" or ")}.`;
  return cards > 0 ? `Pick a card below ${metalName(top)} and Keld raises it as the forge does, for no ore. You get no sleep, so no health back.${not}` : `No card in your deck can go higher here.${not}`;
}

/** The heading over Keld's list. */
export const LIST_LINE = "Pick the card Keld raises.";

/** A listed card's tooltip: what a press does to it. */
export const pickWords = ({ card: c, to }: RaisedCard): { readonly title: string; readonly line: string } => ({ title: `Raise ${c.name} to ${metalName(to.tier)}`, line: "It takes her all night and costs you nothing." });

/** What a night spent on a card did, once it is done; `n`: how many copies burned. */
export const spentWords = (work: NightWork, c: CardView, n = 1): string => (work === "sit" ? `Keld raised ${c.name} to ${metalName(c.tier)}.` : n > 1 ? `You burned ${numberWord(n)} copies of ${c.name}.` : `You burned ${c.name}.`);

/** The messages that open a night's list, pick a card of Keld's, and shut a list with the night still to spend. */
export const openNight = (work: NightWork): Msg => ({ t: "night", open: work });
export const pickNight = (uid: number): Msg => ({ t: "night", open: "sit", pick: uid });
/** The card picked from Keld's list, or null while none is. */
export const pickedOf = (picks: readonly RaisedCard[], uid: number | null): RaisedCard | null => picks.find((p) => (p.card.uid as unknown as number) === uid) ?? null;
export const SHUT_NIGHT: Msg = { t: "night", open: null };

/** What Back does on a phone, where a picked card stands in the list's place: back to the list, then shut. No night is spent. */
export const phoneBack = (picked: boolean): Msg => (picked ? openNight("sit") : SHUT_NIGHT);

// ---- its parts, the desk's and the phone's ----------------------------------------------------------------------------

/** Wren's health now and after the sleep: the numbers, and the bar with the part she gets back drawn lighter. */
export function HealthAfter(props: { readonly hp: number; readonly max: number; readonly heals: number; readonly height: number; readonly font: string }) {
  const { hp, heals } = props;
  const max = Math.max(1, props.max);
  const share = (n: number): string => `${(100 * n) / max}%`;
  return (
    <span className="col" data-health-after={String(hp + heals)} style={{ alignItems: "stretch", gap: 6, width: "100%" }}>
      <span className="display" style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 6, fontSize: props.font, lineHeight: 1.1, whiteSpace: "nowrap" }}>
        <span data-value-of={valueField.hp(HERO)}>{hp}</span>
        {heals > 0 && (
          <>
            <span aria-hidden="true">→</span>
            <span data-value-of={VALUE.afterHp(HERO)} style={{ color: "var(--hp-hero)" }}>
              {hp + heals}
            </span>
          </>
        )}
        <span data-value-of={valueField.maxHp(HERO)} style={{ fontSize: "0.62em" }}>
          /{props.max}
        </span>
      </span>
      <span role="img" aria-label={heals > 0 ? `Health ${hp}, ${hp + heals} after a night's sleep, of ${props.max}` : `Health ${hp} of ${props.max}`} style={{ position: "relative", display: "block", height: props.height, border: "1.5px solid var(--ink)", borderRadius: 3, background: "var(--hp-trough)", overflow: "hidden" }}>
        <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: share(hp), background: "var(--hp-hero)" }} />
        {heals > 0 && <span data-heals={String(heals)} style={{ position: "absolute", left: share(hp), top: 0, bottom: 0, width: share(heals), background: "repeating-linear-gradient(135deg, var(--hp-hero) 0 5px, var(--paper) 5px 9px)", boxShadow: "inset 2px 0 0 var(--ink)" }} />}
      </span>
    </span>
  );
}

/** The picture over a choice: the bunk under its lamp, Keld by her forge, the fire. */
const NIGHT_ART: Readonly<Record<"sleep" | NightWork, string>> = { sleep: "night/sleep", sit: "night/sit", burn: "night/burn" };

/** One of the night's choices: its picture, its name and what it gives, the whole of it the button. Greyed, with why, where no card can take it. */
export function NightChoice(props: { readonly on: "sleep" | NightWork; readonly nights: Nights; readonly o: DelveObs; readonly size: Size; readonly pic: number; readonly px: { readonly title: string; readonly line: string }; readonly style?: CSSProperties; readonly send: Props["send"] }) {
  const { on, nights, o, size } = props;
  const run = o.inner.run;
  const cards = on === "sleep" ? 1 : nights.cards[on].length;
  const words = NIGHT_WORDS[on];
  const tip = useTip({ title: words.title, line: on === "sleep" ? sleepLine(nights.heals) : workLine(on, o, cards) });
  const look: CSSProperties = { ...CARD_BUTTON, ...ON_SLAB, padding: 0, width: size.w, height: size.h, display: "flex", flexDirection: "column", overflow: "hidden", flex: "none", ...(cards === 0 ? { opacity: 0.55 } : {}), ...props.style };
  const inside: ReactNode = (
    <>
      <span aria-hidden="true" style={{ position: "relative", display: "block", width: "100%", height: props.pic, flex: "none", overflow: "hidden", borderBottom: "var(--stroke) solid var(--ink)", boxSizing: "border-box" }}>
        <Art artKey={NIGHT_ART[on]} w={size.w} h={props.pic} fit="cover" />
        {on === "sit" && (
          <span style={{ position: "absolute", left: 0, bottom: 0 }}>
            <Art artKey="bust/smith" w={Math.round(size.w * 0.58)} h={props.pic - 6} fit="contain" />
          </span>
        )}
      </span>
      <span className="col" style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 8, padding: "6px 8px", textAlign: "center", boxSizing: "border-box", width: "100%" }}>
        <span className="display" style={{ fontSize: props.px.title, lineHeight: 1.1 }}>
          {words.title}
        </span>
        {on === "sleep" ? (
          <HealthAfter hp={run.hp} max={run.maxHp} heals={nights.heals} height={14} font={props.px.title} />
        ) : (
          <span data-words="rules" style={{ fontSize: props.px.line, lineHeight: 1.32 }}>
            {cards === 0 ? workLine(on, o, 0) : words.line}
          </span>
        )}
      </span>
    </>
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
      <UiButton control={CONTROL[on]} tip={tip} label={words.title} disabled={cards === 0} onClick={() => props.send({ kind: "local", msg: openNight(on) })} style={look}>
        {inside}
      </UiButton>
    </span>
  );
}

/** The second of two quick presses does nothing on what the first brought (the shell's `swallowAgain`), as in the deck opened for the fire. */
const once = (e: MouseEvent<HTMLElement>): void => {
  if (e.detail !== 0) swallowAgain({ x: e.clientX, y: e.clientY, at: e.timeStamp });
};

/**
 * A card of Keld's list, as it is now: a press picks it, as one picks a card for the fire, and spends nothing. `tipBy`:
 * what its tooltip stands by in place of the card, so it covers no other card of the list.
 */
export function NightPick(props: { readonly pick: RaisedCard; readonly picked: boolean; readonly o: DelveObs; readonly size: Size; readonly send: Props["send"]; readonly tipBy?: () => HTMLElement | null }) {
  const { pick, size } = props;
  const c = pick.card;
  const uid = c.uid as unknown as number;
  const names = useSnap().shell.settings.labels;
  const words = pickWords(pick);
  const tip = useTip(words, props.tipBy === undefined ? {} : { anchor: props.tipBy });
  const layout = size.w === SMALL.w ? SMALL_LAYOUT : size;
  return (
    <span data-night-card={String(uid)} onClickCapture={once} style={{ position: "relative", display: "block", flex: "none", ...cardFrame(c.tier) }}>
      <Peekable card={c} uid={uid} o={props.o.inner} w={size.w} h={size.h} face={CARD} frame={false} note={{ title: words.title, line: `${words.line} It will read: ${pick.to.text}` }}>
        <UiButton control={TAKE_OUT.pick(uid)} tip={tip} label={`Pick ${c.name}`} selected={props.picked} onClick={() => props.send({ kind: "local", msg: pickNight(uid) })} attrs={{ [TAP_WHOLE]: "" }} style={CARD_BUTTON}>
          <SmallCard layout={layout} size={size}>
            <Card face={faceFor(faceOf(c, uid, props.o.inner).face, names)} w={layout.w} h={layout.h} zone="sit" tips kindWord={false} />
          </SmallCard>
        </UiButton>
      </Peekable>
      <Alike n={pick.alike} hangs />
    </span>
  );
}

/**
 * A card Keld can't raise tonight, in her list after those she can: dim, with the reason over its picture. The coordinator,
 * 2026-12-23, from a first-time player's words: "cards that are already raised are not on it, and nothing says why or
 * whether they can go higher. Show them, greyed, with the reason on them".
 */
export function NightKept(props: { readonly kept: KeptCard; readonly o: DelveObs; readonly size: Size }) {
  const { size } = props;
  const { card: c, alike, why, line } = props.kept;
  const uid = c.uid as unknown as number;
  const names = useSnap().shell.settings.labels;
  const tip = useTip({ title: c.name, line }, { acts: false });
  const layout = size.w === SMALL.w ? SMALL_LAYOUT : size;
  return (
    <span data-night-kept={String(uid)} style={{ position: "relative", display: "block", flex: "none", ...cardFrame(c.tier) }}>
      <Peekable card={c} uid={uid} o={props.o.inner} w={size.w} h={size.h} face={CARD} frame={false} note={{ title: c.name, line }}>
        <span {...tip} role="img" aria-label={`${c.name}. ${line}`} style={{ position: "relative", display: "block" }}>
          <span style={{ display: "block", opacity: 0.4 }}>
            <SmallCard layout={layout} size={size}>
              <Card face={faceFor(faceOf(c, uid, props.o.inner).face, names)} w={layout.w} h={layout.h} zone="kept" tips={false} kindWord={false} />
            </SmallCard>
          </span>
          <span data-words="rules" style={{ position: "absolute", left: 5, right: 5, top: "36%", transform: "translateY(-50%)", padding: "3px 2px", background: "var(--paper)", color: "var(--on-paper)", border: "1.5px solid var(--ink)", borderRadius: 6, fontSize: 13, lineHeight: 1.2, textAlign: "center", textWrap: "balance", pointerEvents: "none" }}>
            {why}
          </span>
        </span>
      </Peekable>
      <Alike n={alike} hangs />
    </span>
  );
}

/** The room round a raise's card on its button, and the height of its name under it, in px. */
export const RAISE = { pad: 8, label: 30 } as const;

/**
 * The card picked from Keld's list as she would make it, the whole of it the button that spends the night (the kit's
 * lead, 2026-12-22: one press on the list spent it, where the fire beside it asks for a second). `live` false: the raise
 * of a card only pointed at, in the same room and no button.
 */
export function RaiseIt(props: { readonly pick: RaisedCard; readonly live: boolean; readonly o: DelveObs; readonly size: Size }) {
  const { pick, o, size } = props;
  const uid = pick.card.uid as unknown as number;
  const tip = useTip(pickWords(pick));
  const next = nextFace(pick.card, uid, o.inner, pick.to) ?? faceOf(pick.card, uid, o.inner);
  const box: CSSProperties = { display: "flex", flexDirection: "column", alignItems: "center", padding: RAISE.pad, boxSizing: "border-box", width: size.w + 2 * RAISE.pad, height: size.h + 2 * RAISE.pad + RAISE.label, minHeight: 0, flex: "none" };
  const face = <PaneFace faced={next} tier={pick.to.tier} size={size} />;
  if (!props.live) return <span style={box}>{face}</span>;
  return (
    <span onClickCapture={once} style={{ display: "block", flex: "none" }}>
      <ActionButton actionKey={pick.key} tip={tip} style={box}>
        {face}
        <span className="display" style={{ flex: 1, display: "flex", alignItems: "flex-end", fontSize: "var(--fs-lg)", lineHeight: 1.1, whiteSpace: "nowrap" }}>
          Raise it
        </span>
      </ActionButton>
    </span>
  );
}

// ---- the desk's page --------------------------------------------------------------------------------------------------

/**
 * The gap between the choices, the most each is wide, and its picture's height, in px. As wide as they are, the house's
 * door and lit window stand whole at their left and Keld's forge at their right on a page of the play window's shape.
 */
const CHOICE = { gap: 20, w: 272, h: 330, pic: 164 } as const;

/** Where the three choices stand in the room left of the forge: their width, and the first's left edge. */
export function choicesAt(room: Size, clear: number): { readonly w: number; readonly x: number } {
  const free = room.w - clear;
  const w = Math.min(CHOICE.w, Math.floor((free - 2 * PAD - 2 * CHOICE.gap) / 3));
  return { w, x: Math.round((free - 3 * w - 2 * CHOICE.gap) / 2) };
}

export function Rest(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const { layer, stops, tiles, rest, nights } = runParts(m);
  if (o === null) return <Page {...props} region="rest">{null}</Page>;
  const { w, h } = props.box.size;
  const room = { w, h: h - BAR };
  const f = runForge(room);
  const grid = forgeGrid(o, tiles, m.raised, f.cols, f.maxH, m.spent?.tiles);
  const mid = (room.w - f.clear) / 2;
  const at = choicesAt(room, f.clear);
  const open = nights === null ? null : (m.night ?? null);
  const under = open !== null && nights!.cards[open].length > 0;
  return (
    <Page {...props} region="rest" body={{ padding: 0, isolation: "isolate" }}>
      <RestYard place={placeOfAct(o.inner.run.act)} left={at.x / w} right={f.clear / w} />
      <div inert={under} aria-hidden={under ? true : undefined} style={{ position: "absolute", inset: 0 }}>
        {nights !== null ? (
          <div className="col" style={{ position: "absolute", left: mid, top: 0, bottom: 0, transform: "translateX(-50%)", alignItems: "center", justifyContent: "center", gap: 20 }}>
            <h2 className="display" style={{ ...ON_SLAB, padding: `4px ${RUN_SLAB * 1.5}px`, fontSize: "var(--fs-xl)", lineHeight: 1.2, whiteSpace: "nowrap" }}>
              {NIGHT_LINE}
            </h2>
            <div data-region="nights" className="row" style={{ gap: CHOICE.gap, flexWrap: "nowrap" }}>
              {(["sleep", "sit", "burn"] as const).map((on) => (
                <NightChoice key={on} on={on} nights={nights} o={o} size={{ w: at.w, h: CHOICE.h }} pic={CHOICE.pic} px={{ title: "var(--fs-xl)", line: "var(--fs-md)" }} send={props.send} />
              ))}
            </div>
          </div>
        ) : (
          <div className="col" style={{ position: "absolute", left: mid, top: PAD, bottom: PAD, transform: "translateX(-50%)", alignItems: "center", justifyContent: "space-evenly", gap: 16 }}>
            <NightDone model={m} o={o} />
            {layer.map !== undefined && (
              <div style={{ ...ON_SLAB, padding: `${RUN_SLAB}px ${RUN_SLAB * 2}px` }}>
                <WaysOn map={layer.map} open={stops} heads={o.heads} />
              </div>
            )}
          </div>
        )}
        <div style={{ position: "absolute", right: PAD, top: grid.grew, bottom: 0, display: "flex", alignItems: "center" }}>
          <div style={ON_SLAB}>
            <Forge grid={grid} o={o} short={forgeShort(o)} />
          </div>
        </div>
        {rest.length > 0 && (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: PAD }}>
            <Leftover legal={rest} />
          </div>
        )}
      </div>
      {under && open === "sit" && <NightList picks={nights!.cards.sit} kept={nights!.kept} picked={m.nightPick ?? null} o={o} room={room} send={props.send} />}
      {under && open === "burn" && <FireOut picks={nights!.cards.burn} o={o} top={0} send={props.send} />}
    </Page>
  );
}

/** What a night asleep gave back, as its mark on the page says it. */
export const sleptWords = (n: number): string => `You slept in the bunk at home and got back ${n} health.`;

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

/** The card a night was spent on, drawn: as Keld made it, or crossed out for the fire. The desk's page and the phone's both draw it. */
export function SpentFace(props: { readonly spent: SpentNight; readonly o: DelveObs; readonly size: Size }) {
  const { spent, o, size } = props;
  const names = useSnap().shell.settings.labels;
  const uid = spent.card.uid as unknown as number;
  const n = spent.n ?? 1;
  if (spent.on === "burn")
    return (
      <span style={{ position: "relative", display: "block" }}>
        <GoneCard card={spent.card} o={o.inner} says={{ title: spentWords("burn", spent.card, n), line: n > 1 ? "They're out of your deck for the rest of the run." : "It's out of your deck for the rest of the run." }} size={size} />
        <Alike n={n} says={`${n} copies burned`} />
      </span>
    );
  return (
    <Peekable card={spent.card} uid={uid} o={o.inner} w={size.w} h={size.h}>
      <Card face={faceFor(faceOf(spent.card, uid, o.inner).face, names)} w={size.w} h={size.h} zone="sit" tips kindWord={false} />
    </Peekable>
  );
}

/** What the night did: the health it gave back, or the card it was spent on with a line that says it. */
function NightDone(props: { readonly model: Model; readonly o: DelveObs }) {
  const { model: m, o } = props;
  const spent = spentCard(m, o);
  if (m.rested > 0)
    return (
      <div style={{ ...ON_SLAB, padding: `6px ${RUN_SLAB * 1.5}px` }}>
        <Gain glyph="house" n={m.rested} size={30} font="var(--fs-xl)" says={{ title: "The bunk", line: sleptWords(m.rested) }} attrs={{ "data-slept": String(m.rested) }} />
      </div>
    );
  if (spent === null) return null;
  return (
    <div className="col" data-night-done={spent.on} style={{ ...ON_SLAB, alignItems: "center", gap: 14, padding: "16px 24px" }}>
      <SpentFace spent={spent} o={o} size={CARD} />
      <p className="display" style={{ margin: 0, fontSize: "var(--fs-lg)", textAlign: "center", maxWidth: 320 }}>
        {spentWords(spent.on, spent.card, spent.n)}
      </p>
    </div>
  );
}

/** The gap between an open list's cards, its most cards a line, and the sheet's own room round them, in px. */
const LIST = { gap: 10, most: 7, pad: 24, between: 28 } as const;
/** The room beside the list for the card under the pointer: it and its raised face side by side. Read as it is drawn: this file and views.tsx import each other. */
const paneWidth = (): number => 2 * CARD.w + 2 * RAISE.pad + 44;

/** A list's columns for `n` cards in a room `w` wide beside its pane: its lines as even as they go. */
export function listCols(n: number, w: number, pane: number): number {
  const fit = Math.max(1, Math.min(LIST.most, Math.floor((w - 2 * PAD - 2 * LIST.pad - pane - LIST.between + LIST.gap) / (SMALL.w + LIST.gap))));
  return Math.max(1, Math.ceil(n / Math.ceil(n / fit)));
}

/** One of the pane's faces, in the frame of its metal, as the forge's peek draws a raised card. */
export function PaneFace(props: { readonly faced: Faced; readonly tier: number; readonly size: Size }) {
  const names = useSnap().shell.settings.labels;
  return (
    <span data-pane-tier={String(props.tier)} style={{ display: "block", ...cardFrame(props.tier) }}>
      <Card face={faceFor(props.faced.face, names)} w={props.size.w} h={props.size.h} zone="peek" tips kindWord={false} />
    </span>
  );
}

/** The deck opened for a card to burn, the desk's and the phone's (takeout.tsx). */
export function FireOut(props: { readonly picks: readonly NightCard[]; readonly o: DelveObs; readonly top: number; readonly send: Props["send"] }) {
  return <DeckOut o={props.o} cards={eachForFire(props.o, props.picks)} words={TAKE_OUT_WORDS.burn} price={null} zone="burn" top={props.top} onBack={() => props.send({ kind: "local", msg: SHUT_NIGHT })} />;
}

/**
 * The cards Keld could raise on a sheet over the page: each small, and beside them the one under the pointer (the first
 * until one is) at a card's size, as it is and as she would make it, with the words it will read. A press on a small card
 * picks it, which holds it there, and a press on its raise spends the night (`RaiseIt`); Back and Escape shut the sheet
 * with the night unspent. The cards she can't raise stand after them, each with why. The page under it is inert.
 */
function NightList(props: { readonly picks: readonly RaisedCard[]; readonly kept: readonly KeptCard[]; readonly picked: number | null; readonly o: DelveObs; readonly room: Size; readonly send: Props["send"] }) {
  const { picks, kept, o, room } = props;
  const [over, setOver] = useState<ActionKey | null>(null);
  const faces = useRef<HTMLDivElement | null>(null);
  const backTip = useTip({ title: "Back", line: "The night is still yours to spend." });
  useOpenedByPress();
  const held = pickedOf(picks, props.picked);
  const at = held ?? picks.find((p) => p.key === over) ?? picks[0]!;
  const uid = at.card.uid as unknown as number;
  const now = faceOf(at.card, uid, o.inner);
  const pane = paneWidth();
  const cols = listCols(picks.length + kept.length, room.w, pane);
  return (
    <div data-region="night-list" className="col" style={{ position: "absolute", inset: 0, zIndex: 2, alignItems: "center", justifyContent: "center", padding: PAD, boxSizing: "border-box", background: "color-mix(in srgb, var(--ground) 60%, transparent)" }}>
      <div className="col" style={{ alignItems: "center", gap: 18, padding: `18px ${LIST.pad}px`, background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke) solid var(--ink)", borderRadius: "var(--radius-card)" }}>
        <h2 className="display" style={{ margin: "0 8px", alignSelf: "flex-start", fontSize: "var(--fs-xl)", lineHeight: 1.2 }}>
          {LIST_LINE}
        </h2>
        <div className="row" style={{ gap: LIST.between, flexWrap: "nowrap", alignItems: "center" }}>
          <div data-zone="sit" style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${SMALL.w}px)`, columnGap: LIST.gap, rowGap: [...picks, ...kept].some((p) => p.alike > 1) ? ALIKE_H + 6 : LIST.gap, padding: `8px 8px ${ALIKE_H + 4}px`, maxHeight: Math.max(SMALL.h + ALIKE_H + 12, room.h - 200), overflowY: "auto", overflowX: "hidden" }}>
            {picks.map((p) => (
              <span key={p.key} onPointerEnter={() => setOver(p.key)} onFocus={() => setOver(p.key)} style={{ display: "block", borderRadius: "var(--radius-card)", outline: p === at ? "3px solid var(--hot)" : undefined, outlineOffset: 2 }}>
                {/* The pane's faces are the picked card's once one is picked: another's words stand by itself. */}
                <NightPick pick={p} picked={p === held} o={o} size={SMALL} send={props.send} {...(held === null || p === held ? { tipBy: () => faces.current } : {})} />
              </span>
            ))}
            {kept.map((k) => (
              <NightKept key={`kept-${k.card.uid}`} kept={k} o={o} size={SMALL} />
            ))}
          </div>
          <div data-night-pane={String(uid)} className="col" style={{ width: pane, flex: "none", alignItems: "center", gap: 12 }}>
            <div ref={faces} className="row" style={{ gap: 8, flexWrap: "nowrap", alignItems: "flex-start" }}>
              <span style={{ display: "block", paddingTop: RAISE.pad }}>
                <PaneFace faced={now} tier={at.card.tier} size={CARD} />
              </span>
              <span aria-hidden="true" className="display" style={{ width: 20, marginTop: RAISE.pad, height: CARD.h, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "var(--fs-xl)" }}>
                →
              </span>
              <RaiseIt pick={at} live={held !== null} o={o} size={CARD} />
            </div>
            <p data-words="rules" style={{ margin: 0, minHeight: "6.6em", fontSize: "var(--fs-md)", lineHeight: 1.32, textAlign: "center" }}>
              <Words text={`It will read: ${at.to.text}`} />
            </p>
          </div>
        </div>
        <UiButton control={WAY_BACK} tip={backTip} onClick={() => props.send({ kind: "local", msg: SHUT_NIGHT })}>
          Back
        </UiButton>
      </div>
    </div>
  );
}
