// A random encounter (content/events.ts): at the left the elevator or the bus and who is in it, at the right what they say and what he
// can do. A choice shows all it takes and gives, a gamble both ways with their odds. Then what came of it stands there until he goes on.

import { cityOf } from "../content/cities.ts";
import type { ReactNode } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { TAP_WHOLE, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import type { Use } from "../../../packages/run/src/index.ts";
import { elsewhere } from "../content/cities.ts";
import type { EncounterSeen } from "../content/events.ts";
import { COMES, GROUP_NAMES, SHUT, awaySays, onlyMissing, words } from "../content/words.ts";
import { CHAIRS } from "../fight/along.ts";
import { HIGHER_THERE, HIGHER_TODAY, BUILDINGS, PEOPLE, bearing, readWho } from "../fight/people.ts";
import { jobOf } from "../fight/says.ts";
import { GROUNDS } from "./city.tsx";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { Soon } from "../content/meet.ts";
import type { Model } from "./engine.ts";
import { Elevator, Ride, Striver } from "./figure/index.tsx";
import type { Props } from "./parts.tsx";
import { Bar, CORNER, Fitted, Grows, SOONS, barOf, faceOf, key, looksOf, useAdds } from "./parts.tsx";

/** What is counted, large over its words. */
const SUMS: Readonly<Record<string, { readonly glyph: "gold" | "health"; readonly sign: "+" | "−" }>> = {
  pay: { glyph: "gold", sign: "−" }, gold: { glyph: "gold", sign: "+" }, purse: { glyph: "gold", sign: "+" }, owed: { glyph: "gold", sign: "+" }, fee: { glyph: "gold", sign: "−" }, paper: { glyph: "gold", sign: "+" }, hurt: { glyph: "health", sign: "−" }, heal: { glyph: "health", sign: "+" }, healthMax: { glyph: "health", sign: "+" },
};
/** Of a sum that is not now: when. */
const WHEN: Readonly<Record<string, (u: Use, most: number) => string>> = { owed: () => "once the boss of this city has signed", paper: () => "if you get out then", /* "Patience or the maximum?" (two players by hand, 2026-12-30): both numbers say it. */ healthMax: (u, most) => `the most you can have: ${most} › ${most + Number(u["n"])}`, fee: (u) => `after each of your next ${String(u["fights"])} fights` };
const amount = (u: Use): string => (u.v === "purse" ? `$${String(u["from"])} to $${String(u["to"])}` : `${SUMS[u.v]!.glyph === "gold" ? "$" : ""}${String(u["n"])}`);

type Deed = "upgrade" | "remove" | "copy" | "change";
const DEEDS: Readonly<Record<string, Deed>> = { upgrade: "upgrade", better: "upgrade", remove: "remove", copy: "copy", change: "change" };
/** His list, small, and what is done to a line of it: underlined, crossed off, written twice, or crossed off with another one under it. */
const Listed = ({ by, h, twice }: { readonly by: Deed; readonly h: number; readonly twice: boolean }) => (
  <svg aria-hidden="true" width={h * 0.8} height={h} viewBox="0 0 16 20" shapeRendering="crispEdges">
    <path d="M0 0H16V20H0Z" fill="var(--ink)" /><path d="M1 1H15V19H1Z" fill="var(--game-list)" />
    <path d={twice ? "M3 4H12M3 16H11" : "M3 4H12M3 7H10M3 16H11"} stroke="var(--game-kerb)" /><path d={`M3 11H12${twice ? "M3 7H11" : ""}`} stroke="var(--game-kerb)" strokeWidth="2" />
    {by === "upgrade" && <path d={`M2 13.500H14${twice ? "M2 9.500H13" : ""}`} stroke="var(--game-red)" />}
    {(by === "remove" || by === "change") && <path d={`M2 11H14${twice ? "M2 7H13" : ""}`} stroke="var(--game-red)" />}
    {(by === "copy" || by === "change") && <path d="M3 14H12" stroke="var(--game-red)" strokeWidth="2" />}
  </svg>
);

/** Somebody of theirs or his, what they do each time they work, what it costs him to have them along, and whether there is a chair for them. */
function Who({ id, small, goes, comes, n = 1 }: { readonly id: string; /** So many alike. */ readonly n?: number; readonly small: boolean; /** They go home. */ readonly goes: boolean; readonly comes: string | null }) {
  const cards = (useSnap().shown as Model["obs"])?.own.people === "cards", h = small ? 62 : 128, job = jobOf(id, 1, 0, 0, cards ? HIGHER_THERE : HIGHER_TODAY), tip = useTip({ title: PEOPLE[id]!.name, line: cards ? job : `${job} Costs you ${bearing(id)} patience a fight.` });
  const price = !cards && <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: small ? 12 : 16, whiteSpace: "nowrap", color: "var(--focus)" }}><Glyph name="health" size={small ? 11 : 15} />−{bearing(id)} a fight</span>;
  // On a phone what they do stands beside them, and under them where the choice is a narrow one.
  if (small && !goes)
    return (
      <span {...tip} className="row" style={{ flex: "1 1 100%", alignSelf: "stretch", alignItems: "center", gap: "2px 6px", flexWrap: "wrap", textAlign: "left" }}>
        <span style={{ flex: "none" }}><Striver id={id} free={0} seed={id.length} w={40} h={h} /></span>
        <span className="col" style={{ flex: "1 1 64px", minWidth: 0, gap: 1, alignItems: "flex-start", lineHeight: 1.15 }}><b style={{ fontSize: 14 }}>{n > 1 ? `${n} × ` : ""}{PEOPLE[id]!.name}</b>{price}</span>
        <span className="col" style={{ flex: "1 1 110px", minWidth: 0, gap: 1, alignItems: "flex-start", fontSize: 12.5, lineHeight: 1.15 }}><span data-words="rules">{job}</span>{comes !== null && <span>{comes}</span>}</span>
      </span>
    );
  return (
    <span {...tip} className="col" style={{ alignItems: "center", gap: 4 }}>
      <span style={{ position: "relative", display: "block", opacity: goes ? 0.75 : 1 }}>
        <Striver id={id} free={0} seed={id.length} w={small ? 70 : 130} h={h} />
        {goes && <svg aria-hidden="true" viewBox="0 0 10 10" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}><path d="M1 9L9 1" stroke="var(--game-red)" strokeWidth="0.8" /></svg>}
      </span>
      <b style={{ fontSize: small ? 13 : 18, lineHeight: 1.1 }}>{n > 1 ? `${n} × ` : ""}{PEOPLE[id]!.name}{goes ? " goes home" : ""}</b>
      {!goes && <span data-words="rules" style={{ fontSize: 16, lineHeight: 1.2 }}>{job}</span>}
      {!goes && price}
      {(!goes || cards) && comes !== null && <span style={{ fontSize: small ? 12.5 : 16, lineHeight: 1.2 }}>{comes}</span>}
    </span>
  );
}
/** Something to wear, as it is and what it does. */
const Piece = ({ id, small, goes }: { readonly id: string; readonly small: boolean; readonly goes: boolean }) => ((h) => (
  <span className="col" style={{ alignItems: "center", gap: 4 }}>
    <span style={{ position: "relative", display: "block", opacity: goes ? 0.75 : 1 }}>
      <Art artKey={`relic/${id}`} w={h} h={h} style={{ width: h, height: h }} fit="contain" />
      {goes && <svg aria-hidden="true" viewBox="0 0 10 10" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}><path d="M1 9L9 1" stroke="var(--game-red)" strokeWidth="0.8" /></svg>}
    </span>
    <b style={{ fontSize: small ? 13 : 18, lineHeight: 1.1 }}>{words.name(id)}</b>
    <span data-words="rules" style={{ fontSize: small ? 12 : 16, lineHeight: 1.2 }}>{words.artifactWords(id)}</span>
  </span>
))(small ? 48 : 84);

