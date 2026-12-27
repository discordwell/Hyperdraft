import json,sys
w=json.load(open(f'/tmp/wiki-{sys.argv[1]}.json')); print('return await known(%s,%s)'%(json.dumps(sys.argv[1]),json.dumps([{'name':c['face']['name'],'text':c['rules_text']} for c in w['cards']])))
