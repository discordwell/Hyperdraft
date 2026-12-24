import json,sys
P='~/lab/ask14/held2/'
key=json.load(open(P+'key.json')); J=json.load(open(P+'judged-a.json'))|json.load(open(P+'judged-b.json'))
first=json.load(open(P+'first.json')) if len(sys.argv)>1 and sys.argv[1]=='f' else None
print(list(key.items())[0], J[list(key)[0]])
