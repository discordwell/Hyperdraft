import shutil
R='~/wt/frame/frontend/src/table/'; T=R+'games/mtg/'
shutil.copy('~/lab/over/mtg-read.css', T+'read.css')
def sub(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert a in s, (p,a[:60]); s=s.replace(a,b,1)
    open(p,'w').write(s)
sub(R+'magic/rules.ts', ("'terms' | 'signs' | 'about' |","'terms' | 'signs' | 'says' | 'about' |"),
("""    const text = card.text.replace(/ ?\\([^)]*\\)/g, '') + (card.warped ? `\\nCast for its warp cost ${card.warped}: it leaves at end of turn.` : '');
""","""    const text = card.text.replace(/ ?\\([^)]*\\)/g, ''), now = card.warped ? `Cast for its warp cost ${card.warped}: it leaves at end of turn.` : undefined;
"""), ("    return { text, announced: land && text.split('\\n').every((line) => ONLY_MANA.test(line)) ? null : undefined, line:","    return { text, now, announced: land && text.split('\\n').every((line) => ONLY_MANA.test(line)) ? null : now && `${text}\\n${now}`, line:"),
("  about: (card) => {\n","  says: (card, where) => (where === 'table' || card.token ? [] : ['name', 'line', 'text']), // held up it is the printed card, wide enough to be read\n  about: (card) => {\n"))
s=open(T+'index.tsx').read()
a=s.index("  // The card beside it is the printed one"); b=s.index("  modeName: (move, board) => wayOf(")
s=s[:a]+"  about: (card, id, board) => ({ ...magic.about!(card, id, board), wiki: card.token ? undefined : `card-src-cards-${slug(card.room ?? card.name)}` }),\n"+s[b:]
s=s.replace("import { termsIn } from '../../kit/Words';\n",'').replace('import { TERMS, magic, type Card','import { magic, type Card')
s=s.replace("import './tapestry.css';\n","import './tapestry.css';\nimport './read.css';\n",1); open(T+'index.tsx','w').write(s)
