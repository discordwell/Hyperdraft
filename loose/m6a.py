p='magic/rules.ts'; s=open(p).read()
s=s.replace("""    if (!board.turn) return 'What goes to the bottom?'; // of a hand drawn anew""","""    if (!begun(board)) return 'What goes to the bottom?'; // of a hand drawn anew""")
s=s.replace("""board.active === 'foe' || !board.turn ? null""","""board.active === 'foe' || !begun(board) ? null""")
s=s.replace("""turnName: (board) => (board.turn ? `""","""turnName: (board) => (begun(board) ? `""")
s=s.replace("""/** What ended it, as either core says it. */""","""/** Before the first turn the hands are drawn, kept, and paid for with cards that go to the bottom. */
const begun = (board: MagicBoard): boolean => board.turn > 0 && board.step !== 'mulligan';

/** What ended it, as either core says it. */""")
open(p,'w').write(s)
