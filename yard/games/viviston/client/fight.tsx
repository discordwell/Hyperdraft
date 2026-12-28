// The fight's place on the page: the board (`fight/board.tsx`), and round it the bar, UNDO and the end of the turn.

import { newBody } from "../look/dress.ts";
import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ActionKey, DesignBox } from "../../../packages/shell/src/game.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { askFor } from "../../../packages/shell/src/art/coming.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Since } from "../rules/fight-door.ts";
import type { Fought } from "./engine.ts";
import { FIGHT, fightKeys } from "./engine.ts";
import { counts, fighting } from "./bar.ts";
import type { Living } from "./fight/board.tsx";
import { Board, ms, stageNow, useLifted } from "./fight/board.tsx";
import { Doers } from "./fight/doers.tsx";
import { Swarm } from "./fight/swarm.tsx";
import { useSetDown } from "../look/brings.ts";
import { brings, hasCome } from "../look/needs.ts";
import { wanted } from "../look/wanted.ts";
import { drowns } from "./fight/entry.ts";
import { Onward, STANDS } from "./fight/onward.ts";
import { rules } from "./fight/rules.ts";
import type { Ev, Fight } from "./fight/seam.ts";
import { bledIn, untouched } from "./fight/seam.ts";
import { leads } from "./fight/teach.ts";
import type { Told } from "./ship.ts";
import { under } from "./her-layer.tsx";
import { Icon } from "../look/icon.tsx";
import { fights } from "../look/stand.ts";
import { Mark } from "./marks.tsx";
import type { Props } from "./parts.tsx";
import { Page, isPhone } from "./parts.tsx";
import type { Will } from "./point.ts";
import { stands } from "./move/pace.ts";
import { nextWord } from "./way-words.ts";
import { FIGHT as WORDS } from "./words.ts";
import { WHOLE } from "../rules/siege.ts";

