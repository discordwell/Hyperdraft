// The days of a run lost, torn off his calendar and laid out on Strand's table (docs/yard/four-dollars/frame.md, "After a
// loss"): a leaf for each day of the act he died in, with the day's number, where he was and the health he had when it was
// over, each laid over the one before; an act he finished is one leaf with its number. The last is large, and stamped.

import type { CSSProperties, ReactNode } from "react";
import type { RunView } from "@yard/core";
import { sound } from "../../audio/door.ts";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { castFigure } from "../../shared/assets/resolve.ts";
import { EnemyFace } from "../../shared/ui/Face.tsx";
import { Sym } from "../../shared/ui/Sym.tsx";
import { useTip } from "../../shared/ui/Tip.tsx";
import { OFF_DUTY_SYM } from "../Calendar.tsx";
import { CasePicture } from "../LeadCard.tsx";
import { caseOfDay, dayWords } from "../Statement.tsx";
import type { AccountLine } from "../account.ts";
import { runAccount } from "../account.ts";
import { useRow } from "../hub/parts.tsx";
import PAPER from "../pocket/paper.webp";

/** Where the leaves lie, in the page's own pixels (style.ts `.loss`): the first one's left side, the last small one's at most, and from one to the next. */
const LAID = { from: 26, to: 486, apart: 92 } as const;
/** When a leaf is laid down, in ms at Normal: the first, the next after each, all of them at most, and the large one after them. */
const LAYS = { first: 160, apart: 70, all: 640 } as const;
/** No hand lays two alike: each leaf's turn, in degrees, and how far up or down it lies. */
const TURN = [-3, 1.5, -1, 2, -2, 1] as const;
const LIES = [4, -6, 2, -3, 5, -2] as const;

type Small = { readonly l: AccountLine } | { readonly act: number; readonly closed: number };

/** The run's days as they are laid: each finished act as one, then the last act's own days, and the day that ended it. */
export function leavesOf(account: readonly AccountLine[]): { readonly small: readonly Small[]; readonly last: AccountLine | null } {
  const last = [...account].reverse().find((l) => l.kind === "case") ?? null;
  if (last === null) return { small: account.map((l) => ({ l })), last };
  const days = account.slice(0, account.indexOf(last));
  const acts = [...new Set(days.map((l) => l.act))].filter((a) => a !== last.act);
  return { small: [...acts.map((act) => ({ act, closed: days.filter((l) => l.act === act && l.kind === "case").length })), ...days.filter((l) => l.act === last.act).map((l) => ({ l }))], last };
}

function Leaf(props: { readonly tip: { readonly title: string; readonly line: string; readonly page?: string }; readonly nth: number; readonly at: number; readonly left?: number; readonly fatal?: boolean; readonly number: number; readonly day?: number; readonly picture: ReactNode; readonly hp: number | null }) {
  const tip = useTip({ page: null, ...props.tip });
  const i = props.nth % TURN.length;
  const place: CSSProperties = props.fatal === true ? {} : { left: props.left, rotate: `${TURN[i]}deg`, marginBottom: -LIES[i]! };
  return (
    <span {...tip} className="loss-leaf" style={{ ...place, ["--at" as string]: `${props.at}ms` }} data-day-tile={props.day} data-act-tile={props.day === undefined ? props.number : undefined} data-fatal={props.fatal === true ? "true" : undefined} role="img" aria-label={props.tip.line === "" ? props.tip.title : `${props.tip.title}. ${props.tip.line}`}>
      <i className="loss-paper" style={{ backgroundImage: `url(${PAPER})` }} />
      <b>{props.number}</b>
      <span className="loss-pic">{props.picture}</span>
      {props.hp !== null && (
        <span className="loss-hp">
          <Sym name="heart" size={props.fatal === true ? 50 : 30} />
          {props.hp}
        </span>
      )}
      {props.fatal === true && <span className="loss-stamp">You lost.</span>}
    </span>
  );
}

export function Leaves(props: { readonly run: RunView }) {
  const store = useStore();
  const snap = useSnap();
  const { content } = store.game;
  const account = runAccount(snap.journal, { startHp: content.economy.maxHp, lost: true });
  const { small, last } = leavesOf(account);
  const lays = Math.min(LAYS.apart, LAYS.all / Math.max(1, small.length));
  useRow(small.length + (last === null ? 0 : 1), LAYS.first, lays, () => sound("leaf"));
  const step = Math.min(LAID.apart, (LAID.to - LAID.from) / Math.max(1, small.length - 1));
  const by = snap.profile.beatenBy;
  const picture = (l: AccountLine): ReactNode => {
    if (l.kind !== "case") return <Sym name={OFF_DUTY_SYM[l.kind]} size={44} />;
    const id = caseOfDay(content, l.name);
    return id === null ? null : <CasePicture content={content} caseId={id} act={l.act} />;
  };
  return (
    <div className="loss-days" data-region="account">
      {small.map((s, i) => {
        const at = { nth: i, at: LAYS.first + lays * i, left: LAID.from + step * i };
        if ("l" in s) return <Leaf key={i} {...at} tip={dayWords(s.l)} number={s.l.day} day={s.l.day} picture={picture(s.l)} hp={s.l.hpOut} />;
        return <Leaf key={i} {...at} tip={{ title: `Act ${s.act}`, line: `${s.closed} ${s.closed === 1 ? "case" : "cases"} closed.` }} number={s.act} picture={<span className="loss-act">ACT</span>} hp={null} />;
      })}
      {last !== null && (
        <Leaf
          fatal
          nth={0}
          at={LAYS.first + lays * small.length}
          tip={dayWords(last)}
          number={last.day}
          day={last.day}
          hp={0}
          picture={
            <>
              {picture(last)}
              {by !== undefined && (
                <span className="loss-by" data-region="end-people">
                  <EnemyFace enemy={castFigure(by.enemy, by.cast, []) ?? by.enemy} act={props.run.act} size={112} ring="var(--form-stamp)" />
                </span>
              )}
            </>
          }
        />
      )}
    </div>
  );
}
