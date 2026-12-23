import re,sys
p='~/wt/evening-frame/frontend/src/shelf/cards.ts'; s=open(p).read()
import datetime
at=datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:00Z')
for g,said in zip(sys.argv[1::2],sys.argv[2::2]):
    i=s.index(f"{{ id: '{g}'"); j=s.index("news: {",i); k=s.index("} }",j); assert s.find("{ id: '",i+5)==-1 or j<s.find("{ id: '",i+5)
    s=s[:j]+f"news: {{ said: '{said}', at: '{at}' "+s[k:]
open(p,'w').write(s)
