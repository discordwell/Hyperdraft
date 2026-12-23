// Lint 6's run model: every way a run can set and read flags (rules 103-107,
// 114-122, 139, 141), searched exhaustively over the content's own acts,
// leads and cases, so the lint can ask whether each read can see its flag
// and each write can be read later in some run.
//
// A run, as the model plays it: each act starts with one of its cold opens;
// then, in any order, it follows leads that are open (a follow-up once a case
// that lists it has closed) to cases that can still be played, and lets
// consequence leads go cold; then, once the midpoint has closed (rule 120),
// the boss case its variants choose. A played case closes; what it writes
// depends on which of its maybe-events happen (a rival's result, the optional
// step, intents and on-fill effects that set flags) and on the flags its
// `if`s read. Days are not modelled, so the model allows more orders than a
// real run does: a read it calls dead is dead, a read it calls live may still
// need a lucky calendar. Cases and leads that neither touch a flag nor lead to
// one that does are left out, which keeps the search small. The act's calendar
// (rule 185) sets its flags by the day alone, so its reads and writes are
// judged apart from the search: each read is live, and each write is read when
// some case reads its flag.

import type { ActDef, BossDef, CaseDef, CaseId, Condition, Content, Effect, FlagId, LeadDef, LeadId, PatternSwap } from "@yard/core";
import { bossesOf, caseEffects, caseSlots, caseSteps, casesOfBoss, enemiesOfCase, lateCasesOf, midpointsOf, opsIn } from "@yard/core";

/** Where a read or a write is, as the lint names it. */
type Site = string;
type Located = { readonly flag: FlagId; readonly site: Site };

/** When in an encounter a read or write happens: as it starts, while it is played, or as it closes. */
type Stage = 0 | 1 | 2;
type Staged = Located & { readonly stage: Stage };

type CaseFlags = {
  readonly starts: readonly Located[];
  /** Effects that may or may not happen, each with the flags its `if`s read. */
  readonly maybe: readonly { readonly site: Site; readonly effect: Effect }[];
  readonly onClose: Effect;
};

const flagConditions = (conds: readonly (Condition | null)[]): FlagId[] => conds.flatMap((c) => (c !== null && c.cond === "flag" ? [c.flag] : []));
const effectReads = (effect: Effect): FlagId[] => flagConditions(opsIn(effect).flatMap((op) => (op.op === "if" ? [op.cond] : [])));
const effectWritesAny = (effect: Effect): boolean => opsIn(effect).some((op) => op.op === "setFlag");

/** The flags the last act's ending reads (ActDef.ending). */
const endingFlags = (act: Content["acts"][number]): FlagId[] => [...new Set((act.ending ?? []).flatMap((slot) => slot.flatMap((c) => flagConditions(c.when))))];
/** Rule 190: the flags an act's carried pieces read as it starts (ActDef.carried). */
const carriedFlags = (act: Content["acts"][number]): FlagId[] => [...new Set((act.carried ?? []).flatMap((c) => flagConditions(c.when)))];
/** Rule 186: the act's closing cutscene, after its boss case's rewards, chooses its pictures by flags as the ending does. */
const closingFlags = (act: Content["acts"][number]): FlagId[] => [...new Set((act.closing ?? []).flatMap((slot) => slot.flatMap((c) => flagConditions(c.when))))];

/** The flags an act's calendar sets (rule 185). */
const calendarFlags = (content: Content): ReadonlySet<FlagId> => new Set(content.acts.flatMap((a) => (a.calendar ?? []).map((c) => c.flag)));

/**
 * A case's flag reads and writes, by stage. Reads of the calendar's flags (rule 185) are left out of the search and kept
 * apart: the calendar sets them by the day, which the model does not play, so they would only multiply its states.
 */
