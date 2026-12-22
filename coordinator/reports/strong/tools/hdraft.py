"""Haiku's drafts: its pool and its deck rated by Hard's drafter's eyes, against the three others and against what Hard's drafter would have made of its seat"""
import sys,json,glob,statistics as S; sys.path.insert(0,'~/wt/strong')
from src.ai.draft.run import Drafting,Run
from src.ai.draft.drafter import best_deck,Drafter,HARD,_choose
from src.engine import draft_run as R
seeds={}
for l in open('$LEAD/reports/strong/series/series.jsonl'):
    r=json.loads(l)
    if r.get('game')=='draft' and r.get('of')==3: seeds[r['seed']]=r
rows=[]
for f in glob.glob('/tmp/strong/runs/*.json'):
    j=json.load(open(f))
    if j['seed'] not in seeds: continue
    r=seeds[j['seed']]; pool,*others=j['pools']
    mine=best_deck(pool)[2]; foe=S.mean(best_deck(o)[2] for o in others)
    deck=j['deck']; spells=(deck or {}).get('spells') if isinstance(deck,dict) else None
    played=_choose(list(spells),HARD)[1] if spells else None
    # what Hard's drafter makes of the seat
    rows.append((j['seed'],r['deck'],r['won'],mine,foe,played)); print(j['seed'],r['deck'],'won',r['won'],f'best of its pool {mine:.1f}, others {foe:.1f}, lead {mine-foe:+.1f}; the deck it built',f'{played:.1f}' if played else '?', len(spells or []),'spells',(deck or {}).get('lands'))
print('mean lead',S.mean(r[3]-r[4] for r in rows),'built below best',S.mean(r[3]-r[5] for r in rows if r[5]))
