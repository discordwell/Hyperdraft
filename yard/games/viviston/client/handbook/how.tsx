// How it works: every rule in plain words, and under each what a player argues about, with the answer.

import { useState } from "react";
import { TURN } from "../../wiki/fight.ts";
import { RULED_ALL } from "../../wiki/rulings.ts";
import { BEGIN_RULES, FIGHT_RULES, RULE_LIST } from "../../wiki/pages.ts";
import { QUESTIONS } from "../../wiki/questions.ts";
import type { Rule } from "../../wiki/words.ts";
import { BEGINS, GROUPS_SAY, HOW_SAY } from "../../wiki/words.ts";
import { Asked, RuleMark, Say } from "./bits.tsx";

/** A phone, either way up: there the answers would make the page of all rules half as long again. */
/** Whether a finger is what this is used with. */
const byTouch = (): boolean => globalThis.matchMedia?.("(hover: none) and (pointer: coarse)").matches ?? false;
const onPhone = (): boolean => globalThis.matchMedia?.("(max-height: 460px), (max-width: 760px)").matches ?? false;

type Said = Pick<Rule, "id" | "name" | "short"> & { readonly more?: readonly string[] };

function RuleOf({ r, shut = false }: { readonly r: Said; readonly shut?: boolean }) {
  const own = `t:${r.id}`, inFight = FIGHT_RULES.some((x) => x.id === r.id);
  return (
    <article className="hb-rule" id={`rule-${r.id}`}>
      <span className="hb-rule-mark"><RuleMark id={r.id} size={30} /></span>
      <div>
        <h3>{r.name}</h3>
        <p className="hb-short"><Say text={r.short} own={own} inFight={inFight} /></p>
        {(r.more ?? []).map((m) => <p key={m}><Say text={m} own={own} inFight={inFight} /></p>)}
        <Asked of={own} inFight={inFight} bare shut={shut} />
      </div>
    </article>
  );
}

/** Two halves of about the same length, by their letters and the lines of their questions. */
function halves(rules: readonly Said[]): readonly (readonly Said[])[] {
  const long = rules.map((r) => 80 + r.short.length + (r.more ?? []).join("").length + 60 * (QUESTIONS[`t:${r.id}`]?.length ?? 0)), half = long.reduce((a, b) => a + b, 0) / 2;
  let so = 0;
  const cut = Math.max(1, long.findIndex((n) => (so += n) - n / 2 >= half));
  return [rules.slice(0, cut), rules.slice(cut)];
}

/** Rules in columns. Where their questions open, the columns are two that stay as they are, so that a line that opens moves only what is under it. */
const Rules = ({ of, shut }: { readonly of: readonly Said[]; readonly shut: boolean }) =>
  shut ? <div className="hb-halves">{halves(of).map((half, i) => <div key={i}>{half.map((r) => <RuleOf key={r.id} r={r} shut />)}</div>)}</div> : <div>{of.map((r) => <RuleOf key={r.id} r={r} />)}</div>;

export function HowShelf() {
  const [shut] = useState(onPhone);
  return (
    <div className="hb-how">
      <section className="hb-turn"><h2>{HOW_SAY.turnOf}</h2><div>{(["hers", "ends"] as const).map((k) => <article key={k}><h3>{HOW_SAY.turn[k]}</h3>{k === "ends" ? <ol>{TURN.ends.map((l) => <li key={l}><Say text={l} inFight /></li>)}</ol> : <ul>{TURN.hers.map((l) => <li key={l}><Say text={l} inFight /></li>)}</ul>}</article>)}{((touch) => <article><h3>{touch ? HOW_SAY.touchOf : HOW_SAY.keysOf}</h3><ul>{(touch ? HOW_SAY.touch : HOW_SAY.keys).map((l) => <li key={l}>{l}</li>)}</ul></article>)(byTouch())}</div></section>
      <section><h2>{HOW_SAY.words}</h2><ul className="hb-all">{RULED_ALL.map((l) => <li key={l}><Say text={l} inFight /></li>)}</ul><Rules of={FIGHT_RULES} shut={shut} /></section>
      {(Object.keys(GROUPS_SAY) as (keyof typeof GROUPS_SAY)[]).map((g) => <section key={g}><h2>{GROUPS_SAY[g]}</h2><Rules of={RULE_LIST.filter((r) => r.group === g)} shut={shut} /></section>)}
      <section><h2>{BEGINS.group}</h2><Rules of={BEGIN_RULES} shut={shut} /></section>
    </div>
  );
}
export function RulePage({ id }: { readonly id: string }) {
  const r = RULE_LIST.find((x) => x.id === id) ?? FIGHT_RULES.find((x) => x.id === id) ?? BEGIN_RULES.find((x) => x.id === id);
  return r === undefined ? null : <article className="hb-page" data-kind="rule"><RuleOf r={r} /></article>;
}
