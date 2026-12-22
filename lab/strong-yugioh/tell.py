"""One record as a short story.   tell.py RECORD... [-v]: each answer: position in short, the other side's moves, the lines with rates; and what was played."""
import json, re, sys
V = '-v' in sys.argv
def short(r):
    out = []
    ph = re.search(r'^(Your|Their) turn (\d+), (.*)$', r, re.M)
    if not ph: return out
    body = r[ph.start():]; body = body[:body.find('\nCards of theirs')] if '\nCards of theirs' in body else body
    side = []
    for part in re.split(r'^(?=(?:You|They): )', body, flags=re.M)[1:]:
        head = part.split('\n')[0]; row = {'hand': [], 'monsters': [], 'spells and traps': []}; at = None; field = ''
        for x in part.split('\n')[1:]:
            k = x.strip().rstrip(':')
            if x.startswith(' ') and not x.startswith('  ') and k in row: at = k; continue
            m = re.match(r'^  \[(\w+)\] (.*)', x)
            if m and at:
                t = m[2]; n = t.split(',')[0]; nums = re.search(r'(\d+/\d+)', t); pos = 'D' if 'in defence' in t and 'face-down' not in t else 'S' if 'face-down in defence' in t else ''
                seen = re.search(r'let pass: ([^,]*(?:, (?:a|an|the|another|being) [^,]*)*)', t)
                row[at].append(f"{m[1]}={n}" + (f" {nums[1]}{pos}" if nums and at == 'monsters' else pos) + ('*' if at == 'spells and traps' and 'face-down' in t else '') + (f" <{seen[1]}>" if seen else ''))
            elif x.startswith(' field spell'): field = x.strip()
        hd = re.match(r'(\w+): (\d+) life points, (\d+) in hand, (\d+) in deck(.*)', head)
        side.append(f"     {hd[1]} {hd[2]} hand {hd[3]} {'; '.join(row['hand'])} | {'; '.join(row['monsters'])} | {'; '.join(row['spells and traps'])} {field}{hd[5].replace(' in battle on their next turn to what stands there now', '').replace(' in battle this turn to what stands there now','')}" if hd else head)
    now = re.search(r'^Now \(.*$', r, re.M)
    return [f"  [{ph[0]}]", *side] + (["     " + now[0][:260]] if now else [])
def play(f):
    print('==', f.split('/')[-1][:30])
    for l in open(f):
        try: d = json.loads(l)
        except ValueError: continue
        if d.get('type') == 'result': print('  RESULT', str(d.get('result'))[:400]); continue
        if d.get('type') not in ('user', 'assistant'): continue
        c = d['message']['content']
        for p in c if isinstance(c, list) else []:
            if p['type'] == 'tool_result':
                r = p['content']; r = r if isinstance(r, str) else '\n'.join(x.get('text', '') for x in r)
                for x in re.findall(r'^(?:You: .*|Stopped.*|Nothing .*|- They: .*|- .*life.*|.*not a move.*|There one could.*|The match is over.*|.*The match.*|Your line \d.*|They are still.*|Would happen.*)$', r, re.M): print('    ', x[:300])
                for x in short(r): print(x)
                if 'Lines weighed' in r:
                    for x in re.findall(r'^(?:\d+\. .*|   Their likely.*|   They could.*)$', r[r.find('Lines weighed'):], re.M): print('       ', x[:420])
                elif 'YOUR MOVE' in r: print('        (no lines)', r[-200:].replace('\n', ' ') if V else '')
            elif p['type'] == 'tool_use': print('  >>', p['name'].split('__')[-1], json.dumps({k: v for k, v in p['input'].items() if k not in ('code', 'say')})[:400], '--', p['input'].get('say', ''))
            elif p['type'] == 'text': print('  ..', p['text'][:600].replace('\n', ' '))
if __name__ == '__main__':
    for f in sys.argv[1:]:
        if f != '-v': play(f)
