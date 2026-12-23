def sub(p, pairs):
    t=open(p).read()
    for a,b in pairs:
        assert t.count(a)==1,(p,a[:60],t.count(a)); t=t.replace(a,b)
    open(p,'w').write(t)
sub('Field.tsx',[
("/** The rows as they would be with the previewed newcomers in them. */","""/** Yours that comes for what is just being given up: until that is gone it hangs over its hollow. */
function useAwaited(): Step<DuelBoard> | null {
  const { table } = usePlay<DuelBoard>(), next = table.coming;
  return next?.by === 'you' && next.source && ['summon', 'set'].includes(next.kind) && (table.beat as { what?: string } | null)?.what === 'tribute' ? next : null;
}

/** The rows as they would be with the previewed newcomers in them. */"""),
("""  const { board, preview, zone } = usePlay<DuelBoard>();
  const now = board[side][row], then = (preview?.board as DuelBoard | undefined)?.[side]?.[row];
  const ghosts = new Set(zone(`${side}.${row}`).filter((c) => c.ghost).map((c) => c.id));""","""  const { board, preview, zone } = usePlay<DuelBoard>(), awaited = useAwaited();
  const now = board[side][row], then = (awaited ? awaited.board : (preview?.board as DuelBoard | undefined))?.[side]?.[row];
  const ghosts = new Set(awaited ? [awaited.source] : zone(`${side}.${row}`).filter((c) => c.ghost).map((c) => c.id));"""),
("  const { card, preview, aimed } = usePlay<DuelBoard>(), now = card(id);\n  if (!ghost || !now) return now;","  const { card, preview, aimed } = usePlay<DuelBoard>(), now = card(id), awaited = useAwaited();\n  if (!ghost || !now) return now;\n  if (awaited) return { ...now, ...awaited.board.cards[id] };"),
("const over = ghost && !sent, falls","const over = ghost && (!sent || !!useAwaited()), falls"),
("    } else if (falls && hangs.current.length) {","    } else if (hangs.current.length) {"),
("import type { Card, DuelBoard, Side } from './types';","import type { Step } from '../../types';\nimport type { Card, DuelBoard, Side } from './types';"),
])
sub('Shards.tsx',[("  delete node.dataset.gone;\n  copy.style.visibility = 'hidden';\n  copy.after(node);\n  const white","  for (const mark of ['gone', 'aimed', 'can']) delete node.dataset[mark];\n  copy.style.visibility = 'hidden';\n  copy.after(node);\n  const white"),
("  white.className = 'yg-white';","  white.className = 'yg-white yg-light';")])
sub('yugioh.css',[(".yg-over { position",".yg-light { background: radial-gradient(closest-side, #fffef4 45%, #ffe7a0); box-shadow: 0 0 calc(40 * var(--s)) calc(10 * var(--s)) rgb(255 224 130 / .9); }\n.yg-over { position")])
