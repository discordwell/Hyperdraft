exec(open('/tmp/frame/edit2.py').read().split("edit('kit/acting.ts'")[0])
edit('kit/acting.ts',[("/^(toss|mark)$/","/^(toss|mark|stop)$/")])
edit('games/pokemon/Mon.tsx',[
("""          <span key={e.id} className="pk-bead-thing" data-own-touch="" data-can="spot" onPointerEnter={(p) => p.pointerType === 'mouse' && rest(move)} onPointerLeave={() => rest(null)}
            onClick={() => (pointer.current.touch && aimed !== move ? rest(move) : make(move))}>{bead}</span>
""","""          <span key={e.id} className="pk-bead-thing" data-thing={like.id} data-can="spot">{bead}</span>
"""),
])
