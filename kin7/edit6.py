exec(open('/tmp/kin7/edit1.py').read().split("# ---- acts.ts")[0])
sub('Table.tsx',[
("""function Piles({ who }: { who: Who }) {
  const whose = who === 'you' ? 'Your' : 'Their';
""","""/** The card one of a side's creatures is being fed: until it has burnt it does not lie with the used ones. */
function useBurning(who: Who): string | null {
  const { board, table: { beat, beatMs } } = usePlay<KinBoard>();
  const [id, set] = useState<string | null>(null);
  const later = useRef<ReturnType<typeof setTimeout>>(undefined);
  useLayoutEffect(() => {
    const b = beat as { kind: string; id?: string; to?: string } | null;
    if (still() || !beat || b?.kind !== 'feed' || !b.id || sideOf(board, b.to) !== who) return;
    const { comes, burns } = burning(who === 'you', quickness(beat, beatMs));
    clearTimeout(later.current);
    set(b.id);
    later.current = setTimeout(() => set(null), comes + burns);
    // Each beat once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);
  useEffect(() => () => clearTimeout(later.current), []);
  return id;
}

function Piles({ who }: { who: Who }) {
  const whose = who === 'you' ? 'Your' : 'Their';
  const { board, zone } = usePlay<KinBoard>();
  const burns = useBurning(who), used = zone(`${who}.used`).filter((c) => !c.ghost && c.id !== burns), top = used[used.length - 1];
"""),
("""      <Pile of={`${who}.used`} label={`${whose} used cards`} className="kin-used" />
""","""      <Pile of={`${who}.used`} label={`${whose} used cards`} className={`kin-used ${top ? '' : 'kin-none'}`}>{top && <Slip id={top.id} card={board.cards[top.id]} size="tiny" />}</Pile>
"""),
("import { Back } from './Slip';","import { Back, Slip } from './Slip';"),
("import { Fx } from './Fx';","import { burning, quickness, sideOf } from './beat';\nimport { Fx } from './Fx';"),
("import type { BoardProps } from '../../module';","import { still } from '../../kit/motion';\nimport type { BoardProps } from '../../module';"),
])
sub('kindling.css',[
(".kin-piles .kin-used[data-empty] { visibility: hidden; }",".kin-piles .kin-used:is([data-empty], .kin-none) { visibility: hidden; }"),
(".kin-piles .kin-used .kin-beads, .kin-piles .kin-used .kin-slip > span:not(.kin-photo) { display: none; }",".kin-piles .kin-used .kin-slip-side { display: none; }"),
])
