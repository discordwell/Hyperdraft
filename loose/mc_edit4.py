p='World.tsx'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80])
    s=s.replace(a,b)
r("""    const who = beat?.kind === 'hurt' && board ? SIDES.find((s) => board[s].id === beat.targets?.[beat.back === undefined ? 0 : 1] || board[s].id === beat.targets?.[0]) : undefined;
    if (!who || typeof beat!.n !== 'number') return;
    const force = Math.min(1, 0.25 + beat!.n * 0.12);""","""    const who = beat?.kind === 'hurt' && board ? SIDES.find((s) => beat.targets?.includes(board[s].id)) : undefined;
    const n = who && (beat!.targets![0] === board![who].id ? beat!.n : beat!.back);
    if (typeof n !== 'number') return;
    const force = Math.min(1, 0.25 + n * 0.12);""")
open(p,'w').write(s)
p='sound.ts'; s=open(p).read()
r("""    case 'hurt': { // the board says it in the picture of the contact
""","""    case 'hurt': { // the board says it in the picture of the contact
      if (typeof beat.back === 'number' && beat.targets![1] === before.you.id) return [{ voice: 'hurt', gain: more(beat.back), pan: 0 }, { voice: 'graze', gain: -3, pan }]; // you struck, and are struck back
""")
open(p,'w').write(s)
