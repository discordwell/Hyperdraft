def edit(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('Hand.tsx',[("""function Waiting({ id }: { id: string }) {""","""function Waiting({ id, nth }: { id: string; nth: number }) {"""),
("""style={{ '--limp': 0.8 + 0.1 * Math.min(7, card.cost ?? 1) } as CSSProperties}""","""style={{ '--limp': 0.8 + 0.1 * Math.min(7, card.cost ?? 1), '--nth': nth } as CSSProperties}"""),
("""export function Hand() {
  return <Fan className="fi-hand" fan={0}>{(c) => <Waiting id={c.id} />}</Fan>;""","""/** `deals`: the match begins with these, and nobody is asked which to keep (a lesson): they are dealt here. */
export function Hand({ deals }: { deals: boolean }) {
  const { board: { you } } = usePlay<FinanceBoard>();
  return <Fan className={deals ? 'fi-hand fi-deals' : 'fi-hand'} fan={0}>{(c) => <Waiting id={c.id} nth={you.hand.indexOf(c.id)} />}</Fan>;""")])
edit('Board.tsx',[("""      {!deal && <Hand />}""","""      {!deal && <Hand deals={begins} />}"""),
("""  const deal = board.phase === 'deal';
""","""  const deal = board.phase === 'deal';
  const [begins] = useState(() => !deal && table.steps.filter((s) => s.by === 'you').length < 2); // a lesson: its first move is made before the board is seen
""")])
edit('finance.css',[(""".t-table:has(.t-covered) .fi-dealt { animation-play-state: paused; }""",""".fi-deals .fi-waiting { animation: fi-deal .34s cubic-bezier(.2, .8, .3, 1) calc(var(--nth) * 85ms + 340ms) backwards; }
.t-table:has(.t-covered) :is(.fi-dealt, .fi-deals .fi-waiting) { animation-play-state: paused; }"""),
(""".fi-crowd, .fi-dealt, .fi-door img""",""".fi-crowd, .fi-dealt, .fi-waiting, .fi-door img""")])
