import subprocess,sys,re,pathlib
R=pathlib.Path('~/wt/clean-frame/frontend')
F=[
 ('setdown strikes neighbour','src/table/play.tsx',"    if (grip !== 'drag' || !from) return false;\n    const far","    if (grip !== 'nothing' || !from) return false;\n    const far"),
 ('under the hand is the table','src/table/play.tsx',"    return !!r && y >= r.bottom && x >= r.left && x <= r.right;","    return false;"),
 ('finger near takes neighbour','src/table/play.tsx',"    if (on !== null && live.current.moves.some((m) => can(m) && m.source === on)) return null;\n",""),
 ('click after touch opens pile','src/table/play.tsx',"      if (!button || button.contains(touchedOn)) return;","      if (button || !button) return;"),
 ('early click forgotten','src/table/play.tsx',"    if (move) make(move);\n    else if (as === 'thing')","    if (move) return;\n    else if (as === 'thing')"),
 ('old answer over new board','src/table/useTable.ts',"    if (answer.last < have - 1) return; // older than what is on the screen\n",""),
 ('lost is not sent again','src/table/useTable.ts',"          if (!lost(e)) return NOT_MADE;","          if (lost(e) || !lost(e)) return NOT_MADE;"),
 ('line that loses not warned','src/table/useTable.ts',"answer.loses ? LOSES : null","null"),
 ('undo stops between','src/table/useTable.ts',"      if (why || left.current || !goes || !game?.between?.(held.current[held.current.length - 1].board)) return why;","      if (why || !why) return why;"),
 ('preview kept over a new step','src/table/useTable.ts',"    looks.current.clear();\n",""),
 ('empty seat not waited for','src/table/useTable.ts',"(page.turn === 'foe' || page.guest?.name === null)","(page.turn === 'foe')"),
 ('left match kept when over','src/table/memory.ts',"    delete all[page.game];\n",""),
 ('back to match from the deal','src/table/useTable.ts',"setShown(held.current.length - 1);\n  }, []);","setShown(-1);\n  }, []);"),
 ('watched match can be moved','src/table/useTable.ts',"wait, covered","wait, covered"),
]
def tests(): return ['src/table/'+x for x in ('spends.test.tsx','hands.test.tsx','foreseen.test.tsx','line.test.tsx','said.test.tsx','turn.test.tsx','Lesson.test.tsx','games/depths/page.test.tsx')]
only=sys.argv[1:] 
for name,f,old,new in F:
    if old==new or (only and not any(o in name for o in only)): continue
    p=R/f; s=p.read_text()
    if s.count(old)!=1: print('??',name,s.count(old)); continue
    p.write_text(s.replace(old,new))
    try:
        r=subprocess.run(['npx','vitest','run',*tests(),'--reporter=verbose'],cwd=R,capture_output=True,text=True,timeout=300)
        o=re.sub(r'\x1b\[[0-9;]*m','',r.stdout)
        red=[l.strip()[:170] for l in o.splitlines() if l.startswith(' × ')]
        print(('RED  ' if red else 'GREEN'),name,'|',len(red)); [print('      ',l) for l in red[:3]]
    finally: p.write_text(s)
    sys.stdout.flush()