function caseFlags(content: Content, def: CaseDef, calendar: ReadonlySet<FlagId> = new Set(), byCalendar: Located[] = []): CaseFlags {
  const enemies = [...enemiesOfCase(content, def)].map((id) => content.enemies[id]!);
  const starts: Located[] = [];
  const start = (r: Located) => (calendar.has(r.flag) ? byCalendar : starts).push(r);
  const swaps = (site: Site, swapsOf: readonly PatternSwap[]) => {
    for (const s of swapsOf) if (s.when.swap === "flag") start({ flag: s.when.flag, site });
  };
  swaps(`case ${def.id} scene swap`, def.scene.pattern?.swaps ?? []);
  for (const e of enemies) swaps(`enemy ${e.id} swap`, e.pattern.swaps);
  for (const slot of caseSlots(def)) if (slot.ifFlag !== undefined) start({ flag: slot.ifFlag, site: `case ${def.id} enemy ${slot.enemy} if` });
  for (const s of caseSteps(def)) for (const sp of s.startProgress) start({ flag: sp.flag, site: `case ${def.id} step ${s.key} start` });
  // Rule 141 (Her Mark 4c): a start from a group of flags reads each of them (the Ball's exhibits).
  for (const s of caseSteps(def)) for (const sf of s.startFrom ?? []) if ("flags" in sf) for (const flag of sf.flags) start({ flag, site: `case ${def.id} step ${s.key} start` });
  const maybe: { site: Site; effect: Effect }[] = [];
  const add = (site: Site, effect: Effect) => {
    if (effectWritesAny(effect) || effectReads(effect).length > 0) maybe.push({ site, effect });
  };
  for (const a of def.scene.pattern?.actions ?? []) add(`case ${def.id} scene ${a.id}`, a.effect);
  for (const e of enemies) {
    for (const a of e.pattern.actions) add(`enemy ${e.id} ${a.id}`, a.effect);
    for (const t of e.triggers) {
      add(`enemy ${e.id} ${t.on}`, t.effect);
      // A trigger's condition is read as it fires, like an `if` around its effect.
      for (const flag of flagConditions([t.when])) maybe.push({ site: `enemy ${e.id} ${t.on} when`, effect: [{ op: "if", cond: { cond: "flag", flag, set: true }, then: [], else: [] }] });
    }
  }
  for (const s of caseSteps(def)) add(`case ${def.id} step ${s.key} onFill`, s.onFill);
  if (def.optional !== null) add(`case ${def.id} optional`, def.optional.reward);
  if (def.rival !== null) add(`case ${def.id} rival`, def.rival.result);
  return { starts, maybe, onClose: def.onClose };
}

/** Every flag a case reads, at any stage (the run layer's caseReads, rule 118), the calendar's left out as caseFlags leaves them. */
function caseReads(content: Content, def: CaseDef, calendar: ReadonlySet<FlagId>): Set<FlagId> {
  const f = caseFlags(content, def, calendar);
  return new Set([...f.starts.map((s) => s.flag), ...f.maybe.flatMap((m) => effectReads(m.effect)), ...effectReads(f.onClose)]);
}

/** The ways an effect can go given the flags: per way, the flags its `if`s read and the flags it sets. A non-flag `if` can go either way. */
function effectWays(effect: Effect, flags: ReadonlySet<FlagId>): { reads: FlagId[]; writes: FlagId[] }[] {
  let ways: { reads: FlagId[]; writes: FlagId[] }[] = [{ reads: [], writes: [] }];
  for (const op of effect) {
    if (op.op === "setFlag") ways = ways.map((w) => ({ reads: w.reads, writes: [...w.writes, op.flag] }));
    else if (op.op === "delay") ways = ways.flatMap((w) => effectWays(op.effect, flags).map((x) => ({ reads: [...w.reads, ...x.reads], writes: [...w.writes, ...x.writes] })));
    else if (op.op === "rewriteStep") ways = ways.flatMap((w) => effectWays("goals" in op.to ? op.to.onFill : [], flags).map((x) => ({ reads: [...w.reads, ...x.reads], writes: [...w.writes, ...x.writes] })));
    else if (op.op === "if") {
      const read = op.cond.cond === "flag" ? [op.cond.flag] : [];
      const branches = op.cond.cond === "flag" ? [flags.has(op.cond.flag) === op.cond.set ? op.then : op.else] : [op.then, op.else];
      ways = ways.flatMap((w) => branches.flatMap((b) => effectWays(b, flags).map((x) => ({ reads: [...w.reads, ...read, ...x.reads], writes: [...w.writes, ...x.writes] }))));
    }
  }
  return ways;
}