export type BoardProps = {
  /** What the door's `see` shows. While an act plays, the fight as it was before it. */
  readonly see: unknown;
  /** The fight the playing act leads to; null once the fight is over. */
  readonly next: unknown;
  /** The act playing now, or the last one played; `n` counts them. */
  readonly played: { readonly n: number; readonly step: Fought } | null;
  /** Milliseconds since that act began to play; null when nothing plays. */
  readonly clock: () => number | null;
  /** The fight's keys that can be sent now and be done in the fight that `see` shows (`fightKeys`). */
  readonly legal: ReadonlySet<string>;
  /** Her acts that can still be taken back, each by itself. */
  readonly since?: Since<unknown> | undefined;
  readonly act: (key: string) => void;
  readonly box: DesignBox;
  /** The layer behind the page, for the board's canvas: it fills the window. */
  readonly under: () => HTMLElement;
};
/** She, her hands and the ships come out of the dark together, once all of them are there: over the empty page it lay black for a second (asked for so, 2026-12-23). What speaks of them comes with them, and the note last: "End the turn" and a note stood on the black page for seconds (asked for so, 2026-12-23). Never longer than this, ms. */
/** Whether the battle over the city ends by its lights as this turn ends. */
const byLights = (f: Fight | null): "lit" | "falls" | null => { const lights = f === null || f.over !== null || rules.battle(f) === null ? null : rules.battle(f)!.lights; return lights === null ? null : lights.left >= WHOLE ? /* she may be dead by then */ rules.ends(f!).state.over === "won" ? "lit" : null : lights.left <= -WHOLE ? "falls" : null; };
const LONGEST = 8000;
/** `of`: the run as it is; what its fight cannot be seen without has been asked for before (`needs.ts`). */
function Dark({ of, up, lift }: { readonly of: Props["model"]["obs"]; readonly up: boolean; readonly lift: (up: boolean) => void }) {
  useEffect(() => {
    let frame = 0, there = false;
    // The page waits for it as for a picture: nothing else has the line or the machine meanwhile.
    const t0 = performance.now(), whole = wanted ? askFor("the fight") : () => undefined;
    void (of === null ? Promise.resolve() : brings(of)).then(() => { there = true; });
    const look = (): void => {
      // Her arms carry numbers: these are not seen before them. Nor is any of it seen without the ships (asked for so, 2026-12-24: no fight without its ships).
      if ((there && under().her.dataset["here"] === "true" && document.querySelector(".hff-look[data-arms]") !== null && document.querySelector(".hff-look[data-ships]") !== null) || performance.now() - t0 > LONGEST) { lift(true); whole(); }
      else frame = requestAnimationFrame(look);
    };
    look();
    return () => { cancelAnimationFrame(frame); whole(); };
  }, []);
  useLayoutEffect(() => { if (!wanted || up) return; document.body.dataset["dark"] = ""; return () => { delete document.body.dataset["dark"]; }; }, [up]);
  return !wanted ? null : <i className="hf-dark" data-up={up} aria-hidden="true" />;
}
/** So long after the dark begins to go she is seen well enough, and the ships far off with her, ms. */
const SEEN = 140;
/** As a fight begins she comes out of the dark with the doors of her back open, and they fall shut; one that goes on has them shut (asked for so, 2026-12-23). The great one of the last act comes in a sound of its own. */
function useDoors(fight: Fight | null, up: boolean, lowers: boolean, won: boolean | null): Pick<Told, "open" | "swings"> {
  const since = useRef(0); useEffect(() => { if (up) since.current = performance.now(); }, [up]);
  const [[begins, ends]] = useState(() => [fight !== null && untouched(fight) && !stands(), fight !== null && ["take", "in"].includes(rules.over(fight) ?? "")] as const), [shut, falls] = useState(!begins);
  // Nothing is carried through a door that falls: until her last container stands they wait. A leaf leans over slowly before it falls, and the hand is out from under it by then.
  useEffect(() => { if (!up || shut || (lowers && /* her new roofs open for it */ !newBody)) return; const t = setTimeout(() => falls(true), Math.max(0, SEEN - (performance.now() - since.current))); return () => clearTimeout(t); }, [up, shut, lowers]);
  // They rise while the last ship still drifts, and are shut at once where that is taken back (asked for so, 2026-12-23).
  const open = won ?? ends, [rose, rises] = useState(open); useEffect(() => { if (open) rises(true); }, [open]);
  /* in ink she lies shut on her way; as a fight begins her roofs roll back and her doors fall open, and they stay so */ if (newBody) return { open: shut, swings: begins };
  if (open || rose) return { open, swings: open };
  return { open: !shut, swings: begins && (fight?.foes.some((f) => drowns(f.kind)) === true ? "unheard" : true) };
}
/** `rests`: nothing plays, and a press would be taken. */
function useOnward(step: Fought | null, fight: Fight | null, /** The next ship is coming already: nobody presses for it (asked for so, 2026-12-24). */ next: boolean, rests: boolean, end: () => void): void {
  const [on] = useState(() => new Onward());
  useEffect(() => {
    const touch = (): void => on.touch(), of = ["pointerdown", "keydown"] as const;
    for (const t of of) window.addEventListener(t, touch, { capture: true });
    return () => { for (const t of of) window.removeEventListener(t, touch, { capture: true }); };
  }, [on]);
  useEffect(() => {
    on.plays(step);
    if (rests && next) { const t = setTimeout(end, 0); return () => clearTimeout(t); }
    if (!rests || stands() || !on.goes(fight)) return;
    const t = setTimeout(() => { if (on.goes(fight)) end(); }, STANDS);
    return () => clearTimeout(t);
  }, [on, step, next, rests]);
}
/** `ms`: how long an act plays before the page goes on. */
export const board: { ms(step: Fought, before: BoardProps["see"] | null): number } = { ms };

