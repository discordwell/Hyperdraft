// The foes as one meets them, together with whoever they bring, and one of them: who it is, what it does turn by turn on
// both difficulties, and what makes it another foe than the rest.
//
// The owner's Mac, 2026-12-24, of the design the owner had seen: "the turns of a foe as a table on both difficulties"; "a
// hint points at a door and does not walk through it"; "what comes late in the run stays behind a press".

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import type { Course, FightEntry, FightRow, FoeEntry, Turn } from "../../../../../wiki/src/entries.ts";
import { Copy, Door, Exact, Ground, HardSwitch, Head, Pic, Plain, SmallAsks, To, TurnSigns, Txt, WordList, cls, useShut } from "../bits.tsx";
import { actName, actsOf, apartIn, courseOf, entry, gangsOf, groundOf, headOf, healthWord, neighbours, openings, pct } from "../made.ts";
import type { LitPage } from "../state.ts";
import { reading, useFrame, useReading } from "../state.ts";
import { Sign as FrameSign } from "../../signs.tsx";

/** How large a foe stands in the list, by how much of a foe it is. */
const TALL = { desk: { plain: 130, helper: 104, hard: 168, boss: 226 }, phone: { plain: 84, helper: 70, hard: 104, boss: 132 }, tall: { plain: 92, helper: 76, hard: 112, boss: 150 } } as const;

const BADGE: Readonly<Record<FightEntry["kind"], string | null>> = { first: null, plain: null, hard: "Hard fight", boss: "Boss" };

export function FoesPage() {
  const { w, form, hard, reached, lost } = useFrame();
  const { opened } = useReading();
  const shut = useShut();
  return (
    <div className="wk-foes">
      <Head name={headOf(w, "foes")}>
        <p>{w.e.sections.foes?.line ?? "As you meet them, together with whoever they bring."}</p>
      </Head>
      {lost != null && lost.fight === null && <lost.Button />}
      {actsOf(w).map((act) => {
        const ahead = act > reached.act && !opened.has(`act:${act}`), gangs = gangsOf(w, act);
        const apart = apartIn(w, gangs.flatMap((g) => g.foes.map(({ id }) => `e:${id}`)), hard);
        return (
          <section key={act} className="wk-act">
            <Ground pic={groundOf(w, act)} />
            <h2>
              {actName(w, act) !== `Act ${act}` && <small>Act {act}</small>}
              {actName(w, act)}
            </h2>
            <div className="wk-gangs">
              {gangs.map((g, i) => {
                // Regression (a player by hand, 2026-12-28): three bosses that may not be named yet left their three badges on one another, over nobody.
                if (g.foes.every(({ id }) => shut(w.at.get(`e:${id}`)) === "met" && entry(w, "e", id)!.waits?.unsaid === true)) return null;
                const badge = g.fight === null ? null : BADGE[g.fight.kind];
                return (
                  <div key={g.fight?.id ?? i} className="wk-gang">
                    {g.foes.map(({ id, n }) => {
                      const f = entry(w, "e", id)!, hidden = shut(w.at.get(`e:${id}`));
                      const size = TALL[form][f.role];
                      const beside = hidden === null ? (apart.get(`e:${id}`) ?? f.beside) : undefined;
                      const drawn = (name: ReactNode) => (
                        <>
                          <Pic pic={`e:${id}`} w={size} h={size} alt={hidden === null ? f.name : ""} />
                          <b>
                            {name}
                            {n > 1 && <i> ×{n}</i>}
                            {beside !== undefined && <i className="wk-apart">{beside}</i>}
                          </b>
                        </>
                      );
                      if (hidden === "met" && f.waits?.unsaid === true) return null;
                      return hidden === "act" ? (
                        <span key={id} className="wk-foe wk-dark">
                          {drawn("?")}
                        </span>
                      ) : (
                        <To key={id} to={`e:${id}`} className={cls("wk-foe", hidden !== null && "wk-dark")}>
                          {drawn(hidden === null ? <Plain text={f.name} /> : "?")}
                        </To>
                      );
                    })}
                    {badge !== null && <em>{badge}</em>}
                  </div>
                );
              })}
            </div>
            {ahead && (
              <button type="button" className="wk-btn wk-open" onClick={() => reading.open(`act:${act}`)}>
                Show me {actName(w, act)}
              </button>
            )}
          </section>
        );
      })}
    </div>
  );
}

