// The gang between fights (the T7 stops unit, round 1, 2026-12-20; ask T4-settings-client; LN2005, LN2006, LN2030): the
// basic sources the player adds and takes out freely, and the button that balances them, with its one line. Both are
// the fall module's (mechanics/fall/gang.ts `fallSettings`, `fallHub`): a setting is listed with what it stands at
// (`now`), outside core's `legal`, and this client's engine lists it so it has its control here; the button is a hub act
// listed while the deck's basics differ from its answer, its line (`gives`) the answer in words.
//
// `GangStrip` stands at the foot of every page between fights that lists the settings (the run page, a Rest, an
// Unknown, a reward, the cleaners). `GangDrawer` (`GANG_DRAWER`, opened from the run bar) is the gang itself (screens.json "Deck view": every follower and trick,
// with the sources and the button): the deck by card, each with how many the gang holds, and the strip under it. While
// the drawer is open the page draws no strip of its own (`stripOn`), so each setting has one control on the screen.

import type { CardFaceView, CardView, SettingView } from "../../../packages/core/src/index.ts";
import type { DesignBox, Send, ViewProps } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { TERM } from "../content/terms.ts";
import { COLOURS, COLOUR_WORD, FALL } from "../mechanics/types.ts";
import { faceOf } from "./cards.tsx";
import type { Colour, GangView, Model, Shape } from "./shape.tsx";
import { CONTROL, THING, pageObs } from "./shape.tsx";

/** The drawer the gang is (the run bar's gang item opens it): `Views.drawers[GANG_DRAWER]` is `GangDrawer`. */
export const GANG_DRAWER = "gang";

/** The words the gang's controls say at rest and in their tooltips. */
export const GANG_WORDS = {
  // One word on its face: the intro under the run page holds 40 words at most. What it balances is said in its tip.
  // The cold read lost "BALANCE" alone, three readers of three, as a tool of the workshop; the owner's word for it
  // (LN2006, "an autobalance mana button") wrapped the strip's row at 1101 wide and the resize sweep failed the rest
  // page on a 320 px jump (the slice's fixer, 2026-12-20). A longer face waits for a strip that does not wrap.
  balance: "BALANCE",
  balanceTitle: "Balance the sources",
  balanced: "Your sources already match the button's answer.",
  // The module offers the button only where no Unknown waits on a way (mechanics/fall/gang.ts `menu`): there the strip
  // said the sources matched while they did not (T7 r2's first-timer, finding 4).
  notNow: "Not while this stop waits on your choice: choose first.",
  add: "+",
  remove: "−",
  none: (colour: string) => `No ${colour} source to take out.`,
  cards: "cards",
} as const;

/** A setting's key, as the fall module lists it: `setting:fall:add:glow`, `setting:fall:remove:heat`. */
export const settingKey = (verb: "add" | "remove", c: Colour): string => `setting:${FALL}:${verb}:${c}`;

/**
 * One colour's basic sources as the strip draws them: the two settings (null where the module lists none: nothing to
 * take out), what they stand at in the module's words (`now`, "3 Glow Sources"), and its count.
 */
export type Basics = { readonly colour: Colour; readonly now: string | null; readonly n: number | null; readonly add: SettingView | null; readonly remove: SettingView | null };

/** The count a setting's `now` opens with ("3 Glow Sources" is 3), or null where it opens with none. */
export function countOf(now: string): number | null {
  const m = /^(\d+)\b/.exec(now.trim());
  return m === null ? null : Number(m[1]);
}

/** Each colour's basics, in the game's order, from the settings listed. */
export function basicsOf(g: GangView): readonly Basics[] {
  return COLOURS.map((c) => {
    const add = g.settings.find((s) => s.key === settingKey("add", c)) ?? null;
    const remove = g.settings.find((s) => s.key === settingKey("remove", c)) ?? null;
    const now = add?.now ?? remove?.now ?? null;
    return { colour: c, now, n: now === null ? null : countOf(now), add, remove };
  });
}

/**
 * Whether the deck's basics are the button's answer now: each colour's count as the strip draws it against the answer's
 * (a colour the answer leaves out is 0). Null where a count is not known.
 */
export function matchesAnswer(g: GangView): boolean | null {
  const counts = basicsOf(g);
  if (counts.some((b) => b.n === null)) return null;
  return counts.every((b) => (g.answerSources.find((x) => x.colour === b.colour)?.n ?? 0) === b.n);
}

