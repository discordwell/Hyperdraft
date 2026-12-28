// What a fight's odd rule folds into (Says.tsx): a tab of the same paper, out from under the end of the case's file, with a
// thing of the place on it and what counts of it now (mechanics rooms/rule.ts `RuleSign`): the boat and what it weighs, the
// candle and what is left of it, the hook and whose head it is over. Pointed at, or held by a finger, it says the whole
// rule again. The owner, 2026-12-23: "an icon with numbers is all you need".

import type { Sym as CardSym } from "@yard/core";
import type { CaseView, RuleSign as Sign } from "@yard/mechanics";
import { wholeRule } from "@yard/mechanics";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { Art } from "../shared/ui/Art.tsx";
import { StruckSymbol } from "../shared/ui/Glyph.tsx";
import { EnemyFace, PersonFace } from "../shared/ui/Face.tsx";
import { Drawing, Strike, Sym } from "../shared/ui/Sym.tsx";
import { useTapPad } from "../shared/ui/TapPad.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import type { TipWords } from "../shared/ui/Tip.tsx";
import type { EncounterModel } from "./model.ts";
import { ruleDrawing } from "./rule-things.ts";
import { SLIP } from "../shared/layout/encounter.ts";
import { pageOfCase } from "../shared/wiki/pages.ts";

/** A hand of cards against a dealer's number (a room rule's `pot`): what each card left in your hand is worth to it. */
type Pot = { readonly number: number; readonly cards: readonly (readonly [uid: number, worth: number])[] };
/** What of a rule's view the sign draws beside its picture: the symbols that count for nothing this turn, and the dealer's number. */
type Now = { readonly dead?: readonly CardSym[]; readonly pot?: Pot };

const viewOf = (m: EncounterModel): CaseView | undefined => m.enc.mech?.["case"] as CaseView | undefined;

/** The rule's words as the sign explains them, or null where it has nothing left to say. */
export function signWords(m: EncounterModel): TipWords | null {
  const says = viewOf(m)?.says;
  if (says === undefined || (says.sign.off === true && says.short === "")) return null;
  const pot = potNow(m), page = pageOfCase(m.enc.case.id);
  // Where the number counts what is left, it is said first what it counts, and the rule after it.
  if (says.count !== undefined) return { page, title: says.count, line: says.news === true ? `${says.short}. ${wholeRule(says)}` : wholeRule(says) };
  const title = pot !== null ? `He has ${pot.number}, you hold ${pot.yours}` : says.short === "" ? "The odd rule here" : says.short;
  return { page, title, line: wholeRule(says) };
}

/** What the large slip leaves out (`Says.more`), for whoever points at it; null where it says all there is. */
export function moreWords(m: EncounterModel): TipWords | null {
  const more = viewOf(m)?.says?.more, words = signWords(m);
  return more === undefined || words === null ? null : { ...words, line: more };
}

/** What you hold against the dealer's number if the turn ends with this pitch. */
function potNow(m: EncounterModel): { readonly number: number; readonly yours: number } | null {
  const pot = (viewOf(m)?.now as Now | null | undefined)?.pot;
  if (pot === undefined) return null;
  const yours = pot.cards.reduce((n, [uid, worth]) => n + (m.hand.some((h) => h.uid === uid && !h.staged) ? worth : 0), 0);
  return { number: pot.number, yours };
}

/** Whose head it is over, small. */
function Who(props: { readonly m: EncounterModel; readonly who: NonNullable<Sign["who"]>; readonly size: number }) {
  const { m, who, size } = props;
  if (who === "you") return <PersonFace person="augie" act={m.act} size={size} ring="var(--on-spot)" />;
  const enemy = m.enc.enemies.find((e) => e.uid === who);
  return enemy === undefined ? null : <EnemyFace enemy={m.drawnAs(who) ?? enemy.enemy} act={m.act} size={size} ring="var(--on-spot)" />;
}

/** The number on the sign now: what you hold against the dealer's, or what the rule counts. */
const countOf = (m: EncounterModel): number | string | undefined => {
  const pot = potNow(m);
  return pot === null ? viewOf(m)!.says!.sign.n : `${pot.yours}/${pot.number}`;
};

/** How much larger than a drawing a relic's own picture is there: it has to be known again on the shelf. */
const RELIC = 1.5;

/** The relic that lies there, as it is drawn everywhere. The sign's own words say what it does. */
function RelicPicture(props: { readonly relic: string; readonly act: number; readonly size: number }) {
  return (
    <span data-relic-id={props.relic} data-drawing={props.relic} style={{ display: "block", width: props.size, height: props.size }}>
      <Art assetKey={`relic/${props.relic}`} act={props.act} fit="contain" />
    </span>
  );
}