type Play = { readonly flags: ReadonlySet<FlagId>; readonly reads: readonly Staged[]; readonly writes: readonly Staged[] };

/** Every way a case can close from these flags. */
function playCase(c: CaseId, cf: CaseFlags, flags: ReadonlySet<FlagId>): Play[] {
  const onClose = `case ${c} onClose`;
  const starts: Staged[] = cf.starts.map((s) => ({ ...s, stage: 0 }));
  // Each maybe-event happens or not; one that happens goes one of its ways. Order among them is free.
  let during: { writes: Staged[]; fired: { site: Site; effect: Effect }[] }[] = [{ writes: [], fired: [] }];
  for (const m of cf.maybe) {
    during = during.flatMap((d) => [d, ...effectWays(m.effect, flags).map((w) => ({ writes: [...d.writes, ...w.writes.map((flag): Staged => ({ flag, site: m.site, stage: 1 }))], fired: [...d.fired, m] }))]);
  }
  return during.flatMap((d) => {
    const mid = new Set([...flags, ...d.writes.map((w) => w.flag)]);
    const duringReads: Staged[] = d.fired.flatMap((m) => effectWays(m.effect, mid).flatMap((w) => w.reads).map((flag): Staged => ({ flag, site: m.site, stage: 1 })));
    return effectWays(cf.onClose, mid).map((w): Play => {
      const closeReads = w.reads.map((flag): Staged => ({ flag, site: onClose, stage: 2 }));
      const end = new Set([...mid, ...w.writes]);
      return {
        flags: end,
        reads: [...starts, ...duringReads, ...closeReads].filter((r) => (r.stage === 0 ? flags : mid).has(r.flag)),
        writes: [...d.writes, ...w.writes.map((flag): Staged => ({ flag, site: onClose, stage: 2 }))],
      };
    });
  });
}

// ---------------------------------------------------------------------------
// The search

type State = {
  readonly act: number;
  readonly phase: "open" | "board" | "late" | "boss";
  readonly flags: ReadonlySet<FlagId>;
  readonly closed: ReadonlySet<CaseId>;
  readonly used: ReadonlySet<LeadId>;
};

/** One thing a run does next: the state after it (null once the last act's boss has closed), what it read and wrote, and the boss case it chose. */
type Step = { readonly next: State | null; readonly reads: readonly Staged[]; readonly writes: readonly Staged[]; readonly boss: string | null };

export type FlagRuns = {
  /** Every read, as `flag @ site`, and whether some run reaches it with its flag set. */
  readonly reads: ReadonlyMap<string, boolean>;
  /** Every write, as `flag @ site`, and whether some run reads its flag after it writes it. */
  readonly writes: ReadonlyMap<string, boolean>;
  /** Each act's boss variants and fallback (`act N boss <case>`), and whether some run's flags choose it. */
  readonly bosses: ReadonlyMap<string, boolean>;
};

const routeCases = (l: LeadDef): CaseId[] => (l.target.kind === "case" ? [l.target.case] : l.target.routes.map((r) => r.case));

