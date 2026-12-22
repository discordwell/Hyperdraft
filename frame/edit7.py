exec(open('/tmp/frame/edit2.py').read().split("edit('kit/acting.ts'")[0])
edit('module.ts',[
("""  /** The game has a wiki page""","""  /** Running out of cards costs nothing here: a deck that runs low says so without alarm. */
  calmDeck?: boolean;
  /** The one rule of the game that people forget, in a few words: it stands by the button that ends the turn. Null: not now. */
  reminder?: string | ((board: B) => string | null);
  /** The game has a wiki page"""),
])
edit('kit/things.tsx',[
("  const end = (game.endMove ?? endMoveOf)(table.moves);\n","  const end = (game.endMove ?? endMoveOf)(table.moves);\n  const reminder = end && ENDS_TURN.test(end.kind) ? typeof game.reminder === 'function' ? game.reminder(board) : game.reminder : null;\n"),
("<MoveButton move={end} className=\"t-end\">{(game.endWord ?? endWordOf)(end, board)}</MoveButton>","<MoveButton move={end} className=\"t-end\">{(game.endWord ?? endWordOf)(end, board)}{reminder && <small className=\"t-reminder\">{reminder}</small>}</MoveButton>"),
("/** Undo and the button that ends the turn.","const ENDS_TURN = /^end/;\n\n/** Undo and the button that ends the turn, with the game's reminder over it."),
])
edit('kit/Pile.tsx',[
("export function Pile({","const DECK = /(library|deck)/i;\nconst LOW = 5; // cards left, from where on a deck says so\n\nexport function Pile({"),
("  // A pile nobody may look through","  const low = DECK.test(of) && !top && count <= LOW;\n  // A pile nobody may look through"),
("data-empty={count === 0 ? '' : undefined} aria-disabled","data-empty={count === 0 ? '' : undefined} data-low={low ? (game.calmDeck ? 'calm' : 'warn') : undefined} aria-disabled"),
(">{count}</span>",">{!low ? count : count === 0 ? 'Empty' : `${count} left`}</span>"),
])
edit('kit/kit.css',[
(".t-pile-count {",".t-pile[data-low] .t-pile-count { width: max-content; white-space: nowrap; }\n.t-pile[data-low=warn] .t-pile-count.t-pile-count { background: var(--t-bad); color: #fff; }\n.t-pile-count {"),
(".t-undo { flex-wrap","""/* Over the button that ends the turn, and no part of what is pressed. */
.t-reminder { position: absolute; right: 0; bottom: calc(100% + 8px); width: max-content; max-width: 190px; padding: 4px 9px; border-radius: 8px; background: color-mix(in srgb, var(--t-panel) 88%, transparent); color: var(--t-panel-ink); font: 600 13px/1.25 var(--t-font); letter-spacing: 0; text-align: right; text-transform: none; text-shadow: none; pointer-events: none; }
.t-undo { flex-wrap"""),
])
edit('kit/Over.tsx',[
("/** Says that it is your turn, once,","""/** A move that takes the last card of a deck says so where that deck lies. */
export function LastCards() {
  const { preview, keys, el } = usePlay();
  const own = useRef<HTMLDivElement>(null);
  const [zone] = !preview ? [] : keys().filter((key) => {
    const change = /^zone:.*(library|deck)$/i.test(key) ? preview.change(key.slice(5)) : null;
    return change?.to === 0 && Number(change.from) > 0;
  });
  useLayoutEffect(() => {
    const box = own.current, at = zone && el(zone)?.getBoundingClientRect();
    if (box && at) place(box, at);
  }, [zone, el]);
  return zone ? <div ref={own} className="t-note" data-forecast="">Takes the last card</div> : null;
}

/** Says that it is your turn, once,"""),
("""    const w = box.offsetWidth;
    const h = box.offsetHeight;
    const x = at ? at.left + at.width / 2 : window.innerWidth / 2;
    const y = at ? at.top - h - 10 : window.innerHeight * 0.4;
    box.style.left = `${Math.max(8, Math.min(window.innerWidth - w - 8, x - w / 2))}px`;
    box.style.top = `${Math.max(48, y)}px`;
  }, [notes, el, pointer]);""","""    place(box, at);
  }, [notes, el, pointer]);"""),
("/** A few words where they are needed:","""/** Stands a box of words over what it is about, or in the middle, and inside the window. */
function place(box: HTMLElement, at: DOMRect | undefined) {
  const { offsetWidth: w, offsetHeight: h } = box;
  const x = at ? at.left + at.width / 2 : window.innerWidth / 2;
  const y = at ? at.top - h - 10 : window.innerHeight * 0.4;
  box.style.left = `${Math.max(8, Math.min(window.innerWidth - w - 8, x - w / 2))}px`;
  box.style.top = `${Math.max(48, y)}px`;
}

/** A few words where they are needed:"""),
])
edit('Match.tsx',[
("import { Announce, Banner, Held, Notes }","import { Announce, Banner, Held, LastCards, Notes }"),
("          <Notes />\n","          <LastCards />\n          <Notes />\n"),
])
import re
def field(g, line, before=r'  intro: ?\[|  intro,|  intro: '):
    p=f'games/{g}/index.tsx'; s=open(p).read(); m=re.search(before,s,re.M); assert m,(g)
    s=s[:m.start()]+line+s[m.start():]; open(p,'w').write(s)
field('clankers',"  reminder: 'What you weld on last is hit first',\n  calmDeck: true,\n")
field('kindling',"  reminder: 'What you feed it is what it becomes',\n  emptyDeck: 'With an empty deck, a candle goes out at the start of your turn.',\n")
field('minecraft',"  reminder: 'Monsters come where it is dark and empty',\n  calmDeck: true,\n")
field('pokemon',"  reminder: 'An attack ends your turn',\n")
field('yugioh',"  reminder: 'They see what your face-down cards let pass',\n")
field('hearthstone',"  reminder: (board) => (board.you.burns_left > 0 ? 'You can still burn a card' : null),\n")
field('finance',"  reminder: (board) => `Each Debt costs ${board.rate} when you end`,\n  emptyDeck: 'Every draw from an empty library costs Capital: 1, then 2, then 3.',\n")
field('scp',"  reminder: (board) => (board.you.side === 'thieves' ? 'A lie burns a card, and one more for each heat' : 'Each heat on a lie burns one card more'),\n  calmDeck: true,\n")
field('cats',"  calmDeck: true,\n")
