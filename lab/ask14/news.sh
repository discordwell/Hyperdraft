#!/bin/bash
# news.sh game "words"
cd ~/wt/wiki-frame && python3 - "$1" "$2" <<'P'
import sys,re,datetime
g,w=sys.argv[1:]; p='frontend/src/shelf/cards.ts'; s=open(p).read()
i=s.index(f"id: '{g}'"); j=s.index("news: {",i); k=s.index("} }",j)
s=s[:j]+f"news: {{ said: '{w}', at: '{datetime.datetime.now(datetime.timezone.utc):%Y-%m-%dT%H:%M:%SZ}' "+s[k:]
open(p,'w').write(s)
P
git diff frontend/src/shelf/cards.ts | grep '^+ '