/** `search` false: every read and write by its site and nothing of what a run reaches, for a check that asks only what is there. */
export function flagRuns(content: Content, search = true): FlagRuns {
  const cases = Object.values(content.cases);
  const leads = Object.values(content.leads);
  const calendar = calendarFlags(content);
  const byCalendar: Located[] = [];
  const flagsOf = new Map(cases.map((c) => [c.id, caseFlags(content, c, calendar, byCalendar)]));
  const readsOf = new Map(cases.map((c) => [c.id, caseReads(content, c, calendar)]));
  const consequences = leads.filter((l) => l.cold.cold === "consequence");

  // Cases and leads that matter: those touching flags, the targets of consequence leads, and what leads to them.
  const touches = (c: CaseDef) => readsOf.get(c.id)!.size > 0 || caseEffects(c).some(effectWritesAny) || flagsOf.get(c.id)!.maybe.some((m) => effectWritesAny(m.effect));
  const relevant = new Set<CaseId>(cases.filter((c) => touches(c) || consequences.some((l) => routeCases(l).includes(c.id))).map((c) => c.id));
  for (const act of content.acts) for (const l of midpointsOf(act)) relevant.add(routeCases(content.leads[l]!)[0]!);
  // Rule 107 (Her Mark 4b): an act's late case, day 11, is played in every run that reaches it.
  for (const act of content.acts) for (const c of lateCasesOf(act)) relevant.add(c);
  for (let grew = true; grew; ) {
    grew = false;
    for (const c of cases) {
      if (relevant.has(c.id)) continue;
      if (c.followUps.some((f) => routeCases(content.leads[f]!).some((x) => relevant.has(x)))) {
        relevant.add(c.id);
        grew = true;
      }
    }
  }
  const boardLeads = (act: number) => leads.filter((l) => l.act === act && routeCases(l).some((c) => relevant.has(c)));

  const playable = (s: State, c: CaseId): boolean =>
    content.cases[c]!.street || (!s.closed.has(c) && !consequences.some((l) => l.cold.cold === "consequence" && s.flags.has(l.cold.flag) && routeCases(l).includes(c)));
  const open = (s: State, l: LeadDef): boolean =>
    !s.used.has(l.id) && (l.kind !== "followUp" || cases.some((c) => s.closed.has(c.id) && c.followUps.includes(l.id)));

  /** The run layer's flagStillRead: a playable case of this act on the board, this act's boss, or a later act reads it. */
  const stillRead = (s: State, flag: FlagId): boolean =>
    content.acts.some((act) => act.act >= s.act && (bossesOf(act).some((b) => b.variants.some((v) => flagConditions(v.when).includes(flag))) || [...bossesOf(act).flatMap(casesOfBoss), ...lateCasesOf(act)].some((c) => readsOf.get(c)!.has(flag)))) ||
    cases.some((c) => c.tier !== "boss" && (c.act > s.act || (c.act === s.act && s.phase === "board" && playable(s, c.id))) && readsOf.get(c.id)!.has(flag));

  const key = (s: State) => `${s.act}/${s.phase}/${[...s.flags].sort().join(",")}/${[...s.closed].sort().join(",")}/${[...s.used].sort().join(",")}`;
  const plays = (s: State, c: CaseId, next: (flags: ReadonlySet<FlagId>, closed: ReadonlySet<CaseId>) => State | null, boss: string | null = null): Step[] =>
    playCase(c, flagsOf.get(c)!, s.flags).map((p) => ({ next: next(p.flags, new Set([...s.closed, c])), reads: p.reads, writes: p.writes, boss }));

  /** Every way one of the act's bosses can go from here (a run is dealt one of them). */
  const playBoss = (s: State, act: ActDef, boss: BossDef, nextAct: ActDef | undefined): Step[] => {
    const reads: Staged[] = [];
    // Rule 193 (Her Mark 4c): the last boss's form is the kit's, which flags do not decide, so each form the kit can
    // make is played; a form flags choose (Acts 1 and 2) is the one. Before the house the model read a piece condition
    // as false and reached only its fallback.
    const chosen: CaseId[] = [];
    for (const v of boss.variants) {
      for (const flag of flagConditions(v.when)) if (s.flags.has(flag)) reads.push({ flag, site: `act ${act.act} boss variant ${v.case}`, stage: 0 });
      if (!v.when.every((c) => c.cond !== "flag" || s.flags.has(c.flag) === c.set)) continue;
      chosen.push(v.case);
      if (v.when.every((c) => c.cond === "flag")) break;
    }
    if (chosen.length === 0) chosen.push(boss.fallback);
    const after = (flags: ReadonlySet<FlagId>): State | null => (nextAct === undefined ? null : { act: nextAct.act, phase: "open", flags, closed: new Set(), used: new Set() });
    // The last act's ending (ActDef.ending, run-whole.md R9) reads its flags as the boss case closes, and so does every
    // act's closing cutscene (rule 186): Act 2's dawn shows Walt with walt_home (story v2 C4). Before C4 no closing read
    // a flag, so the model left closings out and called Say Nell's name's walt_home a write nothing reads.
    const ending = nextAct === undefined ? endingFlags(act) : [];
    const closing = closingFlags(act);
    return chosen.flatMap((form) =>
      playCase(form, flagsOf.get(form)!, s.flags).map((p) => ({
        next: after(p.flags),
        reads: [
          ...reads,
          ...p.reads,
          ...ending.filter((flag) => p.flags.has(flag)).map((flag): Staged => ({ flag, site: `act ${act.act} ending`, stage: 2 })),
          ...closing.filter((flag) => p.flags.has(flag)).map((flag): Staged => ({ flag, site: `act ${act.act} closing`, stage: 2 })),
        ],
        writes: p.writes,
        boss: `act ${act.act} boss ${form}`,
      })),
    );
  };

  const steps = (s: State): Step[] => {
    const act = content.acts.find((a) => a.act === s.act)!;
    const nextAct = content.acts.find((a) => a.act > s.act);
    if (s.phase === "open") {
      // Rule 190 (Her Mark 4c): the act's carried pieces read earlier acts' flags as it starts (Act 3's chalk from Act 1).
      const carried = carriedFlags(act).filter((flag) => s.flags.has(flag)).map((flag): Staged => ({ flag, site: `act ${act.act} carried`, stage: 0 }));
      return act.coldOpens
        .flatMap((c) => (relevant.has(c) ? plays(s, c, (flags, closed) => ({ ...s, phase: "board", flags, closed })) : [{ next: { ...s, phase: "board" as const }, reads: [], writes: [], boss: null }]))
        .map((st) => ({ ...st, reads: [...carried, ...st.reads] }));
    }
    // Rule 107: day 11's late case (Act 2's Last Rally), between the board and the boss. Before Her Mark 4b no act had one,
    // and the model played none: the Rally's lapel_lamp was a write no run reached, and the Ball's read of it dead.
    if (s.phase === "late") {
      return lateCasesOf(act).flatMap((late) => plays(s, late, (flags, closed) => ({ ...s, phase: "boss", flags, closed })));
    }
    if (s.phase === "boss") {
      return bossesOf(act).flatMap((b) => playBoss(s, act, b, nextAct));
    }
    const out: Step[] = [];
    if (midpointsOf(act).some((l) => s.closed.has(routeCases(content.leads[l]!)[0]!))) out.push({ next: { ...s, phase: act.lateCase === undefined ? "boss" : "late" }, reads: [], writes: [], boss: null });
    for (const l of boardLeads(s.act)) {
      if (!open(s, l)) continue;
      const used = l.kind === "street" ? s.used : new Set([...s.used, l.id]);
      for (const c of routeCases(l)) if (playable(s, c) && relevant.has(c)) out.push(...plays(s, c, (flags, closed) => ({ ...s, flags, closed, used })));
      if (l.cold.cold === "consequence" && l.kind !== "midpoint" && routeCases(l).every((c) => !s.closed.has(c))) {
        const flag = l.cold.flag;
        const sets = stillRead(s, flag);
        out.push({ next: { ...s, used, flags: sets ? new Set([...s.flags, flag]) : s.flags }, reads: [], writes: sets ? [{ flag, site: `lead ${l.id} cold`, stage: 2 }] : [], boss: null });
      }
    }
    return out;
  };

  const at = (x: Located) => `${x.flag} @ ${x.site}`;
  const reads = new Map<string, boolean>();
  const writes = new Map<string, boolean>();
  const bosses = new Map<string, boolean>();
  for (const act of content.acts) for (const c of bossesOf(act).flatMap(casesOfBoss)) bosses.set(`act ${act.act} boss ${c}`, false);
  for (const c of cases) {
    const f = flagsOf.get(c.id)!;
    for (const r of f.starts) reads.set(at(r), false);
    for (const m of f.maybe) {
      for (const flag of effectReads(m.effect)) reads.set(at({ flag, site: m.site }), false);
      for (const op of opsIn(m.effect)) if (op.op === "setFlag") writes.set(at({ flag: op.flag, site: m.site }), false);
    }
    for (const flag of effectReads(c.onClose)) reads.set(at({ flag, site: `case ${c.id} onClose` }), false);
    for (const op of opsIn(c.onClose)) if (op.op === "setFlag") writes.set(at({ flag: op.flag, site: `case ${c.id} onClose` }), false);
  }
  for (const l of consequences) if (l.cold.cold === "consequence") writes.set(at({ flag: l.cold.flag, site: `lead ${l.id} cold` }), false);
  for (const act of content.acts) for (const v of bossesOf(act).flatMap((b) => b.variants)) for (const flag of flagConditions(v.when)) reads.set(at({ flag, site: `act ${act.act} boss variant ${v.case}` }), false);
  for (const flag of endingFlags(content.acts[content.acts.length - 1]!)) reads.set(at({ flag, site: `act ${content.acts[content.acts.length - 1]!.act} ending` }), false);
  for (const act of content.acts) for (const flag of carriedFlags(act)) reads.set(at({ flag, site: `act ${act.act} carried` }), false);

  // Depth first with memo: the flags some run reads after each state. A street case played again changes nothing, so a state met while its own search runs adds nothing.
  const memo = new Map<string, ReadonlySet<FlagId>>();
  const searching = new Set<string>();
  const readLater = (s: State): ReadonlySet<FlagId> => {
    const k = key(s);
    const known = memo.get(k);
    if (known !== undefined) return known;
    if (searching.has(k)) return new Set();
    searching.add(k);
    const out = new Set<FlagId>();
    for (const st of steps(s)) {
      if (st.boss !== null) bosses.set(st.boss, true);
      const later = st.next === null ? new Set<FlagId>() : readLater(st.next);
      for (const r of st.reads) {
        reads.set(at(r), true);
        out.add(r.flag);
      }
      for (const w of st.writes) {
        const readInCase = st.reads.some((r) => r.flag === w.flag && r.stage >= w.stage && r.stage > 0);
        if (readInCase || later.has(w.flag)) writes.set(at(w), true);
      }
      for (const f of later) out.add(f);
    }
    searching.delete(k);
    memo.set(k, out);
    return out;
  };
  if (search) readLater({ act: content.acts[0].act, phase: "open", flags: new Set(), closed: new Set(), used: new Set() });
  // Rule 185: a case that reads a calendar flag is seen with it set whenever it is played on or after the flag's day, and
  // the calendar's write is read whenever some case reads its flag.
  for (const r of byCalendar) reads.set(at(r), true);
  for (const act of content.acts) for (const c of act.calendar ?? []) writes.set(at({ flag: c.flag, site: `act ${act.act} calendar day ${c.from}` }), byCalendar.some((r) => r.flag === c.flag));
  return { reads, writes, bosses };
}
