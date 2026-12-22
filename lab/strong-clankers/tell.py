"""One record as a short story: at each answer the tries and rates of the lines, workshops, and what was played.   tell.py RECORD"""
import json, re, sys
for f in sys.argv[1:]:
    print('==', f.split('/')[-1][:22])
    for l in open(f):
        try: d = json.loads(l)
        except ValueError: continue
        if d.get('type') not in ('user', 'assistant'): continue
        c = d['message']['content']
        for p in c if isinstance(c, list) else []:
            if p['type'] == 'tool_result':
                r = p['content']; r = r if isinstance(r, str) else '\n'.join(x.get('text', '') for x in r)
                ws = re.findall(r'^(?:You|They) \(.*?\): workshop (\d+)', r, re.M); ph = re.search(r'^(Your|Their) turn (\d+)', r, re.M)
                rates = re.findall(r'^\d+\.(?: WINS (\d+)% of (\d+) \(\+-(\d+)\))?', r, re.M) if 'Lines weighed' in r else []
                robots = [len(re.findall(r'^  \[c\d+\]', part, re.M)) for part in (r[r.find('\nYou ('):r.find('\nThey (')], r[r.find('\nThey ('):r.find('\nThe yard')])] if '\nYou (' in r else ''
                print(f"  <- {ph.group(0) if ph else ''} workshops {ws} robots {robots} lines {' '.join(f'{a}/{n}' for a, n, _ in rates)}")
                for x in re.findall(r'^(?:- They: (?!Send).*|Nothing is played.*|.*not a move.*|There one could.*)', r, re.M): print('       ', x[:230])
            elif p['type'] == 'tool_use': print('  >>', p['name'].split('__')[-1], json.dumps(p['input'].get('moves', ''))[:200])
            elif p['type'] == 'text': print('  ..', p['text'][:500].replace('\n', ' '))
