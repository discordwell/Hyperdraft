// The game's own strings, walked from its tables: the content (cases, leads, enemies, cards, relics, people, flags,
// acts), the story between cases (noirStory), the board's hooks, the city, the words and statuses, and the wiki's
// data. Every row's key is the table's own path to the string, so a later tool can find it again by key.

import type { ActDef, ActNo, CaseDef, CastRef, Condition, Content, EndingSays, EndingSlot, Game, LeadDef, Line, TextCtx } from "../../packages/core/src/index.ts";
import type { Effect, Op } from "../../packages/core/src/index.ts";
import { actionText, cardTextAt, opsIn, relicText, upgradeText } from "../../packages/core/src/index.ts";
import type { CaseStory, ChannelId, Speaker, Story, Words } from "../../packages/content-noir/src/index.ts";
import { leadHooks, noirCity, noirStatuses, noirWords, wiki } from "../../packages/content-noir/src/index.ts";
import type { Pictures } from "./pictures.ts";
import type { Kind, Rows, Status } from "./rows.ts";
import { PHASE } from "./rows.ts";

type Ctx = {
  readonly rows: Rows;
  readonly game: Game;
  readonly story: Story;
  readonly pics: Pictures;
};

const ACT_WORD: Readonly<Record<ActNo, string>> = { 1: "Act 1", 2: "Act 2", 3: "Act 3", 4: "Act 4" };

/** A flag condition in a player's words: "with letter_burned", "without ragman_warned". */
const condText = (c: Condition): string => (c.cond === "flag" ? `${c.set ? "with" : "without"} ${c.flag}` : c.cond === "piece" ? `${c.held ? "with" : "without"} the ${c.kind}` : c.cond);
const condsText = (cs: readonly Condition[]): string => cs.map(condText).join(" and ");