/** The rest of this city's streets from the next hour on: ringed is where the bus lets him off, and what comes after it is there too. */
function Streets({ model: { obs }, small }: { readonly model: Model; readonly small: boolean }) {
  if (obs === null || obs.chart.at === null) return null;
  const { stops } = obs.chart, at = stops.find((s) => s.id === obs.chart.at)!, anew = new Set(elsewhere({ chart: obs.chart, path: [at.id] }).map((s) => s.id));
  const ahead = stops.filter((s) => s.row > at.row), rows = Math.max(...ahead.map((s) => s.row)) - at.row, across = (row: number): number => ahead.filter((s) => s.row === row).length, wide = Math.max(...ahead.map((s) => across(s.row)));
  const step = small ? 34 : 46, high = small ? 26 : 40, d = small ? 18 : 28, w = rows * step + d, h = Math.max(1, wide - 1) * high + d + 4;
  const spot = (s: (typeof stops)[number]) => ({ x: (s.row - at.row - 1) * step + d / 2 + step / 2, y: h / 2 + (s.col - (across(s.row) - 1) / 2) * high });
  return (
    <span aria-hidden="true" data-region="streets" style={{ position: "relative", display: "block", width: w, height: h, flex: "none" }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }} strokeLinecap="round">
        {ahead.flatMap((s) => s.next.map((id) => ((a, b) => <path key={`${s.id}>${id}`} d={`M${a.x} ${a.y}L${b.x} ${b.y}`} stroke="var(--line)" strokeWidth={small ? 2 : 3} />)(spot(s), spot(stops.find((x) => x.id === id)!))))}
        {/* The two ways to the next hour: on foot, and by the bus. */}
        {ahead.filter((s) => s.row === at.row + 1).map((s) => ((b) => <path key={s.id} d={`M0 ${h / 2}L${b.x} ${b.y}`} stroke={anew.has(s.id) ? "var(--focus)" : "var(--line)"} strokeWidth={small ? 2 : 3} />)(spot(s)))}
      </svg>
      {ahead.map((s) => ((p, of) => (
        <span key={s.id} style={{ position: "absolute", left: p.x - d / 2, top: p.y - d / 2, width: d, height: d, boxSizing: "border-box", display: "grid", placeItems: "center", borderRadius: of.round ? "50%" : 4, background: of.ground, color: of.ink, boxShadow: anew.has(s.id) ? "0 0 0 3px var(--focus)" : "0 0 0 1px var(--line)" }}><Glyph name={s.kind} size={d * 0.62} /></span>
      ))(spot(s), GROUNDS[s.kind]!))}
    </span>
  );
}

