import sys,base64
for l in sys.stdin:
    if l.startswith('@@SHOT '):
        _,n,b=l.split(' ',2); open('~/lab/evening/draft/shots/%s.png'%n,'wb').write(base64.b64decode(b)); l='[shot %s]\n'%n
    sys.stdout.write(l); sys.stdout.flush()