/** The numbers of the ships are painted, and what opens on the page by itself, the words of the bar and of a button, knows of none of them: Blood said what it is on the first digit of 176 (reported 2026-12-26). A mark that such words keep off stands on each, laid anew whenever something is pointed at. */
function Numbers(): ReactNode {
  const at = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const lays = (): void => {
      const el = at.current; if (el === null) return; const all = stageNow()?.hullNumbers() ?? [], { left, top, width } = el.getBoundingClientRect(), k = el.offsetWidth === 0 ? 1 : width / el.offsetWidth;
      while (el.childElementCount < all.length) { const mark = document.createElement("i"); mark.dataset["tipClear"] = ""; mark.style.position = "absolute"; el.append(mark); }
      while (el.childElementCount > all.length) el.lastElementChild!.remove();
      all.forEach((q, i) => Object.assign((el.children[i] as HTMLElement).style, { left: `${(q.x - left) / k}px`, top: `${(q.y - top) / k}px`, width: `${q.w / k}px`, height: `${q.h / k}px` }));
    };
    for (const by of ["pointerover", "focusin"] as const) addEventListener(by, lays, true); return () => { for (const by of ["pointerover", "focusin"] as const) removeEventListener(by, lays, true); };
  }, []);
  return <span ref={at} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }} />;
}

