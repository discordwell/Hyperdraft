"""turns.py RECORD   each decision: round, scores, our best lines with their chances, and what was played"""
import json, re, sys
last = ''
def res(p):
    r = p['content']; return r if isinstance(r, str) else "\n".join(x.get('text', '') for x in r)
size = []
for l in open(sys.argv[1]):
    try: d = json.loads(l)
    except ValueError: continue
    if d.get('type') not in ('assistant', 'user'): continue
    c = d['message']['content']
    for p in c if isinstance(c, list) else []:
        if p['type'] == 'text' and d['type'] == 'assistant' and p['text'].strip(): print('   SAYS', p['text'][:300].replace('\n', ' '))
        if p['type'] == 'tool_use': print('=> ', p['name'].split('__')[-1], json.dumps({k: v for k, v in p['input'].items() if k != 'code'})[:300])
        if p['type'] == 'tool_result':
            r = res(p); size.append(len(r))
            rnd = re.search(r'Round (\d+) of', r); mine = re.search(r'You are the (\w+): (\d+) of \d+ points, (\d+) money, (\d+) of', r); they = re.search(r'They are the \w+: (\d+) of \d+ points, (\d+) money', r)
            print(f"--- {len(r)} chars; round {rnd and rnd[1]}; {mine and mine.groups()} v {they and they.groups()}")
            for x in re.findall(r'^(?:BREAK-IN.*|- They: .*|You: .*|\d\. WINS.*|Nothing is played yet.*|.*could WIN.*|Chance that it is.*|What the thieves can see says.*|The match is over.*|.*Stopped:.*)$', r, re.M): print('   ', x[:260])
print('mean chars a reply', sum(size) / max(1, len(size)), len(size))