/** The settings listed that are no colour's basics (another module's): each drawn as a button of its own name. */
export function otherSettings(g: GangView): readonly SettingView[] {
  const basics = new Set(COLOURS.flatMap((c) => [settingKey("add", c), settingKey("remove", c)]));
  return g.settings.filter((s) => !basics.has(s.key));
}

/** The gang a page draws its strip for: the page's, unless the gang's drawer is open over it (it draws the strip then). */
export function stripOn(m: Model): GangView | null {
  if (m.shell.drawer === GANG_DRAWER) return null;
  return pageObs(m)?.gang ?? null;
}

/** A control's side on this form: a tap's on a phone (`screen.phone-press-size`), else the desk's. */
const sideOf = (box: DesignBox): number => (box.form === "phone" ? PHONE.tap : 32);

/** The strip's height on this form, the room a page leaves it at its foot: one row on the desk, two on a phone. */
export const stripHeight = (box: DesignBox): number => (box.form === "phone" ? 2 * PHONE.tap + PHONE.gap : 40);

/**
 * The basics and the button: for each colour its mark, its count and the two settings, then the button with its line.
 * A row that wraps where the box is narrow (a phone, the drawer): the button's line under the colours.
 */
export function GangStrip(props: { readonly gang: GangView; readonly send: Send<Shape>; readonly box: DesignBox }) {
  const side = sideOf(props.box);
  const phone = props.box.form === "phone";
  return (
    <div data-region="gang" className="row" style={{ gap: phone ? PHONE.gap : 14, alignItems: "center", justifyContent: "center", flexWrap: "wrap", rowGap: PHONE.gap / 2 }}>
      {basicsOf(props.gang).map((b) => (
        <BasicsOf key={b.colour} b={b} side={side} />
      ))}
      {otherSettings(props.gang).map((s) => (
        <ActionButton key={s.key} actionKey={s.key} control={CONTROL.setting(s.key)} tip={undefined} style={{ minHeight: side, textTransform: "none" }}>
          {s.name}
        </ActionButton>
      ))}
      <Balance key="button" answer={props.gang.answer} sources={props.gang.answerSources} line={props.gang.button?.gives ?? null} k={props.gang.button?.key ?? null} matches={matchesAnswer(props.gang)} side={side} phone={phone} />
    </div>
  );
}

/** One colour: take one out, its mark and count, add one. */
function BasicsOf(props: { readonly b: Basics; readonly side: number }) {
  const { b, side } = props;
  const word = COLOUR_WORD[b.colour];
  // What the count is, past its name (the first-timer read "Glow sources: the gang holds 3 Glow Sources" as circular).
  const tip = useTip({ title: `${word} sources`, line: `Basic sources in your deck, each laid gives one ${word} mana a turn. Add or take out as many as you like between fights.${b.now === null ? "" : ` Now ${b.now}.`}` }, { page: THING.term(TERM[b.colour]) });
  return (
    <span data-basics={b.colour} className="row" style={{ gap: 4, alignItems: "center", flexWrap: "nowrap" }}>
      <SettingButton s={b.remove} glyph={GANG_WORDS.remove} side={side} reason={GANG_WORDS.none(word)} />
      {/* A group, not a picture: it stands in a page that scrolls, and a picture below the fold read as cut (the slice's
          fixer, 2026-12-20: screen.phone-fits on the reward, the shop and the rest). */}
      <span {...tip} role="group" aria-label={b.now ?? word} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, minWidth: side, minHeight: side, justifyContent: "center", fontSize: "var(--fs-lg)" }}>
        <Glyph name={b.colour} size={20} />
        <span>{b.n ?? b.now ?? ""}</span>
      </span>
      <SettingButton s={b.add} glyph={GANG_WORDS.add} side={side} reason={undefined} />
    </span>
  );
}

/** A setting's control: its key sent as it is pressed, what it does and what it stands at in its tooltip. */
function SettingButton(props: { readonly s: SettingView | null; readonly glyph: string; readonly side: number; readonly reason: string | undefined }) {
  const s = props.s;
  const tip = useTip({ title: s?.name ?? props.reason ?? "", line: s?.now === undefined ? "" : `Now ${s.now}.` });
  return (
    <ActionButton actionKey={s?.key ?? null} control={s === null ? undefined : CONTROL.setting(s.key)} tip={s === null ? undefined : tip} reason={s === null ? props.reason : undefined} style={{ width: props.side, height: props.side, minWidth: props.side, minHeight: props.side, padding: 0, fontSize: "var(--fs-lg)", lineHeight: 1 }}>
      {props.glyph}
    </ActionButton>
  );
}

