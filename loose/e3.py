p='beat.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("""  /** What you play is paid as it is let go, not when all it does is over. */
  const pays = (cost: unknown) => ({ 'you.cash': Math.max(0, board.you.cash - n0(cost)) });
""","""  /** What is played is paid as it is let go, not when all it does is over. */
  const pays = (cost: unknown) => ({ [`${seat}.cash`]: Math.max(0, n0(board[seat].cash) - n0(cost)) });
""")
r("""...(seat === 'you' && { set: { 'you.hand': board.you.hand.filter((c) => c !== id), ...pays(card?.cost) } }) };""","""set: { ...pays((card ?? its).cost), ...(seat === 'you' && { 'you.hand': board.you.hand.filter((c) => c !== id) }) } };""")
r("""...(seat === 'you' && { 'you.hand': board.you.hand.filter((c) => c !== step.source), ...pays(board.cards[step.source ?? '']?.cost) }) } };""","""...pays((board.cards[step.source ?? ''] ?? step.board.cards[step.source ?? ''])?.cost), ...(seat === 'you' && { 'you.hand': board.you.hand.filter((c) => c !== step.source) }) } };""")
r("""set: { ...set, ...(seat === 'you' && { 'you.hand': board.you.hand.filter((c) => c !== id), ...pays(card?.cost) }) } };""","""set: { ...set, ...pays((card ?? now).cost), ...(seat === 'you' && { 'you.hand': board.you.hand.filter((c) => c !== id) }) } };""")
open(p,'w').write(s)

p='Blows.tsx'; s=open(p).read()
a=s.index("/** An order goes to what it is for: the scissors"); b=s.index("  // One that hurts by what is written on it lets fly at them")
s=s[:a]+"""const THERE = 0.62; // of its flight: what is thrown has got there, and is pressed flat against it
/** What is painted on an order goes to what it is for: the scissors to the string, the gavel down on the table, the phone to every debtor. It is there after `ms`. */
function hurl(box: HTMLElement, draw: string, start: DOMRect, painted: boolean, goals: DOMRect[], ms: number) {
  const base = box.getBoundingClientRect(), s = sprite(draw);
  goals.forEach((goal, i) => {
    const it = new Image();
    it.src = s.src;
    it.style.aspectRatio = `${s.w} / ${s.h}`;
    box.append(it);
    const { offsetWidth: w, offsetHeight: h } = it, as = painted && w && h ? Math.min(start.width / w, start.height / h) : 0.9; // as large as it was painted
    const from = `${start.left + start.width / 2 - base.left}px ${start.top + start.height / 2 - base.top}px`, to = `${goal.left + goal.width / 2 - base.left}px ${goal.top + Math.min(goal.height * 0.42, 130) - base.top}px`;
    fly(box, it, [
      { translate: from, scale: String(as), rotate: '0deg', opacity: i ? 0 : 1 }, { translate: from, scale: String(as * 1.14), rotate: '-14deg', opacity: 1, offset: 0.22, easing: 'cubic-bezier(.6,0,.9,.6)' },
      { translate: to, scale: '1.05', rotate: '10deg', opacity: 1, offset: THERE }, { translate: to, scale: '1.3 .84', rotate: '4deg', opacity: 1, offset: 0.72 }, { translate: to, scale: '1.15', rotate: '0deg', opacity: 0 },
    ], { duration: ms / THERE, delay: i * 45 });
  });
}

/** Orders on their way: one that is played, and one that lay face down, once it has been read. */
export function Throws() {
  const { table: { beat, beats, beatMs, coming }, board, el } = usePlay<FinanceBoard>();
  const own = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const sprung = beat?.kind === 'spring', draw = String(beat?.thrown ?? '');
    if (still() || !draw || typeof document.body.animate !== 'function') return;
    const by = (sprung ? beat?.by : coming?.by) === 'foe' ? 'foe' : 'you', ms = Math.max(200, Math.min(sprung ? FLIES_MS : 480, beatMs));
    const lets = () => {
      const card = outOfCard(draw, el(`zone:${by}.discard`)), start = card ?? el(by === 'foe' ? 'thing:foe' : 'place:home')?.getBoundingClientRect();
      const goals = list(beat?.at).slice(0, 8).flatMap((id) => el(`thing:${id}`)?.getBoundingClientRect() ?? []);
      if (own.current && start) hurl(own.current, draw, start, !!card, goals, ms);
    };
    if (!sprung) return lets();
    const held = document.querySelector<HTMLElement>('.t-announce-card'), lay = document.querySelector(`.fi-side[data-who=${by}]`)?.getBoundingClientRect(), r = held?.getBoundingClientRect();
    if (held && r && lay) held.style.setProperty('--out', `translate(${lay.left + lay.width / 2 - r.left - r.width / 2}px, ${lay.top + lay.height / 2 - r.top - r.height / 2}px)`);
    const timer = setTimeout(lets, Math.max(0, beatMs - ms));
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat && `${coming?.n}.${beats.length}`]);
"""+s[b:]
r("""  const s = sprite(draw);
  return (
    <>
      <div className="fi-papers" aria-hidden />
      {now && <div ref={own} className="fi-throws" key={`${coming?.n}.${beats.length}`} aria-hidden>{at.map((id) => <img key={id} src={picture(`${draw}.0`)} style={{ aspectRatio: `${s.w} / ${s.h}` }} alt="" />)}</div>}
    </>
  );""","""  return <><div className="fi-papers" aria-hidden /><div ref={own} className="fi-throws" aria-hidden /></>;""")
# losses sounds
r("""    if (ends) say('slam', { pan });
    else if (lost >= 4) say('hit', { pan, gain: -4 });
""","""    if (ends) say('slam', { pan });
    else if (beat.kind === 'bill') say('paid', { pan, gain: Math.min(3, lost - 4) }); // one sound for one loss
    else say(lost >= 4 ? 'hit' : 'graze', { pan, gain: lost >= 4 ? -3 : 0 });
""")
open(p,'w').write(s)
p='finance.css'; s=open(p).read()
import re
r(""".fi-sprung { position: absolute; z-index: 42; left: 50%; top: 44%; width: calc(260 * var(--u)); transform: translate(-50%, -50%); animation: t-announce .22s; filter: drop-shadow(0 20px 40px rgb(0 0 0 / .5)); }
""","")
r("""  .fi-sprung { width: 190px; } .fi-ask""","""  .fi-ask""")
r("""/* What was painted on it has gone off""","""/* One that lay face down comes out of its envelope (`Throws` says where that lay), and hangs on nothing. */
.t-table:has(.fi[data-beat=spring]) .t-announce-card { animation: fi-out .36s cubic-bezier(.3, .1, .3, 1); }
.t-table:has(.fi[data-beat=spring]) .t-announce-face { animation: none; } .t-table:has(.fi[data-beat=spring]) .t-announce-face::before { content: none; }
/* What was painted on it has gone off""")
open(p,'w').write(s)
