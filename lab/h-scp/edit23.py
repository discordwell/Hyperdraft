B='~/wt/h-scp/frontend/src/table/games/scp/'
s=open(B+'scp.css').read()
a=".scp-black { background: linear-gradient(#050306, #0d070b);"
b=".scp-black[data-shown] { background: rgb(9 4 8 / .7); }\n"
assert s.count(a)==1 and s.count(b)==1
s=s.replace(a,".scp-black { background: rgb(9 4 8 / .7); /* what stood there can still be made out: flat black looked unfinished (2026-12-28) */").replace(b,"")
open(B+'scp.css','w').write(s)
