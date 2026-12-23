"""news.py <game> "<said>" : the game's line of news, dated with this moment"""
import sys, re, datetime
p='~/wt/mend2-draft/frontend/src/shelf/cards.ts'; s=open(p).read(); g,said=sys.argv[1:3]
i=s.index(f"id: '{g}'"); j=s.index('news: {',i); k=s.index('}',j)
s=s[:j]+f"news: {{ said: '{said}', at: '{datetime.datetime.utcnow():%Y-%m-%dT%H:%M:%SZ}' "+s[k:]
open(p,'w').write(s)
