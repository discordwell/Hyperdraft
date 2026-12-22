"""One record as a story: their moves, the position, the lines weighed, what was sent and what it was told.   tell.py [-s] RECORD...   (-s: shorter)"""
import json, re, sys
short = '-s' in sys.argv
for f in [a for a in sys.argv[1:] if a != '-s']:
    print('==', f.split('/')[-1][:32])
    for l in open(f):
        try: d = json.loads(l)
        except ValueError: continue
        if d.get('type') not in ('user', 'assistant'): continue
        c = d['message']['content']
        for p in c if isinstance(c, list) else []:
            if p['type'] == 'tool_result':
                r = p['content']; r = r if isinstance(r, str) else '\n'.join(x.get('text', '') for x in r)
                they = re.findall(r'^- (They: .*)$', r, re.M)
                if they: print('  THEY ', '; '.join(x[6:] for x in they)[:400])
                for x in re.findall(r'^(?:Nothing is played.*|.*not a move.*|.*names more.*|There one could.*|.*Stopped:.*|Your line \d.*|It stops there.*|The match is over.*|No lines could.*|Too many.*)', r, re.M): print('  !!   ', x[:400])
                i = r.find('\nYou: ' + (re.search(r'\nYou: ([A-Z][a-z]+), life', r) or [0, '~'])[1])
                if m := re.search(r'^(?:Your|Their) turn \d+.*$|^Choose what.*$', r, re.M): print(' #', m.group(0)[:60])
                if i >= 0 and not short:
                    for x in r[i + 1:].split('\n'):
                        if x.startswith(('You: ', '  Hearth', '  In play', '  Hand', 'They: ', '  They can', '  You can', '  You know')): print('     ', re.sub(r'mana left |, mana next turn', lambda m: {'mana left ': 'mana ', ', mana next turn': '/'}[m.group(0)], x)[:420])
                        if x.startswith('YOUR MOVE'): break
                for a in re.findall(r'^(\d+\..*)$', r[r.find('Lines weighed'):] if 'Lines weighed' in r else '', re.M)[:8]: print('    ', a[:330])
                for a in re.findall(r'^\s+They could WIN.*$', r, re.M): print('    ', a.strip()[:200])
            elif p['type'] == 'tool_use':
                i = {k: v for k, v in p['input'].items() if k not in ('code', 'name')}
                print('  >>', p['name'].split('__')[-1], json.dumps(i)[:500])
            elif p['type'] == 'text': print('  ..', p['text'][:600].replace('\n', ' '))