export function FightPage(props: Props) {
  const { box, model, send } = props;
  const store = useStore();
  // When nobody stands there any more the button says what the press does (asked for so by the lead, 2026-12-22).
  const now = model.obs?.page, fight = now !== undefined && "at" in now && now.at === "fight" ? (now.fight as unknown as Fight) : null, over = fight === null ? null : rules.over(fight);
  // With nothing to take it is what comes next: somebody aboard keeps the only wreck, or none was kept (reported 2026-12-24).
  const then = now !== undefined && "at" in now && now.at === "fight" ? now.next : undefined, words = over === "take" && fight !== null && then !== undefined && !rules.takes(fight) ? { title: nextWord(then, model.obs?.act ?? 1), line: WORDS.none } : WORDS[over === "next" ? "end" : byLights(fight) ?? over ?? "end"];
  const dims = fight !== null && over === null && rules.dims(fight);
  // No hand has an order left but to let go or to be pulled elsewhere, which costs nothing: the button is what comes next (asked for so by the lead, 2026-12-23).
  const orders = [...model.legal].flatMap((k) => (k.startsWith(FIGHT) ? [k.slice(FIGHT.length).split(":")[0] ?? ""] : [])), spent = over === null && orders.includes("end") && orders.every((verb) => ["end", "drop", "put", "sit", "swarm"].includes(verb));
  // A turn that wins still bleeds first: how much stands on the button that ends it (reported 2026-12-24).
  const last = fight === null || fight.over !== null ? null : rules.ends(fight), bleeds = last?.state.over === "won" ? bledIn(last.events) : 0, said = words === WORDS.lost && last !== null && last.events.some((e) => e.t === "lost" && e.why === "bled") ? { title: WORDS.bled.title, line: WORDS.bled.line(bledIn(last.events), fight!.blood) } : words, line = dims ? WORDS.dims.line : said.line;
  const behind = fight !== null && over === "take" ? rules.behind(fight) : 0, end = useTip({ ...said, line: bleeds > 0 ? `${line} ${WORDS.bleeds(bleeds)}.` : behind > 0 ? `${line} ${WORDS.full(behind)}` : line, key: "Space" });
  const /* between two steps of the lesson she stays where she is, and all of them was fetched before the first (asked for so, 2026-12-23) */ [up, clears] = useState(() => (leads() && (fight?.turn ?? 1) > 1) || (stands() && fight !== null && hasCome(fight))), [live, tell] = useState<{ readonly now: Living; readonly goes: Will } | null>(null);
  useEffect(() => () => counts.says(null), []);
  const [lifted, lift] = useLifted(), { gone: down } = useSetDown(fight, model.obs?.containers ?? 0, isPhone(box), up), doors = useDoors(fight, up, down.length > 0, live?.now.won ?? null);
  useOnward(model.local.played?.step ?? null, over === null ? fight : null, over === "next", !model.shell.busy && !model.shell.inert, () => send({ kind: "act", key: `${FIGHT}end` as ActionKey }));
  // What the board shows at this moment, and what will be different when the turn ends: the bar goes by it while she fights.
  // What her blood comes to is said large on the board, and would push the whole bar about.
  const page = model.obs?.page;
  if (page === undefined || !("at" in page) || page.at !== "fight") return null;
  const next = model.newest?.page;
  const phone = isPhone(box);
  const { w, h } = box.size;
  return (
    <Page {...props} model={{ ...model, purse: fighting(model.purse, live?.now ?? null) }} {...(live === null ? {} : { goes: live.goes })} at="fight" stand={fights(box)} without="touch" bare doors={doors} hidden={down.length === 0 ? lifted : [...lifted, ...down]} foot={<ActionButton actionKey={`${FIGHT}end`} className={`hf-go${spent ? " hf-next" : ""}${words === WORDS.lost || words === WORDS.falls ? " hf-kills" : ""}`} control="end-turn" moveOn="end-turn" tip={end}>{dims || bleeds > 0 || behind > 0 ? <span className="hf-dims">{said.title}<small>{dims ? <span>{WORDS.dims.mark}</span> : null}{bleeds > 0 ? <span className="hf-bleeds">{WORDS.bleeds(bleeds)}</span> : behind > 0 ? <span className="hf-bleeds">{WORDS.stays(behind)}</span> : null}</small></span> : said.title}<Mark name="go" size={18} /></ActionButton>}>
      <Board
        // Another ship that comes out of this fight has a board of its own (`Falls`).
        key={page.group}
        see={page.fight}
        obs={model.obs}
        next={next !== undefined && "at" in next && next.at === "fight" && next.group === page.group ? next.fight : null}
        played={model.local.played}
        clock={() => { const at = store.replayer.progress(); return at === null ? null : at.t / at.factor; }}
        legal={fightKeys(model)}
        since={page.since}
        act={(key) => send({ kind: "act", key: `${FIGHT}${key}` as ActionKey })}
        box={box}
        under={() => under().her.parentElement as HTMLElement}
        containers={page.at === "fight" ? model.obs?.containers ?? 0 : 0}
        lifted={lift}
        living={(all, { blood: _, ...goes }) => { /* nothing is left to be done then but to go, and what finds no cubicle does not come */ const now = behind > 0 && all.containers !== undefined ? { ...all, containers: all.containers - behind } : all; counts.says(now); tell({ now, goes }); }}
      />
      {fight?.battle !== undefined && up && <Swarm fight={fight} legal={fightKeys(model)} stage={stageNow} phone={phone} busy={model.shell.busy || model.shell.inert || over === "in"} ends={fight.over !== null || (next !== undefined && !("at" in next && next.at === "fight"))} act={(key) => send({ kind: "act", key: `${FIGHT}${key}` as ActionKey })} />}
      {fight !== null && <Doers key={`does ${page.group}`} fight={fight} played={model.local.played === null ? null : { n: model.local.played.n, key: model.local.played.step.key, events: model.local.played.step.events as readonly Ev[] }} stage={stageNow} phone={phone} />}
      <Dark of={model.obs} up={up} lift={clears} />
      <Numbers />
      {/* Her blood, and what it comes to: no card stands on it, not even that of Undo right under it. */}
      <i data-tip-clear="" aria-hidden="true" style={{ position: "absolute", left: 0, bottom: h * (phone ? 0.14 : 0.09), width: w * (phone ? 0.175 : 0.23), height: h * (phone ? 0.31 : 0.175), pointerEvents: "none" }} />
    </Page>
  );
}
