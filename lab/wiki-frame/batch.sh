#!/bin/bash
# batch.sh   all twelve, both sizes, what the brief asks to be looked at
cd ~/lab/wiki-frame; G="cats clankers depths draft finance hearthstone kindling minecraft mtg pokemon scp yugioh"
python3 - > /tmp/wf-list.txt <<'P'
import json, urllib.request
for g in "cats clankers depths draft finance hearthstone kindling minecraft mtg pokemon scp yugioh".split():
    e = json.load(urllib.request.urlopen(f'http://127.0.0.1:8790/api/wiki/{g}/entries.json'))
    card = max(e['cards'][:60], key=lambda c: len(c.get('goes', [])) * 1000 + len(json.dumps(c['tiers'])))['id']
    print(g, f"{g}@#/cards", f"{g}@#/cards/{card}", f"{g}@#/decks", f"{g}@#/decks/{e['decks'][0]['id']}", f"{g}@#/words", f"{g}@#/words/{e['words'][0]['id']}", f"{g}@#/hints", f"{g}@#/how/{e['pages'][1]['id']}", f"{g}@@how_do_I_win".replace('_', ' ').replace(' ', '~'))
P
for f in ${FORMS:-desk phone}; do PORT=8791 node see.mjs mine $f $(cat /tmp/wf-list.txt); done
for f in ${FORMS:-desk phone}; do PORT=8791 node lie.mjs mine $f $G; done