const NTH = ["the first", "the second", "the third", "the fourth", "the fifth"] as const;
type Line = { readonly row: Omit<FightRow, "foe"> & { readonly foe: string }; readonly course: Course; readonly nth: number; readonly of: number };

/** The rows of a fight as the table of turns shows them, each with which of its kind it is. */
const linesOf = (rows: readonly FightRow[], hard: boolean): readonly Line[] =>
  rows.map((row, i) => ({ row, course: courseOf(row, hard), nth: rows.slice(0, i).filter((r) => r.foe === row.foe).length, of: rows.filter((r) => r.foe === row.foe).length }));

/** What each of a row's turns is, by the fight's own count: nothing before the turn it comes in. */
const turnAt = (l: Line, turn: number): Turn | null => l.course.turns[turn - (l.row.from ?? 1)] ?? null;

/** Whether it stands there by a turn's own count: what another thing brings may never come, and what only Hard has does not on Regular. */
const comes = (l: Line, hard: boolean): boolean => l.row.when === undefined || (hard && l.row.from !== undefined);

/** The most turns a table shows. */
const MOST_TURNS = 8;
/** So many turns wide at the least is the place in its own row for the moves one of which it makes, as the luck falls. */
const LUCK_ROOM = 3;
/** The last turn of the fight that a row can tell. */
const lastTold = (l: Line): number => l.course.turns.length + (l.row.from ?? 1) - 1;
/** The least and the most it takes on a turn: as told, else by whichever of its moves the luck picks. */
const takesOn = (l: Line, t: number): readonly [number, number] => {
  const told = turnAt(l, t), some = l.course.then?.moves.map((m) => m.takes ?? 0) ?? [];
  if (told !== null || t <= lastTold(l) || some.length === 0) return [told?.takes ?? 0, told?.takes ?? 0];
  return [Math.min(...some), Math.max(...some)];
};
/** What a fight takes on each of its first `n` turns if nothing of it is stopped: from yourself the least and the most, and from what else is yours. */
export const unstopped = (rows: readonly FightRow[], hard: boolean, n: number): readonly { readonly takes: number; readonly most: number; readonly other: number }[] => {
  // Regression (Fieldstone's page, 2026-12-24): 18 stood under turn 1, where the two who stand there hit for 9: the third comes in
  // once nobody else is standing.
  const lines = linesOf(rows, hard).filter((l) => comes(l, hard)), all = (of: (l: Line) => number): number => lines.reduce((s, l) => s + of(l), 0);
  return Array.from({ length: n }, (_, i) => ({ takes: all((l) => takesOn(l, i + 1)[0]), most: all((l) => takesOn(l, i + 1)[1]), other: all((l) => turnAt(l, i + 1)?.takesOther ?? 0) }));
};

