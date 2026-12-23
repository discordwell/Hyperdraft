import re,sys,datetime
p='~/wt/mend2-scp/frontend/src/shelf/cards.ts'; s=open(p).read()
i=s.index("id: 'scp'"); j=s.index("news: {",i); k=s.index("}",j)
assert j-i<900, j-i
s=s[:j]+"news: { said: %s, at: '%s' }"%(repr(sys.argv[1]),datetime.datetime.now(datetime.UTC).strftime('%Y-%m-%dT%H:%M:%SZ'))+s[k+1:]
open(p,'w').write(s)
