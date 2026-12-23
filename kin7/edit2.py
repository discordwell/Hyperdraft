exec(open('/tmp/kin7/edit1.py').read().split("# ---- acts.ts")[0])
sub('Fx.tsx',[
("import { EATS, STANDS_UP, force, givesWay, strikes, strikesAgain, thrown } from './acts';","import { EATS, STANDS_UP, force, givesWay, strikes, strikesAgain, thrown, type Deep } from './acts';"),
("import { flight } from './beat';","import { burning, flight } from './beat';"),
("""interface Stood extends Point {
  body?: HTMLElement;
}
""","""interface Stood extends Point {
  body?: HTMLElement;
  /** It stands behind the table. */
  behind?: Deep;
}
/** Where it meets the table: its feet, or the table's edge. */
const footOf = (at: Stood) => at.y + at.h / 2 - (at.behind?.deep ?? 0);
"""),
("""  return w ? { x: feet.left - base.left, y: feet.top - base.top - el.offsetHeight + h / 2, w, h, body } : null;
""","""  const edge = body.closest<HTMLElement>('.kin-behind')?.offsetHeight;
  return w ? { x: feet.left - base.left, y: feet.top - base.top - el.offsetHeight + h / 2, w, h, body, behind: edge ? { w, deep: h - edge } : undefined } : null;
"""),
("""function Again({ of, at, children, ...rest }: { of: HTMLElement; at: Point; children?: ReactNode; className: string; style?: CSSProperties; 'data-burns'?: string }) {
""","""function Again({ of, at, children, ...rest }: { of: HTMLElement; at: Stood; children?: ReactNode; className: string; style?: CSSProperties; 'data-burns'?: string }) {
"""),
("""  return <span {...rest} style={{ left: px(at.x - at.w / 2), top: px(at.y - at.h / 2), width: px(at.w), height: px(at.h), ...rest.style }}><span ref={own} />{children}</span>;
}
""","""  return <Behind at={at}><span {...rest} style={{ left: px(at.x - at.w / 2), top: px(at.y - at.h / 2), width: px(at.w), height: px(at.h), ...rest.style }}><span ref={own} />{children}</span></Behind>;
}

/** What is drawn of somebody who stands behind the table ends at its edge too. */
function Behind({ at, children }: { at: Stood; children: ReactNode }) {
  return at.behind ? <span className="kin-behind" style={{ height: px(footOf(at)) }}>{children}</span> : <>{children}</>;
}
"""),
("function Ash({ of, at, form, mirror, burns, lies }: { of: HTMLElement; at: Point;","function Ash({ of, at, form, mirror, burns, lies }: { of: HTMLElement; at: Stood;"),
("Math.min(from.h, 360 * unit), d, lands, f);","Math.min(from.h, 360 * unit), d, lands, f, from.behind);"),
("""        run(bodyOf(s.el(b.on)), [{}, { transform: thrown(d, h, 0), offset""","""        run(bodyOf(s.el(b.on)), [{}, { transform: thrown(d, h, 0, s.thing(b.on)?.behind), offset"""),
("""      const moved = givesWay(b.struck ? d : 0, h, b.struck ? f : 0.2, !!b.last);
""","""      const moved = givesWay(b.struck ? d : 0, h, b.struck ? f : 0.2, !!b.last, at.behind);
"""),
("""Math.min(from.h, 360 * unit), d, s.ms, f);
""","""Math.min(from.h, 360 * unit), d, s.ms, f, from.behind);
"""),
("""thrown(b.struck ? d : 0, Math.min(to.h, 360 * unit), b.struck ? force(b.force) : 0.2) :""","""thrown(b.struck ? d : 0, Math.min(to.h, 360 * unit), b.struck ? force(b.force) : 0.2, to.behind) :"""),
])
