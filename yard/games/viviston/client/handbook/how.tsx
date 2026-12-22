// How it works: every rule in plain words, and under each what a player argues about, with the answer.

import { TURN } from "../../wiki/fight.ts";
import { RULED_ALL } from "../../wiki/rulings.ts";
import { BEGIN_RULES, FIGHT_RULES, RULE_LIST } from "../../wiki/pages.ts";
import type { Rule } from "../../wiki/words.ts";
import { TOLD_IN, sceneLines } from "../../wiki/source.ts";
import { BEGINS, GROUPS_SAY, HOW_SAY, QUESTIONS, STORY_SAY, STORY_TITLE } from "../../wiki/words.ts";
import { RuleMark, Say } from "./bits.tsx";
import { Shut } from "./stops.tsx";

const questionsOf = (id: string): readonly { readonly id: string; readonly q: string; readonly a: string }[] => QUESTIONS[id as keyof typeof QUESTIONS] ?? [];

function RuleOf({ r }: { readonly r: Pick<Rule, "id" | "name" | "short"> & { readonly more?: readonly string[] } }) {
  const asked = questionsOf(r.id), own = `t:${r.id}`, inFight = FIGHT_RULES.some((x) => x.id === r.id);
  return (
    <article className="hb-rule" id={`rule-${r.id}`}>
      <span className="hb-rule-mark"><RuleMark id={r.id} size={30} /></span>
      <div>
        <h3>{r.name}</h3>
        <p className="hb-short"><Say text={r.short} own={own} inFight={inFight} /></p>
        {(r.more ?? []).map((m) => <p key={m}><Say text={m} own={own} inFight={inFight} /></p>)}
        {asked.length > 0 && <dl>{asked.map((q) => <div key={q.id}><dt>{q.q}</dt><dd><Say text={q.a} own={own} inFight={inFight} /></dd></div>)}</dl>}
      </div>
    </article>
  );
}

export function HowShelf() {
  return (
    <div className="hb-how">
      <section className="hb-turn"><h2>{HOW_SAY.turnOf}</h2><div>{(["hers", "ends"] as const).map((k) => <article key={k}><h3>{HOW_SAY.turn[k]}</h3>{k === "ends" ? <ol>{TURN.ends.map((l) => <li key={l}><Say text={l} inFight /></li>)}</ol> : <ul>{TURN.hers.map((l) => <li key={l}><Say text={l} inFight /></li>)}</ul>}</article>)}<article><h3>{HOW_SAY.keysOf}</h3><ul>{HOW_SAY.keys.map((l) => <li key={l}>{l}</li>)}</ul></article></div></section>
      <section><h2>{HOW_SAY.words}</h2><ul className="hb-all">{RULED_ALL.map((l) => <li key={l}><Say text={l} inFight /></li>)}</ul><div>{FIGHT_RULES.map((r) => <RuleOf key={r.id} r={r} />)}</div></section>
      {(Object.keys(GROUPS_SAY) as (keyof typeof GROUPS_SAY)[]).map((g) => <section key={g}><h2>{GROUPS_SAY[g]}</h2><div>{RULE_LIST.filter((r) => r.group === g).map((r) => <RuleOf key={r.id} r={r} />)}</div></section>)}
      <section><h2>{BEGINS.group}</h2><div>{BEGIN_RULES.map((r) => <RuleOf key={r.id} r={r} />)}</div></section>
      <section><h2>{STORY_TITLE}</h2><div className="hb-told">{(Object.keys(STORY_SAY) as (keyof typeof STORY_SAY)[]).map((k) => <Shut key={k} what={STORY_SAY[k]}>{TOLD_IN[k].map((s) => <article key={s.picture}><p><i>{s.picture}</i></p>{sceneLines(s).map((l) => <p key={l}>{l}</p>)}</article>)}</Shut>)}</div></section>
    </div>
  );
}
export function RulePage({ id }: { readonly id: string }) {
  const r = RULE_LIST.find((x) => x.id === id) ?? FIGHT_RULES.find((x) => x.id === id) ?? BEGIN_RULES.find((x) => x.id === id);
  return r === undefined ? null : <article className="hb-page" data-kind="rule"><RuleOf r={r} /></article>;
}