/** The sign's picture and what counts of it now, without the paper under them. */
function Things(props: { readonly m: EncounterModel; readonly size: number }) {
  const { m, size } = props;
  const sign = viewOf(m)!.says!.sign;
  const dead = (viewOf(m)?.now as Now | null | undefined)?.dead ?? [];
  const pot = potNow(m);
  const n = countOf(m);
  // What the count comes to if the turn ends as it stands, where the rule tells it: at The Pot he sees which blow to stop before he lays a card.
  const store = useStore(), { staging, busy } = useSnap();
  const plan = busy ? undefined : store.currentSession()?.plan(staging.spend, false, staging.sent);
  const then = plan?.comesTo;
  /** The case closes with that count: what it comes to is done with, and asks nothing more. Regression (a new player at Down Number Nine, 2026-12-28): the sign went to 5 beside a step of 4 that was full, and he could not tell whether 4 was enough. */
  const settled = pot === null && then !== undefined && plan!.closes;
  return (
    <>
      <span className="enc-sign-pic">
        {sign.relic === undefined ? <Drawing svg={ruleDrawing(sign.pic)} size={size} name={sign.pic} /> : <RelicPicture relic={sign.relic} act={m.act} size={size * RELIC} />}
        {sign.off === true && <Strike />}
      </span>
      {sign.off !== true && (
        <>
          {n !== undefined && (
            <span key={n} className="enc-sign-n" data-ticks="odd">
              {n}
            </span>
          )}
          {then !== undefined && then !== n && <span className="enc-sign-n" data-preview="true" data-sign-then={then}>→ {then}</span>}
          {settled && <Sym name="tick" size={size * 0.8} />}
          {sign.who !== undefined && <Who m={m} who={sign.who} size={size * 1.1} />}
          {sign.then !== undefined && (
            <>
              <Sym name="chevron" size={size * 0.6} />
              <Who m={m} who={sign.then} size={size * 0.85} />
            </>
          )}
          {sign.word !== undefined && <span className="enc-sign-word">{sign.word}</span>}
          {(sign.done === true || (pot !== null && pot.yours >= pot.number)) && <Sym name="tick" size={size * 0.8} />}
          {dead.map((x) => (
            <StruckSymbol key={x} name={x} size={size * 0.9} />
          ))}
        </>
      )}
    </>
  );
}

export function RuleSign(props: { readonly m: EncounterModel; readonly words: TipWords; /** The picture's size, in pixels. */ readonly size: number; readonly reduced: boolean }) {
  const { m, words, size } = props;
  const tip = useTip(words, { reduced: props.reduced });
  const pad = useTapPad(true);
  const sign = viewOf(m)!.says!.sign;
  return (
    <span {...tip} data-rule-sign={sign.pic} data-sign-n={sign.off === true ? undefined : countOf(m)} data-sign-off={sign.off === true ? "true" : undefined} role="img" aria-label={`${words.title}. ${words.line}`} className="enc-sign-paper" style={{ fontSize: size, ...pad.style }}>
      <Things m={m} size={size} />
      {pad.node}
    </span>
  );
}

/** How large the sign stands at the head of the rule's own words, in parts of their letters. */
const HEAD = 1.25;

/**
 * The sign at the head of the slip, before the rule's words: what they speak of (the candle and its 6, the dealer's number)
 * is read with them, wherever in the picture it is, and is known again once the slip has folded into it. A line round it
 * keeps its number out of the sentence.
 */
export function SignHead(props: { readonly m: EncounterModel; /** The slip's letters, in pixels. */ readonly size: number }) {
  const size = props.size * HEAD;
  return (
    <span className="enc-sign-head" aria-hidden="true" style={{ fontSize: size }}>
      <Things m={props.m} size={size} />
    </span>
  );
}

/** How many letters of the slip's own that sign takes the place of. */
function headLetters(view: CaseView | undefined): number {
  const sign = view?.says?.sign;
  if (sign === undefined) return 0;
  const pot = (view!.now as Now | null | undefined)?.pot;
  const written = pot !== undefined ? 5 : sign.off === true ? 0 : String(sign.n ?? "").length + (sign.word?.length ?? 0) + (sign.who === undefined ? 0 : 3) + (sign.then === undefined ? 0 : 3) + (sign.done === true ? 2 : 0);
  const dead = (view!.now as Now | null | undefined)?.dead?.length ?? 0;
  const picture = sign.relic === undefined ? 1.3 : 1.3 * RELIC;
  return Math.ceil(((picture + 0.42 * written + 1.1 * dead) * HEAD + 1.3) / SLIP.wide);
}

/** The rule's line as its slip is reckoned with it (shared/layout/encounter.ts `slipTall`): the sign at its head is one long word. */
export function ruleWords(view: CaseView | undefined, line: string): string {
  const n = headLetters(view);
  return n === 0 ? line : `${"#".repeat(n)} ${line}`;
}
