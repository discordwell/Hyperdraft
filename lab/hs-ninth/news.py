import re,sys,datetime
p='~/wt/mend2-hearthstone/frontend/src/shelf/cards.ts'; s=open(p).read()
now=datetime.datetime.now(datetime.UTC).strftime('%Y-%m-%dT%H:%M:%SZ')
i=s.index("{ id: 'hearthstone'"); t,n=re.subn(r"news: \{ said: '[^']*', at: '[^']*' \}", "news: { said: '%s', at: '%s' }"%(sys.argv[1],now), s[i:], count=1); assert n==1 and len(sys.argv[1].split())<=9
open(p,'w').write(s[:i]+t)
