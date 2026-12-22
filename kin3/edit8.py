def sub(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(p,a,s.count(a)); open(p,'w').write(s.replace(a,b))
f='frontend/src/table/games/kindling/'
sub(f+'layout.ts','''const NARROW = '(max-width: 700px)';
export function usePlanOfWindow(): Plan {
  const [narrow, set] = useState(() => typeof matchMedia === 'function' && matchMedia(NARROW).matches);
''','''const NARROW = '(max-width: 700px)';
export const isNarrow = () => typeof matchMedia === 'function' && matchMedia(NARROW).matches;
export function usePlanOfWindow(): Plan {
  const [narrow, set] = useState(isNarrow);
''')
sub(f+'index.tsx','''  yourMove: (board) => (board.turn_of !== 'foe' ? 'Your turn' : board.attack_may_come ? 'Their turn. They have not attacked yet' : 'Their turn ends'),
''','''  // A phone's strip has room for whose turn it is; the rest stands in the question.
  yourMove: (board) => (board.turn_of !== 'foe' ? 'Your turn' : !board.attack_may_come ? 'Their turn ends' : isNarrow() ? 'Their turn' : 'Their turn. They have not attacked yet'),
''')
sub(f+'index.tsx',"import { DeckFace, DoorPicture } from './Door';\n","import { DeckFace, DoorPicture } from './Door';\nimport { isNarrow } from './layout';\n")
sub(f+'Asked.tsx','''  const plan = usePlan();
''','''  const plan = usePlan();
  const [x, y] = plan.half.you.front;
''')
sub(f+'Asked.tsx',"at(plan, plan.half.you.front)}>","at(plan, [x + (plan.wide ? 40 : 0), y])}>")
sub(f+'kindling.css','''  .kin-asks:is([data-of=open], [data-of=promote]) > b { width: calc(150 * var(--u)); white-space: normal; text-wrap: balance; }
''','''  .kin-asks:is([data-of=open], [data-of=promote]) > b { width: calc(174 * var(--u)); padding-inline: .5em; white-space: normal; text-wrap: balance; }
''')
