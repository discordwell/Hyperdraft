import json
b=json.load(open('/tmp/clk2/boards.json'))
for x in b:
    d=x['board']; a=d['attack']
    if d['phase'] in('blocks','attacking') : print(x['match'],x['n'],x['decks'],d['phase'],d['to_move'],len(d['foe']['robots']),'v',len(d['you']['robots']),'lanes',len(a['lanes']) if a else 0, 'blk', sum(1 for l in a['lanes'] if l['blocker']) if a else 0)