/**
 * The button: the module's act that sets the basics to its answer, and its answer beside it (under it on a phone), the
 * same line before the press and after it. Once the deck holds the answer the module offers no press, and the button
 * stands with why in its words, so the strip neither loses its line nor moves under the pointer (the slice's p1
 * lookers, 2026-12-20: pressed, the button and its line went, the strip re-centred and Drift's + came under the pointer).
 */
function Balance(props: { readonly k: string | null; readonly answer: string; readonly sources: GangView["answerSources"]; readonly line: string | null; readonly matches: boolean | null; readonly side: number; readonly phone: boolean }) {
  // The answer in words is the button's tip, pressed or not; at rest it is each colour's mark and count (LN2030). Not
  // offered, it says the sources match only where they do; else that the stop's choice comes first.
  const why = props.matches === false ? GANG_WORDS.notNow : GANG_WORDS.balanced;
  const said = props.line === null ? `${why} ${props.answer}` : `${props.line} ${props.answer}`;
  const tip = useTip({ title: GANG_WORDS.balanceTitle, line: said }, { page: THING.term(TERM.button) });
  return (
    <span className="row" style={{ gap: 8, alignItems: "center", flexWrap: props.phone ? "wrap" : "nowrap", justifyContent: "center" }}>
      <ActionButton actionKey={props.k} control={props.k === null ? undefined : CONTROL.button} tip={tip} reason={props.k === null ? said : undefined} style={{ minHeight: props.side }}>
        <Glyph name="source" size={18} /> {GANG_WORDS.balance}
      </ActionButton>
      <span data-button-line="" className="row display" style={{ gap: 8, alignItems: "center", flexWrap: "nowrap", fontSize: "var(--fs-lg)" }}>
        {props.sources.map((x) => (
          <span key={x.colour} data-answer-colour={x.colour} className="row" style={{ gap: 2, alignItems: "center", flexWrap: "nowrap" }}>
            <Glyph name={x.colour} size={18} />
            <span>{x.n}</span>
          </span>
        ))}
      </span>
    </span>
  );
}

/** The gang's cards, one entry a card at its tier: its face and how many the deck holds. */
export function gangCards(deck: readonly CardView[]): readonly { readonly face: CardFaceView; readonly uid: number; readonly n: number }[] {
  const byKey = new Map<string, { face: CardFaceView; uid: number; n: number }>();
  for (const c of deck) {
    const k = `${c.card}#${c.tier}`;
    const e = byKey.get(k);
    if (e === undefined) byKey.set(k, { face: c, uid: c.uid as number, n: 1 });
    else e.n++;
  }
  return [...byKey.values()];
}

/**
 * A gang card's face in the drawer: the hand's own on a desk (table.tsx `SIZES.desk.card`), two to a row in the drawer's
 * column, on either form. At 96 by 134 a source's two lines of words ran past the face at every text size (the shell's
 * fill.spec, Glow Source on fight-gang at 1024 by 768; the slice's integrator, 2026-12-20); the hand's face is the size
 * the fight's frames show those words fit.
 */
const DRAWER_CARD = { w: 120, h: 170 } as const;

/**
 * The gang (screens.json "Deck view"; T6's composed `gang` screen): the deck by card, each with how many the gang holds,
 * and between fights the strip, the sources set and the button pressed here as on the page. The strip stands first, over
 * the deck: under it, the deck's rows pushed its controls and counts past the window's foot at every size, where the
 * drawer's scroller does not end in the window (screen.clipping on run-gang; the slice's integrator, 2026-12-20).
 */
export function GangDrawer(props: ViewProps<Shape>) {
  const o = pageObs(props.model);
  if (o === null) return null;
  const cards = gangCards(o.run.deck);
  const gang = o.gang;
  return (
    <div data-region="gang-drawer" className="col" style={{ gap: 12, paddingBottom: 12 }}>
      <span style={{ fontSize: "var(--fs-md)" }}>
        <span data-value-of="deck">{o.run.deck.length}</span> {GANG_WORDS.cards}
      </span>
      {gang !== null && <GangStrip gang={gang} send={props.send} box={props.box} />}
      <div className="row" data-zone="deck" style={{ gap: 8, flexWrap: "wrap", justifyContent: "flex-start" }}>
        {cards.map((c) => (
          <span key={c.uid} className="col" style={{ alignItems: "center", gap: 2 }}>
            <Card face={faceOf(c.face, c.uid)} w={DRAWER_CARD.w} h={DRAWER_CARD.h} zone="deck" kindWord={false} tips />
            {c.n > 1 && <span className="display">×{c.n}</span>}
          </span>
        ))}
      </div>
    </div>
  );
}