type Shown = { readonly small: boolean; readonly model: Model; /** Somebody of his goes home by this choice. */ readonly quits?: boolean };
/** One thing a choice takes or gives. */
function One({ u, nth, small, model, quits = false }: Shown & { readonly u: Use; readonly nth: number }) {
  const own = model.obs?.own, id = String(u["id"]), adds = useAdds(), sum = SUMS[u.v], deed = DEEDS[u.v], said = small ? 14 : 18;
  if (sum !== undefined)
    return (
      <span className="col" style={{ alignItems: "center", gap: 2 }}>
        <span className="display" aria-label={words.words([u])} style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap", fontSize: small ? 22 : u.v === "purse" ? 32 : 40, lineHeight: 1.1, ...(sum.sign === "−" ? { color: "var(--focus)" } : {}) }}><Glyph name={sum.glyph} size={small ? 18 : 32} />{sum.sign}{typeof u["full"] === "number" ? u["full"] : amount(u)}</span>
        {typeof u["full"] === "number" && <span style={{ fontSize: said, lineHeight: 1.2 }}>{onlyMissing(Number(u["n"]))}</span>}
        {WHEN[u.v] !== undefined && <span style={{ fontSize: said, lineHeight: 1.2 }}>{WHEN[u.v]!(u, model.obs?.healthMax ?? 0)}</span>}
      </span>
    );
  if (u.v === "chance") return <Chance u={u} small={small} model={model} />;
  if (u.v === "signs" || u.v === "quits") return <Who id={String(u["who"])} small={small} goes={u.v === "quits"} n={Number(u["n"] ?? 1)} comes={own === undefined ? null : own.people === "cards" ? COMES[u.v === "quits" ? "gone" : "list"] : COMES[own.along.length - (quits ? 1 : 0) < CHAIRS ? "free" : "full"]} />;
  if (u.v === "lends") return <Who id={String(u["who"])} small={small} goes={false} comes={awaySays(Number(u["fights"]))} />;
  if (u.v === "piece" || u.v === "strip") return <Piece id={id} small={small} goes={u.v === "strip"} />;
  if (u.v === "card") return <span style={{ position: "relative" }}><Card face={faceOf(id, Number(u["up"] ?? 0), 3000 + nth, adds)} w={small ? 112 : 150} h={small ? 144 : 210} zone="event" tips kindWord={false} />{Number(u["n"] ?? 1) > 1 && <b className="display" style={{ position: "absolute", left: -10, bottom: -8, padding: "2px 9px", background: "var(--paper)", color: "var(--ink)", border: "2px solid var(--ink)", borderRadius: 4, fontSize: small ? 15 : 22 }}>× {String(u["n"])}</b>}</span>;
  if (u.v === "back") return <span className="col" style={{ alignItems: "center", gap: 4 }}><Card face={faceOf(id, words.more(id, Number(u["level"])) ? Number(u["level"]) + 1 : Number(u["level"]), 3000 + nth, adds)} w={small ? 112 : 150} h={small ? 136 : 210} zone="event" tips kindWord={false} /><span style={{ fontSize: said, lineHeight: 1.2 }}>{COMES.back}</span></span>;
  if (u.v === "roam") return <><Streets model={model} small={small} /><span style={{ fontSize: said, lineHeight: 1.2 }}>{words.words([u])}</span></>;
  if (u.v === "office") return <Office group={String(u["group"])} small={small} />;
  const sign = u.v === "due" && u["gives"] === "card" ? "deck" : u.v === "find" ? "find" : u.v === "soon" ? SOONS[u["rule"] as Soon] : u.v === "shuts" ? "rest" : u.v === "next" ? "bus" : null, px = small ? 34 : 60;
  return (
    <span className="col" style={{ alignItems: "center", gap: small ? 4 : 8 }}>
      {u.v === "due" && u["gives"] === "better" && <Listed by="upgrade" h={small ? 48 : 84} twice />}
      {deed !== undefined && <Listed by={deed} h={small ? 48 : 84} twice={Number(u["n"]) > 1} />}
      {sign !== null && <Glyph name={sign} size={px} />}
      {u.v === "any" && <span className="display" style={{ display: "grid", placeItems: "center", width: px * 0.9, height: px * 1.25, background: "var(--paper)", color: "var(--ink)", border: `3px solid var(--rarity-${String(u["rarity"])})`, borderRadius: 5, fontSize: px * 0.8 }}>?</span>}
      <span style={{ fontSize: said, lineHeight: 1.2, textWrap: "balance" }}>{words.words([u])}</span>
    </span>
  );
}
/** A fight on the spot: where, and who sits at the top there. */
const Office = ({ group, small }: { readonly group: string; readonly small: boolean }) => ((top) => (
  <span className="col" style={{ alignItems: "center", gap: 4 }}>
    <Striver id={top} free={1} seed={2} w={small ? 70 : 130} h={small ? 56 : 104} />
    <b className="display" style={{ fontSize: small ? 15 : 22, color: "var(--focus)", lineHeight: 1.1 }}>A fight, now</b>
    <span style={{ fontSize: small ? 13 : 17, lineHeight: 1.2 }}>{GROUP_NAMES[group]}, {PEOPLE[top]!.name} at the top</span>
  </span>
))(readWho(BUILDINGS[group]!.top[0])[0]);
/** Both ways a gamble can go, each under its odds. */
function Chance({ u, small, model }: Shown & { readonly u: Use }) {
  const of = Number(u["of"]), side = (odds: number, uses: readonly Use[], good: boolean): ReactNode => (
    <span className="col" style={{ flex: `${odds} 1 0`, minWidth: small ? 56 : 104, alignItems: "center", gap: small ? 3 : 10 }}>
      <span className="display" style={{ alignSelf: "stretch", textAlign: "center", padding: small ? "1px 0" : "3px 0", fontSize: small ? 16 : 24, lineHeight: 1.15, background: good ? "var(--paper)" : "var(--game-kerb)", color: good ? "var(--ink)" : "var(--paper)" }}>{odds}%</span>
      {uses.length === 0 ? <span style={{ fontSize: small ? 14 : 18 }}>Nothing</span> : uses.map((x, i) => <One key={i} u={x} nth={i} small={small} model={model} />)}
    </span>
  );
  return <span className="row" style={{ alignSelf: "stretch", gap: 3, alignItems: "flex-start", flexWrap: "nowrap" }}>{side(of, u["win"] as readonly Use[], true)}{side(100 - of, u["lose"] as readonly Use[], false)}</span>;
}

