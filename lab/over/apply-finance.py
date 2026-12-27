import shutil
R='~/wt/frame/frontend/src/table/'; T=R+'games/finance/'
shutil.copy('~/lab/over/finance-read.css', T+'read.css')
def sub(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert a in s, (p,a[:60]); s=s.replace(a,b,1)
    open(p,'w').write(s)
sub(T+'finance.css', ("""/* The words are on the card that is held up; pointed at, it shows its picture, and the words stand beside it. */
.t-table:has(.fi) .t-announce-words, .t-inspect-face .fi-card-text { display: none; }
.t-inspect-face .fi-card-sky { flex-basis: 66%; }
""","""/* The words are on the card that is held up. */
.t-table:has(.fi) .t-announce-words { display: none; }
"""), (":is(.fi-trader, .fi-kept):is(:hover, ",":is(.fi-trader, .fi-kept):is(:hover, [data-read], "))
sub(T+'index.tsx', ("import './finance.css';\n","import './finance.css';\nimport './read.css';\n"),
("""  about: (card) => ({
    line: card.kind && !card.face_down ? KINDS[card.kind] : undefined,
    text: card.face_down ? 'It springs by itself, in your turn, when what is written on it happens.' : [
      card.text,
""","""  plain: ['Capital', 'Cash', 'Debt', 'Credit', 'Rate', 'Attack', 'Health', 'Spent'], // what the two pages before the first match are about, and what the table shows
  says: (card, where) => (where === 'table' ? ['name'] : card.kind === 'trader' || card.kind === 'order' ? ['name', 'line', 'text'] : ['name', 'text']), // pointed at in the street, its name hangs under it
  about: (card) => ({
    line: card.kind && card.kind !== 'trader' && !card.face_down ? KINDS[card.kind] : undefined,
    text: card.face_down ? 'It springs by itself, in your turn, when what is written on it happens.' : card.text,
    now: card.face_down ? undefined : [
"""))
sub(R+'module.ts', ("""  text?: string;
  /** What is told under it while""","""  text?: string;
  /** What is on it now, which its printed face cannot say (it has attacked, it wears a hat). */
  now?: string;
  /** What is told under it while"""), ("Its name, its text, both or neither. */\n  says?: (card: CardOf<B>, where: Way) => readonly ('name' | 'text')[];","Its name, its kind (`About.line`), its text, or nothing. */\n  says?: (card: CardOf<B>, where: Way) => readonly ('name' | 'line' | 'text')[];"))
sub(R+'kit/Inspect.tsx', ("text = said.includes('text') ? undefined : about.text;","text = [said.includes('text') ? null : about.text, about.now].filter(Boolean).join('\\n') || undefined;"),
 ("termsIn(about.text ?? '', spoken)","termsIn([about.text, about.now].join('\\n'), spoken)"),
 ("""    return small(r) || at.dataset.small""","""    // One whose words are printed on it would be too small to read at that size: there they are told beside it.
    return (small(r) && !(way === 'table' && card && game.says!(card, 'hand').includes('text'))) || at.dataset.small"""),
 ("name: said.includes('name') ? undefined : card.name, line: about.line,","name: said.includes('name') ? undefined : card.name, line: said.includes('line') ? undefined : about.line,"))