function Track(props: { readonly rows: readonly FightRow[]; readonly me: string }) {
  const { w, hard, form } = useFrame();
  const { say } = w.e;
  // Whose page it is stands first: what it does on a turn is what one came to see.
  const lines = [...linesOf(props.rows, hard)].sort((a, b) => Number(b.row.foe === props.me) - Number(a.row.foe === props.me));
  const last = Math.max(0, ...lines.map(lastTold)), lucky = lines.filter((l) => l.course.then !== undefined);
  // Regression (three wolves in one fight, 2026-12-24): one of the three comes on turn 2 and each picks its moves, so the table
  // was one turn wide, with three empty rows. It is as wide as what is luck in it needs.
  const n = last === 0 ? 0 : Math.min(MOST_TURNS, Math.max(last, ...lucky.map((l) => lastTold(l) + LUCK_ROOM)));
  const turns = Array.from({ length: n }, (_, i) => i + 1);
  // Past the last turn told, what is taken is known only where all of them go by luck.
  const sum = unstopped(props.rows, hard, lucky.length === lines.length ? n : Math.min(n, last));
  const told = lines.some((l) => l.course.turns.some((t) => t.takes !== undefined || t.takesOther !== undefined));
  const inRow = (l: Line): boolean => l.course.then !== undefined && n - lastTold(l) >= LUCK_ROOM;
  const said = (l: Line): string => JSON.stringify([l.row.foe, l.course.then]);
  const picked = lucky.filter((l) => !inRow(l)).filter((l, i, all) => all.findIndex((x) => said(x) === said(l)) === i);
  return (
    <>
      {n > 0 && (
        <div className="wk-tr" style={{ "--w-turns": n, "--w-lines": lines.length } as CSSProperties}>
          <div className="wk-tn">
            <span />
            {turns.map((t) => (
              <b key={t}>{t}</b>
            ))}
          </div>
          {lines.map((l, i) => {
            const f = entry(w, "e", l.row.foe);
            return (
              <div key={i} className={cls("wk-trow", l.row.foe === props.me && "wk-me")}>
                <To to={`e:${l.row.foe}`} className="wk-tw">
                  <Pic pic={`e:${l.row.foe}`} w={46} h={52} nth={l.nth} />
                  <b>
                    <Plain text={f?.name ?? ""} />
                    {l.of > 1 && <i>{NTH[l.nth]}</i>}
                    {l.row.when !== undefined ? <i>{l.row.when}</i> : (l.row.from ?? 1) > 1 && <i>comes on turn {l.row.from}</i>}
                  </b>
                </To>
                {(inRow(l) ? turns.slice(0, lastTold(l)) : turns).map((t) => {
                  const turn = turnAt(l, t);
                  return (
                    <div key={t} className={cls("wk-tc", turn !== null && turn.signs.length === 0 && "wk-nowt")}>
                      {turn !== null && <TurnSigns turn={turn} at />}
                      {turn?.name !== undefined && <i>{turn.name}</i>}
                    </div>
                  );
                })}
                {inRow(l) && (
                  <div className="wk-tc wk-any" style={{ "--w-any": n - lastTold(l) } as CSSProperties}>
                    <p>{l.course.then!.line}</p>
                    {l.course.then!.moves.map((m, j) => (
                      <span key={j}>
                        <TurnSigns turn={m} at />
                        {m.name}
                        {m.chance !== undefined && <b>{pct(m.chance)}%</b>}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          {told && (
            <div className="wk-tsum">
              <span>If you stop none of it</span>
              {sum.map((s, i) => (
                <b key={i} className={cls(s.most > s.takes && "wk-from")}>
                  {s.most > s.takes ? `${s.takes} to ${s.most}` : s.takes > 0 ? s.takes : s.other > 0 ? "" : "–"}
                  {s.other > 0 && (
                    <i>
                      {s.most > 0 && "+"}
                      {s.other} {form !== "desk" ? "" : (say.other ?? "")}
                    </i>
                  )}
                </b>
              ))}
            </div>
          )}
        </div>
      )}
      {picked.map((l, i) => (
        <div key={i} className="wk-then">
          <p className="wk-quiet">
            {picked.length > 1 && <b><Plain text={entry(w, "e", l.row.foe)?.name ?? ""} />: </b>}
            {l.course.then!.line}
          </p>
          <ul>
            {l.course.then!.moves.map((m, j) => (
              <li key={j}>
                <TurnSigns turn={m} at />
                {m.name !== undefined && <span>{m.name}</span>}
                {m.chance !== undefined && <b>{pct(m.chance)}%</b>}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}

/** What it goes for: drawn where the game can, and said. */
function Eyes(props: { readonly of: FoeEntry; readonly others: readonly FoeEntry[] }) {
  const { w, draw } = useFrame();
  const has = (f: FoeEntry): boolean => (f.aims ?? []).length > 0;
  const who = has(props.of) ? props.of : props.others.find(has);
  const aims = (who?.aims ?? []).filter((a) => w.e.aims[a] !== undefined);
  if (who === undefined || aims.length === 0) return null;
  return (
    <div className="wk-eyes">
      {draw.Eyes !== undefined && <draw.Eyes aims={aims} />}
      <p>
        {who === props.of ? "It" : <Plain text={who.name} />} has an eye on{" "}
        {aims.map((a, i) => (
          <span key={a}>
            {i > 0 && (i === aims.length - 1 ? " and " : ", ")}
            <b>{w.e.aims[a]}</b>
          </span>
        ))}
        .
      </p>
    </div>
  );
}

/** A page that waits: what is still ahead, or has not been met, opens at a press here. */
export function Ahead(props: { readonly to: string; readonly why: "act" | "met"; readonly act: number | undefined; readonly secret: boolean }) {
  const { w } = useFrame();
  return (
    <div className="wk-spoil">
      <h1>{props.secret ? "Something in the last fight" : props.why === "act" ? `Still ahead, in Act ${props.act}` : "You have not met it yet"}</h1>
      <p>{props.why === "act" && props.act !== undefined ? `You have not come to ${actName(w, props.act)} yet.` : "You may want to meet it there first."}</p>
      <button type="button" className="wk-btn" onClick={() => reading.open(props.to)}>
        Show me anyway
      </button>
    </div>
  );
}

/**
 * How high the scene at the head of a foe's page is, how high the foe stands in it, and how many others there are, and how high they stand: its name and
 * what it looks at stand clear of all of them, over the others' heads and beside its own (css.ts `.wk-left`). Regression (2026-12-28, a reader of one game's
 * wiki): the end of the line under Kid Donnelly's name lay across the head of the man behind him.
 */
const SCENE = { desk: { high: 340, foe: 300, other: 166, others: 3 }, phone: { high: 178, foe: 150, other: 88, others: 1 }, tall: { high: 280, foe: 176, other: 96, others: 1 } } as const;

export function FoePage(props: { readonly id: string; readonly ask: string | null; readonly lit: LitPage }) {
  const { w, hard, form, lost } = useFrame();
  const f = entry(w, "e", props.id);
  const [chosen, choose] = useState<string | null>(null);
  const [way, setWay] = useState(0);
  if (f === null) return null;
  const fights = f.fights.flatMap((id) => w.fights.get(id) ?? []);
  // The fight one stands in is the one one asks about; else the first that it is in from its first turn.
  const opens = (x: FightEntry): boolean => x.rows.some((r) => r.foe === f.id && r.when === undefined && (r.from ?? 1) === 1);
  const fight = fights.find((x) => x.id === chosen) ?? fights.find((x) => x.id === props.lit.fight?.id) ?? fights.find(opens) ?? fights[0] ?? null;
  const ways = fight === null ? [] : openings(fight), rows: readonly FightRow[] = ways[Math.min(way, ways.length - 1)] ?? (f.alone === undefined ? [] : [{ foe: f.id, ...f.alone }]);
  // Some moves hang on what the player does, and no table says them. One with no fight either has nothing to say here.
  const turned = rows.some((r) => r.regular.turns.length > 0);
  const others = [...new Set(rows.map((r) => r.foe))].filter((id) => id !== f.id).flatMap((id) => entry(w, "e", id) ?? []);
  const twins = rows.filter((r) => r.foe === f.id).length;
  const health = rows.find((r) => r.foe === f.id)?.health ?? f.health;
  const by = neighbours(w, f), at = SCENE[form], wide = Math.round(at.foe * 1.25);
  /** The event this fight is told as, whose choices lead into it. */
  const told = (fight?.event === undefined ? undefined : w.at.get(`v:${fight.event}`)) ?? null;
  const beside = [...others.map((o) => ({ o, nth: 0 })), ...Array.from({ length: Math.max(0, twins - 1) }, (_, i) => ({ o: f, nth: i + 1 }))].slice(0, at.others);
  const step = (id: string, on: boolean) => (
    <To to={`e:${id}`} className={cls("wk-step", on ? "wk-step-on" : "wk-step-back")} title={entry(w, "e", id)?.name ?? ""}>
      <FrameSign name="on" size={form !== "desk" ? 24 : 34} />
    </To>
  );
  return (
    <div className="wk-one-foe">
      <div className="wk-scene" style={{ height: at.high, "--foe": `${wide}px`, "--beside": `${beside.length * (at.other + 10)}px` } as CSSProperties}>
        <Ground pic={groundOf(w, f.act)} />
        {by !== null && step(by.back, false)}
        {by !== null && step(by.on, true)}
        <div className="wk-figs">
          <Pic pic={`e:${f.id}`} w={wide} h={at.foe} alt={f.name} />
          {beside.map(({ o, nth }, i) => (
            <To key={i} to={`e:${o.id}`} title={o.name}>
              <Pic pic={`e:${o.id}`} w={at.other} h={at.other} alt={o.name} nth={nth} />
            </To>
          ))}
        </div>
        <div className="wk-left">
          <div>
            <h1>
              <Plain text={f.name} />
            </h1>
            <p>
              <span>
                <b className="wk-hp">{(hard ? health.hard : undefined) ?? health.regular}</b>
                {healthWord(w)}
              </span>
              <span>
                Act {f.act}
                {f.beside !== undefined && `, ${f.beside}`}
                {fight !== null && fight.name !== f.name && <Plain text={`, ${fight.name}`} />}
                {fight?.where !== undefined && `, ${fight.where}`}
              </span>
              <Copy />
            </p>
          </div>
          {form !== "tall" && <Eyes of={f} others={others} />}
        </div>
      </div>
      {form === "tall" && <Eyes of={f} others={others} />}
      <div className="wk-rule">
        <p className="wk-big">
          <Plain text={f.rule} />
        </p>
        {f.hint !== undefined && <Door text={f.hint} size={form !== "desk" ? 40 : 60} />}
      </div>
      {(turned || fight !== null) && (
        <section>
          <div className="wk-trh">
            <h2>{turned ? "Turn by turn" : "How the fight goes"}</h2>
            {fights.length > 1 && (
              <div className="wk-switch wk-switch-low" role="group" aria-label="Which fight">
                {fights.slice(0, 4).map((x) => (
                  <button key={x.id} type="button" className="wk-sw" aria-pressed={x === fight} onClick={() => (choose(x.id), setWay(0))}>
                    <Plain text={x.name} />
                  </button>
                ))}
              </div>
            )}
            {ways.length > 1 && (
              <div className="wk-switch wk-switch-low" role="group" aria-label="How it opens">
                <span className="wk-quiet">It opens in one of {ways.length} ways</span>
                {ways.map((_, i) => (
                  <button key={i} type="button" className="wk-sw" aria-pressed={i === Math.min(way, ways.length - 1)} onClick={() => setWay(i)}>
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
            {turned && <HardSwitch />}
          </div>
          {told !== null && (
            <p className="wk-big">
              You meet it in{" "}
              <To to={told.to} className="wk-k">
                <Plain text={told.it.name} />
              </To>
              , and what you choose there says what comes of it.
            </p>
          )}
          <Track rows={rows} me={f.id} />
          {(fight?.lines ?? []).map((l, i) => (
            <p key={i} className="wk-quiet wk-fightline">
              <Txt text={l} />
            </p>
          ))}
          {lost != null && fight !== null && lost.fight === fight.id && <lost.Button />}
        </section>
      )}
      <div className="wk-cols">
        <Exact lines={f.exact} later={f.later} of={`e:${f.id}`} more="There is more to this fight. Show me." />
        <div>
          <SmallAsks on={`e:${f.id}`} asked={props.ask} />
          <WordList ids={f.words} />
        </div>
      </div>
      {((f.told ?? []).length > 0 || f.from !== undefined) && (
        <section className="wk-told">
          {(f.told ?? []).map((p, i) => (
            <p key={i}>
              <Txt text={p} />
            </p>
          ))}
          {f.from !== undefined && (
            <p>
              <a className="wk-k" href={f.from.page} target="_blank" rel="noreferrer" data-wk-from="">
                {f.from.says}
              </a>
            </p>
          )}
        </section>
      )}
    </div>
  );
}