/** A thing to choose: what it is called, and under it what it takes and gives. A finger presses all of it, and whoever is drawn on it says what they do when it rests there. */
export function Choice({ o, ...shown }: Shown & { readonly o: EncounterSeen["options"][number] }) {
  const { small } = shown, uses = [...o.pays, ...o.gives];
  return (
    <ActionButton actionKey={key(`choose:${o.id}`)} attrs={{ [TAP_WHOLE]: "" }} {...(o.shut === null ? { tip: null } : { reason: SHUT[o.shut] ?? "You can't do it now." })} style={{ flex: `${small && uses.some((u) => u.v === "chance") ? 1.7 : 1} 1 0`, maxWidth: 400, minWidth: 0, minHeight: small ? 110 : 150, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", gap: small ? 5 : 14, padding: small ? 8 : 18, textTransform: "none", whiteSpace: "normal" }}>
      <span className="display" style={{ fontSize: small ? 16 : "var(--fs-xl)", lineHeight: 1.1, textWrap: "balance" }}>{o.word}</span>
      <span className={small && uses.length > 1 ? "row" : "col"} style={{ alignSelf: "stretch", alignItems: "center", justifyContent: "center", gap: small ? "4px 10px" : 12, flexWrap: small && uses.length > 1 ? "wrap" : "nowrap" }}>{uses.map((u, i) => <One key={i} u={u} nth={i} {...shown} quits={uses.some((x) => x.v === "quits")} />)}</span>
    </ActionButton>
  );
}

/** Of the picture: he, and whoever is there; and how much of the page it has. */
const INSIDE = { x0: 104, x1: 264 } as const, /** At the race the traffic light, which decides it, is in the picture too. */ RACE = { x0: 128, x1: 288 } as const, WIDE = { desk: 0.42, phone: 0.3 } as const;
export function EncounterPage(props: Props) {
  const { model, box: { size: { w, h } } } = props, at = model.obs?.page, page = at !== undefined && "at" in at && at.at === "encounter" ? at : null, him = looksOf(model), phone = useForm() === "phone", adds = useAdds();
  if (page === null || him === null) return null;
  const { id, kind, drawn, done } = page, top = barOf(phone), wide = Math.round(w * WIDE[phone ? "phone" : "desk"]), pad = phone ? 10 : 32, box = { him, city: cityOf(model.obs!.chart), w: wide, h: h - top, part: id === "race" ? RACE : INSIDE };
  // A gamble that was lost has a picture of its own, or none.
  const chosen = done === null ? page.again : done.lost ? `${done.choice}-lost` : done.choice;
  return (
    <div style={{ position: "absolute", inset: 0, background: "var(--ground)" }}>
      <div style={{ position: "absolute", left: 0, top }}>{kind === "lift" ? <Elevator holds={id} chosen={chosen} who={drawn.who} {...box} /> : <Ride aboard={{ holds: id, chosen, with: drawn.who, then: drawn.other }} {...box} />}</div>
      {/* Where there is room for it: of a tree behind two choices only a piece of the trunk was seen. */}
      {model.obs !== null && (done !== null || page.options.length < 2) && <Grows obs={model.obs} h={(h - top) * 0.62} at={{ left: wide + (phone ? 2 : 10) }} />}
      <Bar {...props} />
      <div data-region="event" className="col" style={{ position: "absolute", left: wide, right: 0, top, bottom: 0, padding: `0 ${pad}px`, boxSizing: "border-box", alignItems: "center", justifyContent: "center" }}>
        <Fitted room={h - top - (phone ? 12 : 48)} gap={phone ? 7 : 24}>
          <div style={{ textAlign: "center" }}>
            <h1 className="display" style={{ fontSize: phone ? 22 : "var(--fs-title)", lineHeight: 1.1, margin: 0 }}>{words.name(id)}</h1>
            <p data-words="story" role="status" style={{ margin: phone ? "2px auto 0" : "14px auto 0", maxWidth: 640, fontSize: phone ? 15 : "var(--fs-lg)", lineHeight: 1.3, textWrap: "balance" }}>{page.says}</p>
          </div>
          {done === null
            ? <div data-region="choices" className="row" style={{ width: w - wide - 2 * pad, gap: phone ? 8 : 18, justifyContent: "center", alignItems: "stretch", flexWrap: "nowrap" }}>{page.options.map((o) => <Choice key={o.id} o={o} small={phone} model={model} />)}</div>
            : done.cards.length > 0 && <div data-region="came" className="row" style={{ gap: phone ? 10 : 22, justifyContent: "center", flexWrap: "nowrap" }}>{done.cards.map((c, i) => <Card key={c.uid} face={faceOf(c.id, c.level, 3100 + i, adds)} w={phone ? 124 : 210} h={phone ? 166 : 292} zone="event" tips kindWord={false} />)}</div>}
          <ActionButton actionKey={key("leave")} moveOn="leave" tip={null} label={page.leave} style={{ minWidth: phone ? 130 : 160, minHeight: phone ? 40 : 52, fontSize: "var(--fs-lg)" }}>{page.leave}</ActionButton>
        </Fitted>
      </div>
      <UndoButton style={{ position: "absolute", ...CORNER[phone ? "phone" : "desk"] }} />
    </div>
  );
}
