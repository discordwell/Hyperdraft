import shutil
T='~/wt/frame/frontend/src/table/games/depths/'
shutil.copy('~/lab/over/depths-read.css', T+'read.css')
p=T+'depths.css'; s=open(p).read()
a=s.index("/* What is read stands on the same black glass"); b=s.index("/* Their card is held up low in the middle")
new="""/* What is said under a card of theirs stands on black glass, in the letters of the sea's own signs. */
.t-table[data-game=depths] .t-announce-words { background: rgb(5 20 28 / .95); color: var(--dp-salt); font: 400 20px/1.16 var(--dp-face); text-transform: uppercase; letter-spacing: .035em; }

"""
s=s[:a]+new+s[b:]; open(p,'w').write(s)
p=T+'index.tsx'; s=open(p).read()
s=s.replace("import './depths.css';\n","import './depths.css';\nimport './read.css';\n",1); assert "read.css" in s
assert "  about: (card, id, board) => {" in s
s=s.replace("  about: (card, id, board) => {","  says: () => [],\n  about: (card, id, board) => {",1); open(p,'w').write(s)