function speakerName(ctx: Ctx, s: Speaker | ChannelId): string {
  if (s === "augie") return "Augie";
  const channel = ctx.story.channels.find((c) => c.id === s);
  if (channel !== undefined) return channel.speaker !== undefined ? speakerName(ctx, channel.speaker) : `the ${s} channel`;
  const id = s.replace(/^bust\//, "");
  const person = Object.values(ctx.game.content.people).find((p) => p.id === id);
  return person?.name ?? ctx.pics.person(id);
}

function lineWho(content: Content, l: Line): string {
  const w = l.who;
  if (w.by === "augie") return "Augie";
  if (w.by === "person") return content.people[w.person]?.name ?? w.person;
  return w.cast ?? content.enemies[w.enemy]?.name ?? w.enemy;
}

/** The leads that reach each case, and the case each follow-up lead comes from. */
function relations(content: Content) {
  const leadsTo = new Map<string, LeadDef[]>();
  for (const l of Object.values(content.leads)) {
    const cases = l.target.kind === "case" ? [l.target.case] : l.target.routes.map((r) => r.case);
    for (const c of cases) leadsTo.set(c, [...(leadsTo.get(c) ?? []), l]);
  }
  const followOf = new Map<string, string>();
  for (const c of Object.values(content.cases)) for (const f of c.followUps) followOf.set(f, c.id);
  return { leadsTo, followOf };
}

/** Walks the game's tables in the order a run meets them. */
export function walkContent(ctx: Ctx): void {
  const { game, story } = ctx;
  const content = game.content;
  const rel = relations(content);
  const seenCases = new Set<string>();
  const seenLeads = new Set<string>();

  // ---------------------------------------------------------------------------------------------- The run's opening
  const row = (r: { key: string; text: string; kind: Kind; screen: string; who: string | null; when: string; picture: string | null; act: ActNo | null; status?: Status }) =>
    ctx.rows.push({ ...r, status: r.status ?? "built" });

  for (const act of content.acts) walkAct(ctx, act, rel, seenCases, seenLeads, row);

  // The cutscenes between acts (rule 186): an act's closing after its boss, the next act's opening after its card.
  // yard-story builds them (story v3 7.2 and 7.3); an act with none shows none. Read as the ending is.
  content.acts.forEach((act, i) => {
    const scenes = act as ActDef & { readonly closing?: readonly EndingSlot[]; readonly opening?: readonly EndingSlot[] };
    for (const [field, after] of [["opening", act.act - 1], ["closing", act.act]] as const) {
      const phase = after === 1 ? PHASE.seam12 : after === 2 ? PHASE.seam23 : null;
      if (phase === null) continue;
      (scenes[field] ?? []).forEach((slot, j) =>
        slot.forEach((choice, k) =>
          saysOf(choice.says).forEach((l, n) =>
            ctx.rows.push(
              {
                key: `content.acts[${i}].${field}[${j}][${k}].says[${n}].says`,
                text: l.says,
                kind: "seam panel",
                screen: "a cutscene between acts, a painted panel with its line",
                who: lineWho(content, l),
                when: `${field === "closing" ? `every run that wins Act ${act.act}` : `every run that reaches Act ${act.act}`}${choice.when.length === 0 ? "" : ` ${condsText(choice.when)}`}`,
                picture: ctx.pics.of(choice.panel),
                status: "built",
                act: act.act,
              },
              phase,
            ),
          ),
        ),
      );
    }
  });

  // The ending (the last act's), after its boss.
  ctx.rows.phase = PHASE.ending;
  const last = content.acts[content.acts.length - 1]!;
  (last.ending ?? []).forEach((slot, i) =>
    slot.forEach((choice, j) => {
      saysOf(choice.says).forEach((l, k) =>
        row({
          key: `content.acts[${content.acts.indexOf(last)}].ending[${i}][${j}].says[${k}].says`,
          text: l.says,
          kind: "ending",
          screen: "the ending's panels",
          who: lineWho(content, l),
          when: choice.when.length === 0 ? "every won run" : `every won run ${condsText(choice.when)}`,
          picture: ctx.pics.of(choice.panel),
          act: last.act,
        }),
      );
    }),
  );
}

const saysOf = (s: EndingSays): readonly Line[] => (s === null ? [] : Array.isArray(s) ? (s as readonly Line[]) : [s as Line]);

type Rel = ReturnType<typeof relations>;
type RowFn = (r: { key: string; text: string; kind: Kind; screen: string; who: string | null; when: string; picture: string | null; act: ActNo | null; status?: Status }) => void;

function walkAct(ctx: Ctx, act: ActDef, rel: Rel, seenCases: Set<string>, seenLeads: Set<string>, row: RowFn): void {
  const { game, story } = ctx;
  const content = game.content;
  const n = act.act;
  const A = ACT_WORD[n];
  const idx = content.acts.indexOf(act);
  const actStory = story.acts.find((a) => a.act === n);

  // The run's opening plays before Act 1's first case: black with Augie's line, the hook (every run since the owner's
  // 2026-12-20), the intro panels and the act card. A later act's card stands in the seam before it, between the closing
  // and the opening cutscenes.
  const body = n === 1 ? PHASE.act1 : n === 2 ? PHASE.act2 : PHASE.act3;
  ctx.rows.phase = n === 1 ? PHASE.opening : n === 2 ? PHASE.seam12 : PHASE.seam23;
  if (n === 1) {
    row({ key: "noirStory.opening.line", text: story.opening.line, kind: "black line", screen: "black at the start of every run, a line beside its speaker's face", who: speakerName(ctx, story.opening.by), when: "every run", picture: null, act: 1 });
    story.intro.forEach((p, i) => {
      const at = { kind: "intro panel", when: "once a profile (until a run shows the last panel)", picture: ctx.pics.of(p.panel), act: 1 } as const;
      if (p.line !== undefined) row({ key: `noirStory.intro[${i}].line`, text: p.line, screen: "the intro, a painted panel with a line under it beside its speaker's face", who: p.by !== undefined ? speakerName(ctx, p.by) : "Augie (narration)", ...at });
      // Panel 4's second line, under the first (Augie's, in 1931).
      if (p.then !== undefined) row({ key: `noirStory.intro[${i}].then.line`, text: p.then.line, screen: "the intro, a painted panel's second line beside its speaker's face", who: speakerName(ctx, p.then.by), ...at });
    });
  }
  row({ key: `content.acts[${idx}].name`, text: act.name, kind: "act card", screen: `the act card, ACT ${["", "ONE", "TWO", "THREE"][n]}`, who: null, when: n === 1 ? "once a profile, after the intro panels" : `every run that reaches ${A}`, picture: ctx.pics.of(`bg/act/${n}`), act: n });
  if (act.card !== undefined) row({ key: `content.acts[${idx}].card.line`, text: act.card.line, kind: "act card", screen: "the act card, the quoted line", who: null, when: `every run that reaches ${A}`, picture: ctx.pics.of(`bg/act/${n}`), act: n });

  // No act has a call or a caption since W3 and W4: no case card, and no office on an act's day 1.
  ctx.rows.phase = n === 1 ? PHASE.firstCase : body;

  // Rule 190 (Her Mark 4c): the pieces the act's kit starts with, by earlier acts' flags, named on the run bar from day 1.
  (act.carried ?? []).forEach((c, i) =>
    row({ key: `content.acts[${idx}].carried[${i}].find.name`, text: c.find.name, kind: "label", screen: KIT_SCREEN, who: null, when: `${A}, from day 1, ${condsText(c.when)}`, picture: ctx.pics.of(c.find.picture ?? `piece/${c.find.kind}`), act: n }),
  );

  // Day 1: the cold opens.
  act.coldOpens.forEach((c, i) => {
    const when = n === 1 ? (i === 0 ? "day 1 of a profile's first run" : "day 1 of a later run (each cold open in turn, unseen first)") : `day 1 of every run that reaches ${A}`;
    walkCase(ctx, c, when, seenCases, row);
    ctx.rows.phase = body;
  });

  // The pool's leads, each with its case and the follow-ups its case brings, then the midpoint, the elites, the street.
  const leadUnit = (id: string, when: string) => walkLead(ctx, id, when, rel, seenCases, seenLeads, row);
  for (const l of act.pool) leadUnit(l, "when the lead is drawn (day 2 onward)");
  leadUnit(act.midpoint, `every run, day 4 (the midpoint; it must be followed by day ${act.lateCase === undefined ? 11 : 10})`);
  act.elites.forEach((e, i) => leadUnit(e, i < 2 ? `an elite: every run (${i === 0 ? "early" : "late"})` : "an elite: Hard only"));
  for (const s of act.street) leadUnit(s, "a street case: when walking the beat, or when the pool runs dry");

  // The office's channels (a lead card's lead-in by channel, W5's) and the days off.
  for (const ch of story.channels) {
    const j = ch.joint[n];
    if (j === undefined) continue;
    row({ key: `noirStory.channels[${ch.id}].joint[${n}]`, text: j, kind: "channel passage", screen: "a lead card by this channel, before its line", who: ch.speaker !== undefined ? speakerName(ctx, ch.speaker) : "Augie (narration)", when: `${A}: when a lead arrives by this channel`, picture: ctx.pics.of(ch.shows.glass ?? "office/base"), act: n });
  }
  // An office day's one line (W4): said once, on its day, beside its speaker's face at the door's glass.
  for (const [day, p] of Object.entries(actStory?.days ?? {})) {
    if (p?.words === undefined) continue;
    const who = p.speaker !== undefined ? speakerName(ctx, p.speaker) : "Augie (narration)";
    p.words.forEach((w, i) => row({ key: `noirStory.acts[${n}].days[${day}].words[${i}]`, text: w, kind: "office passage", screen: `the office on ${A}'s day ${day}, beside the face at the door's glass`, who, when: `${A}: day ${day} of every run that reaches it`, picture: ctx.pics.of(p.glass ?? "office/base"), act: n }));
  }
  for (const d of story.daysOff.filter((o) => o.act === n)) {
    const place = game.content.acts.length > 0 ? noirCity.buildings[dayOffBuildingOf(n, d.kind)]?.scene : undefined;
    d.line.forEach((w, i) => row({ key: `noirStory.daysOff[${n}/${d.kind}].line[${i}]`, text: w, kind: "day off", screen: `the close scene after a day off (${d.kind})`, who: speakerName(ctx, d.speaker), when: `${A}: after ${d.kind === "fence" ? "a visit to the Fence" : d.kind === "rest" ? "a Rest" : "a Study"}`, picture: ctx.pics.of(place), act: n }));
    (d.lineWhen ?? []).forEach((v, k) => v.then.forEach((w, i) => row({ key: `noirStory.daysOff[${n}/${d.kind}].lineWhen[${k}].then[${i}]`, text: w, kind: "day off", screen: `the close scene after a day off (${d.kind})`, who: speakerName(ctx, d.speaker), when: `${A}: after ${d.kind}, ${condsText(v.when)}`, picture: ctx.pics.of(place), act: n })));
    if (d.hands?.says !== undefined) row({ key: `noirStory.daysOff[${n}/${d.kind}].hands.says`, text: d.hands.says, kind: "lead card", screen: "the card of a lead this day off hands on, before its line", who: speakerName(ctx, d.hands.by ?? d.speaker), when: `${A}: after ${d.kind}, when it hands on a drawn lead`, picture: ctx.pics.of(d.hands.by ?? d.speaker), act: n });
  }
  if (actStory !== undefined) {
    actStory.beat.forEach((w, i) => row({ key: `noirStory.acts[${n}].beat[${i}]`, text: w, kind: "walk line", screen: "the close scene after walking the beat", who: "Augie (narration)", when: `${A}: on a day when walking the beat is the only thing to do`, picture: ctx.pics.of("office/base"), act: n }));
  }

  // Day 11 in an act with a late case (rule 107; Act 2's Last Rally, Her Mark 4b): no lead card brings it.
  if (act.lateCase !== undefined) walkCase(ctx, act.lateCase, `day 11 of every run that reaches ${A} (the act's late case)`, seenCases, row);

  // Day 12: the boss, in each of its forms. Rule 192 (Her Mark 4c): a thin kit is topped up as the boss case starts.
  for (const [kind, name] of Object.entries(act.boss.topUp ?? {}))
    row({ key: `content.acts[${idx}].boss.topUp.${kind}`, text: name, kind: "label", screen: KIT_SCREEN, who: null, when: `${A}, day 12, when the kit holds fewer than two pieces besides the book and the deck's symbols choose the ${kind}`, picture: ctx.pics.of(`piece/${kind}`), act: n });
  const bosses = [...act.boss.variants.map((v) => ({ case: v.case, when: `day 12, ${condsText(v.when)}` })), { case: act.boss.fallback, when: act.boss.variants.length === 0 ? `day 12 of every run that reaches ${A}` : "day 12, when no other form's flags hold" }];
  for (const b of bosses) walkCase(ctx, b.case, b.when, seenCases, row);
}

/** Where a kit piece's name shows (rules 189 to 193, K4): under the pointer on the run bar's slot and the office's blotter, a lead's find and the receipt. */
const KIT_SCREEN = "a piece of the kit, under the pointer: the run bar's slot, the office's blotter, a lead's find and the receipt";

/** The building a day off's scene stands in (the city's own table). */
function dayOffBuildingOf(act: ActNo, off: "rest" | "study" | "fence"): keyof typeof noirCity.buildings {
  const c = noirCity.acts[act];
  const b = off === "rest" ? c.rest : off === "study" ? c.study : c.fence;
  return (b === "cot" || b === "desk" ? "office" : b) as keyof typeof noirCity.buildings;
}

function walkLead(ctx: Ctx, id: string, when: string, rel: Rel, seenCases: Set<string>, seenLeads: Set<string>, row: RowFn): void {
  if (seenLeads.has(id)) return;
  seenLeads.add(id);
  const content = ctx.game.content;
  const l = content.leads[id as keyof typeof content.leads];
  if (l === undefined) return;
  const n = l.act;
  const cases = l.target.kind === "case" ? [l.target.case] : l.target.routes.map((r) => r.case);
  const pic = ctx.pics.of(content.cases[cases[0]!]?.place.plate);
  const kindWord = l.kind === "followUp" ? "a follow-up" : l.kind;

  // The lead reaches the office as a picture with no words (W4), then the board's card.
  row({ key: `content.leads[${id}].title`, text: l.title, kind: "lead card", screen: "a lead's card on the board and the case file, its title", who: null, when, picture: pic, act: n });
  const hook = (leadHooks as Readonly<Record<string, string>>)[id];
  if (hook !== undefined) row({ key: `leadHooks[${id}]`, text: hook, kind: "lead card", screen: "a lead's card, the line under its title", who: "Augie (narration)", when, picture: pic, act: n });
  if (l.text !== undefined) row({ key: `content.leads[${id}].text`, text: l.text, kind: "lead card", screen: "a lead's card turned over (a click), and the Casebook", who: "Augie (narration)", when, picture: null, act: n });
  if (l.cold.cold === "consequence") row({ key: `content.leads[${id}].cold.says`, text: l.cold.says, kind: "tooltip", screen: "a lead's card, the tooltip on its cold mark", who: null, when, picture: null, act: n });
  if (l.target.kind === "split") l.target.routes.forEach((r, i) => row({ key: `content.leads[${id}].target.routes[${i}].name`, text: r.name, kind: "tooltip", screen: "a split lead's card, the tooltip on a route's FOLLOW", who: null, when, picture: ctx.pics.of(content.cases[r.case]?.place.plate), act: n }));

  for (const c of cases) {
    const leadName = l.title;
    walkCase(ctx, c, `when ${leadName} (${kindWord}) is followed`, seenCases, row, id);
    const def = content.cases[c];
    for (const f of def?.followUps ?? []) walkLead(ctx, f, `when ${def!.name} closes (a follow-up)`, rel, seenCases, seenLeads, row);
  }
}

function castNames(c: CastRef | null): readonly { readonly path: string; readonly name: string }[] {
  if (c === null) return [];
  if (c.cast === "fixed") return [{ path: "cast.name", name: c.name }];
  return [...c.choices.map((ch, i) => ({ path: `cast.choices[${i}].name`, name: ch.name })), { path: "cast.fallback", name: c.fallback }];
}

function walkCase(ctx: Ctx, id: string, when: string, seenCases: Set<string>, row: RowFn, byLead?: string): void {
  const content = ctx.game.content;
  const def: CaseDef | undefined = content.cases[id as keyof typeof content.cases];
  const cs: CaseStory | undefined = ctx.story.cases.find((s) => s.case === id);
  if (def === undefined) return;
  const n = def.act;
  const place = ctx.pics.of(def.place.plate);
  // A second lead into a case already listed brings nothing of its own: no case has an opening since W3.
  if (seenCases.has(id)) return;
  seenCases.add(id);
  const caseWhen = `${def.name}: ${when}`;

  // The case's name, over the fight's first frame when no lead card named it (W3), and in the log.
  row({ key: `content.cases[${id}].name`, text: def.name, kind: "case card", screen: "over the fight's first frame when no lead card brought it, and the log", who: null, when: caseWhen, picture: place, act: n });

  // The fight: the line over the first picture, the room, the people and enemies, the steps, each beat's line.
  if (def.opening !== null) row({ key: `content.cases[${id}].opening.says`, text: def.opening.says, kind: "case line", screen: "the fight, a speech bubble as it opens (and the freeze before a run's first case)", who: lineWho(content, def.opening), when: caseWhen, picture: place, act: n });
  row({ key: `content.cases[${id}].scene.name`, text: def.scene.name, kind: "room name", screen: "the fight, the room's chip and its tooltip", who: null, when: caseWhen, picture: place, act: n });
  def.scene.pattern?.actions.forEach((a) => row({ key: `content.cases[${id}].scene.pattern.actions[${a.id}].name`, text: a.name, kind: "intent name", screen: "the fight, the room's intent", who: null, when: caseWhen, picture: place, act: n }));
  const slots = [...def.enemies.map((s, i) => ({ s, path: `enemies[${i}]` })), ...def.waves.flatMap((w, k) => w.enemies.map((s, i) => ({ s, path: `waves[${k}].enemies[${i}]` })))];
  for (const { s, path } of slots) for (const c of castNames(s.cast)) row({ key: `content.cases[${id}].${path}.${c.path}`, text: c.name, kind: "enemy name", screen: "the fight, an enemy's name plate", who: null, when: caseWhen, picture: place, act: n });
  def.beats.forEach((b, bi) => {
    for (const st of b.steps) row({ key: `content.cases[${id}].beats[${bi}].steps[${st.key}].name`, text: st.name, kind: "step name", screen: "the fight, the case band", who: null, when: caseWhen, picture: place, act: n });
    if (b.line !== undefined) row({ key: `content.cases[${id}].beats[${bi}].line.says`, text: b.line.says, kind: "case line", screen: "the fight, a speech bubble as the beat opens", who: lineWho(content, b.line), when: caseWhen, picture: place, act: n });
    // Rule 175 (Her Mark 4b): a step's line, said as it fills (Dunne's shout at the Rally, Hale over the paymaster's book).
    for (const st of b.steps) if (st.line !== undefined) row({ key: `content.cases[${id}].beats[${bi}].steps[${st.key}].line.says`, text: st.line.says, kind: "case line", screen: "the fight, a speech bubble as the step fills", who: lineWho(content, st.line), when: caseWhen, picture: place, act: n });
  });
  // Rule 44 (Her Mark 4c): a Rewrite's step name, which the case band shows once its step is rewritten. Before, the census
  // walked none, so "Back away from the mirror" and others were strings a player reads that no entry held. A Rewrite that
  // keeps its step's name (it only asks more) shows nothing new.
  const rewriting = [...def.beats.flatMap((b) => b.steps.map((st) => st.onFill)), ...(def.rival === null ? [] : [def.rival.result]), ...def.waves.flatMap((w) => (w.onIn === undefined ? [] : [w.onIn])), ...(def.scene.pattern?.actions.map((a) => a.effect) ?? [])];
  const ownName = new Map(def.beats.flatMap((b) => b.steps.map((st) => [st.key as string, st.name] as const)));
  for (const r of rewritesIn(rewriting).filter((x) => ownName.get(x.step) !== x.name)) row({ key: `content.cases[${id}].rewrites[${r.step}].name`, text: r.name, kind: "step name", screen: "the fight, the case band, once the step is rewritten", who: null, when: caseWhen, picture: place, act: n });
  if (def.optional !== null) row({ key: `content.cases[${id}].optional.name`, text: def.optional.name, kind: "step name", screen: "the fight, the case band's optional step", who: null, when: caseWhen, picture: place, act: n });
  if (def.rival !== null) row({ key: `content.cases[${id}].rival.name`, text: def.rival.name, kind: "step name", screen: "the fight, the rival meter", who: null, when: caseWhen, picture: place, act: n });
  if (def.told !== undefined) row({ key: `content.cases[${id}].told`, text: def.told, kind: "log line", screen: "the log, as the case closes", who: "Augie (narration)", when: caseWhen, picture: null, act: n });
  // Rule 190 (Her Mark 4c): the piece the case gives the kit as it closes, when the kit takes it.
  if (def.find !== undefined) row({ key: `content.cases[${id}].find.name`, text: def.find.name, kind: "label", screen: KIT_SCREEN, who: null, when: `${caseWhen}, as it closes, when the kit takes it`, picture: ctx.pics.of(def.find.picture ?? `piece/${def.find.kind}`), act: n });

  // The close: the speech by each outcome, its variants by flag, a second speech, and a handed-on lead's lead-in.
  if (cs !== undefined) {
    const who = "Augie (narration)";
    const closePic = `${place}, dimmed, with ${cs.speaker === "augie" ? "no portrait" : ctx.pics.of(cs.speaker)}`;
    const how = (field: string, ws: Words | undefined, w: string) => (ws ?? []).forEach((t, i) => row({ key: `noirStory.cases[${id}].${field}[${i}]`, text: t, kind: "case close", screen: "the close scene after the rewards", who, when: w, picture: closePic, act: n }));
    how("cracked", cs.cracked, `${def.name}: closed by its steps${cs.passed === undefined ? " or by fighting" : ""}`);
    how("passed", cs.passed, `${def.name}: closed by fighting everyone`);
    (cs.swap ?? []).forEach((s, k) => {
      how(`swap[${k}].then.cracked`, s.then.cracked, `${def.name}: closed by its steps, ${condsText(s.when)}`);
      how(`swap[${k}].then.passed`, s.then.passed, `${def.name}: closed by fighting, ${condsText(s.when)}`);
    });
    if (cs.answer !== undefined) how("answer.line", cs.answer.line, `${def.name}: closed, the second speech, ${speakerName(ctx, cs.answer.speaker)}'s`);
    // A close's lead-in goes on the card of the lead it hands on (BUILD-WORDS W5), said by who brings it there.
    const handsBy = cs.hands?.by ?? cs.speaker;
    if (cs.hands?.says !== undefined) row({ key: `noirStory.cases[${id}].hands.says`, text: cs.hands.says, kind: "lead card", screen: "the card of a lead this close hands on, before its line", who: speakerName(ctx, handsBy), when: `${def.name}: closed, when it hands on a drawn lead`, picture: ctx.pics.of(handsBy), act: n });
  }
}

/** The named Rewrites (rule 44) in some effects: the step each rewrites, by key, and its new name; each step once. */
function rewritesIn(effects: readonly Effect[]): { readonly step: string; readonly name: string }[] {
  const out = new Map<string, string>();
  for (const op of effects.flatMap((e) => opsIn(e)) as Op[]) if (op.op === "rewriteStep" && op.step.step === "key" && "name" in op.to && !out.has(op.step.key)) out.set(op.step.key, op.to.name);
  return [...out].map(([step, name]) => ({ step, name }));
}

/** Every value in a table, depth first, with the object that holds it: for finding ids wherever a def mentions them. */
function eachObject(v: unknown, f: (o: Readonly<Record<string, unknown>>) => void): void {
  if (Array.isArray(v)) v.forEach((x) => eachObject(x, f));
  else if (v !== null && typeof v === "object") {
    f(v as Readonly<Record<string, unknown>>);
    for (const x of Object.values(v)) eachObject(x, f);
  }
}

/** The acts each person stands or speaks in: a bystander, a line's speaker or a step's subject in a case of that act. */
function personActs(content: Content): ReadonlyMap<string, ReadonlySet<ActNo>> {
  const out = new Map<string, Set<ActNo>>();
  for (const c of Object.values(content.cases))
    eachObject(c, (o) => {
      const id = typeof o["person"] === "string" ? o["person"] : typeof o["who"] === "string" ? o["who"] : null;
      if (id !== null && id in content.people) out.set(id, (out.get(id) ?? new Set<ActNo>()).add(c.act));
    });
  return out;
}

/** The acts whose content sets each flag: a case's or lead's `setFlag`, a lead going cold, an act's calendar. */
function flagActs(content: Content): ReadonlyMap<string, ReadonlySet<ActNo>> {
  const out = new Map<string, Set<ActNo>>();
  const add = (flag: string, act: ActNo) => out.set(flag, (out.get(flag) ?? new Set<ActNo>()).add(act));
  for (const c of Object.values(content.cases)) eachObject(c, (o) => (o["op"] === "setFlag" && typeof o["flag"] === "string" ? add(o["flag"], c.act) : undefined));
  for (const l of Object.values(content.leads)) {
    eachObject(l, (o) => (o["op"] === "setFlag" && typeof o["flag"] === "string" ? add(o["flag"], l.act) : undefined));
    if (l.cold.cold === "consequence") add(l.cold.flag, l.act);
  }
  for (const a of content.acts) for (const c of a.calendar ?? []) add(c.flag, a.act);
  return out;
}

/** Names and rules: every card, relic, status, enemy and intent, person, flag, district and the words of core's sentences. */
export function walkNames(ctx: Ctx): void {
  const { game } = ctx;
  const content = game.content;
  const tc: TextCtx = { game, combat: null };
  ctx.rows.phase = PHASE.names;
  const row: RowFn = (r) => ctx.rows.push({ ...r, status: r.status ?? "built" });
  const actOf = (acts: Iterable<ActNo>): ActNo | null => {
    const s = [...new Set(acts)];
    return s.length === 1 ? s[0]! : null;
  };
  const people = personActs(content);
  const flagsBy = flagActs(content);
  const stepNamesByKey = new Map<string, Set<string>>();
  for (const c of Object.values(content.cases)) for (const b of c.beats) for (const st of b.steps) stepNamesByKey.set(st.key, (stepNamesByKey.get(st.key) ?? new Set()).add(st.name));

  for (const e of Object.values(content.enemies)) {
    row({ key: `content.enemies[${e.id}].name`, text: e.name, kind: "enemy name", screen: "the fight, an enemy's name plate", who: null, when: `whenever ${e.name} is in a case (${e.acts.map((a) => ACT_WORD[a]).join(", ")})`, picture: ctx.pics.of(`char/${e.id}/idle`), act: actOf(e.acts) });
    for (const a of e.pattern.actions) {
      row({ key: `content.enemies[${e.id}].pattern.actions[${a.id}].name`, text: a.name, kind: "intent name", screen: "the fight, an intent's tooltip", who: null, when: `when ${e.name} shows it`, picture: null, act: actOf(e.acts) });
      const t = actionText(tc, a, "enemy");
      if (t !== a.name) row({ key: `content.enemies[${e.id}].pattern.actions[${a.id}]#text`, text: t, kind: "rules", screen: "the fight, an intent's tooltip", who: null, when: `when ${e.name} shows it`, picture: null, act: actOf(e.acts), status: "rules" });
      // Rule 44 (Her Mark 4c): a Rewrite an enemy's action makes, its step's new name, unless it keeps the name the step
      // has in every case that holds it (the butler's Search the study only asks more).
      for (const r of rewritesIn([a.effect]).filter((x) => !(stepNamesByKey.get(x.step) ?? new Set()).has(x.name))) row({ key: `content.enemies[${e.id}].pattern.actions[${a.id}].rewrites[${r.step}].name`, text: r.name, kind: "step name", screen: "the fight, the case band, once the step is rewritten", who: null, when: `when ${e.name} does it`, picture: null, act: actOf(e.acts) });
    }
    // Rule 188 (Her Mark 4b): a trait's chip and tooltip, drawn where statuses sit: rules text, as a status's is.
    for (const t of e.traits ?? []) {
      row({ key: `content.enemies[${e.id}].traits[${t.id}].name`, text: t.name, kind: "rules", screen: "the fight, a trait's chip where statuses sit", who: null, when: `whenever ${e.name} is in a case`, picture: null, act: actOf(e.acts), status: "rules" });
      row({ key: `content.enemies[${e.id}].traits[${t.id}].says`, text: t.says, kind: "rules", screen: "the fight, a trait's tooltip", who: null, when: `whenever ${e.name} is in a case`, picture: null, act: actOf(e.acts), status: "rules" });
    }
  }
  for (const c of Object.values(content.cards)) {
    row({ key: `content.cards[${c.id}].name`, text: c.name, kind: "card name", screen: "a card, its name", who: null, when: "when the card is in the deck or offered", picture: null, act: null });
    row({ key: `content.cards[${c.id}]#text`, text: cardTextAt(tc, c, 0), kind: "rules", screen: "a card, its text", who: null, when: "when the card is in the deck or offered", picture: null, act: null, status: "rules" });
    if (c.type !== "junk") row({ key: `content.cards[${c.id}]#upgraded`, text: upgradeText(tc, c), kind: "rules", screen: "a card, upgraded", who: null, when: "when the card is upgraded or shown upgraded", picture: null, act: null, status: "rules" });
  }
  for (const r of Object.values(content.relics)) {
    row({ key: `content.relics[${r.id}].name`, text: r.name, kind: "relic name", screen: "a relic, its name", who: null, when: "when the relic is held or offered", picture: ctx.pics.of(`relic/${r.id}`), act: null });
    const t = relicText(tc, r);
    if (t !== "") row({ key: `content.relics[${r.id}]#text`, text: t, kind: "rules", screen: "a relic, its text", who: null, when: "when the relic is held or offered", picture: null, act: null, status: "rules" });
  }
  for (const s of noirStatuses) {
    row({ key: `noirStatuses[${s.id}].name`, text: s.name, kind: "rules", screen: "a status chip and its tooltip", who: null, when: "in a fight, when the status is on someone", picture: null, act: null, status: "rules" });
    row({ key: `noirStatuses[${s.id}].note`, text: s.note ?? "", kind: "rules", screen: "a status chip's tooltip", who: null, when: "in a fight, when the status is on someone", picture: null, act: null, status: "rules" });
  }
  // A person's act is the one act whose cases they stand or speak in; a flag's, the one act whose content sets it.
  for (const p of Object.values(content.people)) row({ key: `content.people[${p.id}].name`, text: p.name, kind: "person name", screen: "a bystander or a voice in a fight, its name", who: null, when: "in the cases they stand in", picture: ctx.pics.of(`bust/${p.id}`), act: actOf(people.get(p.id) ?? []) });
  // A flag that is a thing the run holds (an exhibit) has a name (Her Mark 4d, item 2): the Ball's Serve the papers
  // names it under the pointer, and the wiki and a reward's text give it by name; its meaning stays the sentence.
  for (const f of Object.values(content.flags)) row({ key: `content.flags[${f.id}].meaning`, text: f.meaning, kind: "tooltip", screen: "the Casebook and the leads and cases that read the flag", who: null, when: "once the flag is set, or on a lead that reads it", picture: null, act: actOf(flagsBy.get(f.id) ?? []) });
  for (const f of Object.values(content.flags)) if (f.name !== undefined) row({ key: `content.flags[${f.id}].name`, text: f.name, kind: "label", screen: "a thing the run holds, by name: under the pointer on the step it starts, in the wiki and the text of what gives it", who: null, when: "once the flag is set, or on a step it starts", picture: null, act: actOf(flagsBy.get(f.id) ?? []) });
  for (const [k, v] of Object.entries(noirWords)) {
    if (typeof v === "string") row({ key: `noirWords.${k}`, text: v, kind: "log line", screen: "the log and the prompts, a word core's sentences use", who: null, when: "in the log and on buttons", picture: null, act: null });
    else for (const [k2, v2] of Object.entries(v as Readonly<Record<string, string>>)) row({ key: `noirWords.${k}.${k2}`, text: v2, kind: "log line", screen: "the log and the prompts, a word core's sentences use", who: null, when: "in the log and on buttons", picture: null, act: null });
  }
  for (const [id, d] of Object.entries(noirCity.districts)) {
    row({ key: `noirCity.districts[${id}].name`, text: d.name, kind: "map", screen: "the map and a district's page, its name", who: null, when: "on the map", picture: ctx.pics.of(d.plate), act: null });
    if (d.owner !== null) row({ key: `noirCity.districts[${id}].owner`, text: d.owner, kind: "map", screen: "a district's page", who: null, when: "on a district's page", picture: ctx.pics.of(d.plate), act: null });
  }
  for (const [id, b] of Object.entries(noirCity.buildings)) row({ key: `noirCity.buildings[${id}].name`, text: b.name, kind: "map", screen: "the map, a building's sign", who: null, when: "on the map", picture: ctx.pics.of(b.scene), act: null });
}

/** The wiki's data (title, tagline, people, glossary, the rules as the player reads them, the page on how it differs). */
export function walkWiki(ctx: Ctx): void {
  const SKIP = new Set(["id", "glyph", "kind", "canonical", "forms", "rules", "also"]);
  ctx.rows.phase = PHASE.wiki;
  const visit = (v: unknown, path: string): void => {
    if (typeof v === "string") {
      const glossary = path.startsWith("wiki.terms");
      const rule = path.startsWith("wiki.rules[");
      ctx.rows.push({
        key: path,
        text: v,
        kind: glossary ? "glossary" : rule ? "rules" : "wiki",
        screen: glossary ? "the wiki's glossary, and a keyword's tooltip on a card" : rule ? "the wiki's rule pages, and a keyword's tooltip on a card" : "the wiki",
        who: null,
        when: glossary || rule ? "on the wiki, and on hover where the term is used" : "on the wiki",
        picture: null,
        status: glossary || rule ? "rules" : "built",
        act: null,
      });
      return;
    }
    if (Array.isArray(v)) v.forEach((x, i) => visit(x, `${path}[${i}]`));
    else if (v !== null && typeof v === "object") {
      const o = v as Readonly<Record<string, unknown>>;
      const id = typeof o["id"] === "string" ? (o["id"] as string) : null;
      for (const [k, x] of Object.entries(o)) {
        if (SKIP.has(k) && !(path === "wiki" && k === "rules")) continue;
        visit(x, id !== null && path.endsWith("]") ? `${path.replace(/\[\d+\]$/, `[${id}]`)}.${k}` : /^\d+$/.test(k) ? `${path}[${k}]` : `${path}.${k}`);
      }
    }
  };
  visit(wiki, "wiki");
}
