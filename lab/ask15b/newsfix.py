"""keeps our side of a conflict in cards.ts (our news is the later one)"""
import re
p='~/wt/hints/frontend/src/shelf/cards.ts'; s=open(p).read()
s=re.sub(r"<<<<<<< HEAD\n(.*?)=======\n.*?>>>>>>> [^\n]*\n",r"\1",s,flags=re.S); open(p,'w').write(s)
