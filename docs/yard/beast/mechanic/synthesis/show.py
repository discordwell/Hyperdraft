import json,sys
d=json.load(open(sys.argv[1]))
print({k:d.get(k) for k in ("panic","pot_push","act",'variant','echo','safe_free','mega_any','calm','strain','draw','days_held','pot_spent','size','pool','seeds')})
for k,v in d['population'].items(): print(' pop',k,':',v)
if 'players' in d:
    for dn,t in d['players'].items():
        for p,r in t.items():
            a=r['all']
            print(f"{dn:8} {p:7} win {a['win_rate']:.3f} ({a['won']}/{a['fights']}) plain {r['plain']['win_rate']:.3f} hard {r['hard']['win_rate']:.3f} boss {r['boss']['win_rate']:.3f} hpLost {a['hp_lost_won']} turns {a['turns_won']} hold {a['hold_share']} heldback {a['held_back_share']} bursts {a['bursts']} burst2 {a['fights_burst_twice']} locked {a['fights_locked']} pastbars {a['locks_past_bars']} rattledays {a['rattle_days']} perShut {a['things_a_shut']} haul {a['haul']} press2 {a['press2']}")
if 'acts' in d:
    for dn,t in d['acts'].items():
        for p,r in t.items():
            print(f"ACT {dn:26} {p:7} cleared {r['acts_cleared']}/{r['runs']} fights {r['fights_cleared']} hpLeft {r['hp_left_cleared']} heldback {r['held_back_share']} hold {r['hold_share']} bursts/fight {r['bursts_a_fight']}")
for room in ('routes','crowd'):
    if room not in d: continue
    R=d[room]; print(room.upper(),'line',R['line'],'base',R['base'],'a plain deck of seventeen',{k:v for k,v in R.get('plain',{}).items() if k!='deck'})
    for r in [k for k in R if k not in ('line','base','plain')]:
        for arm,x in R[r].items():
            print(f"{r:5} {arm:9} runs {x['runs']} growth {x['growth']} {x['growth_90']} againstPlain {x.get('against_plain')} early {x['early']} late {x['late']} bursts/run {x['bursts_a_run']} perShut {x.get('things_a_shut')} locks/run {x.get('locks_a_run')} reads { {k:(v['plays'],v['mean'],v['p90']) for k,v in x['reads'].items()} }")
if 'grown' in d:
    for lab,t in d['grown'].items():
        for dn,r in t.items():
            a=r['all']; b=r['boss']; q=r['queue']; h=r['hard']
            qr={k:(v['plays'],v['mean']) for k,v in r['queue_reads'].items() if v['plays']}
            br={k:(v['plays'],v['mean'],v['p90']) for k,v in r['boss_reads'].items() if v['plays']}
            print(f"GROWN {lab:6} {dn:24} win {a['win_rate']:.3f} ({a['won']}/{a['fights']}) hard {h['win_rate']:.3f} boss {b['win_rate']:.3f} ({b['won']}/{b['fights']}) hpLost {a['hp_lost_won']} turns {a['turns_won']} bursts {a['bursts']} locked {a['fights_locked']} pastbars {a['locks_past_bars']} heldback {a['held_back_share']} hold {a['hold_share']} perShut {a['things_a_shut']} haul {a['haul']} allin {r['allin']['win_rate']:.3f} greedy {r['greedy']['win_rate']:.3f} | queue win {q['win_rate']:.3f} hpLost {q['hp_lost_won']} perShut {q['things_a_shut']} haul {q['haul']} bursts {q['bursts']} {qr} | boss reads {br}")
if 'finds' in d:
    for lab,x in d['finds'].items():
        print(f"FINDS {lab}: starter {x['starter']}; no worse {x['no_worse']} of {x['of']}; worse: {x['worse']}")
        print('  blanks', x['blanks'])
        print('  random finds', x['random_finds'])
        print('  one find (acts, fights, health left):', {c:(r['acts_cleared'],r['fights_cleared'],r['hp_left']) for c,r in x['one_find'].items()})
if 'dare' in d:
    for k,t in d['dare'].items():
        for p,a in t.items():
            print(f"DARE {k:28} {p:7} win {a['win_rate']} hpLost {a['hp_lost_won']} dares {a['dares']} kept {a['dares_kept']} won {a['dares_won']} fightsDared {a['fights_dared']}/{a['fights']} forfeit {a['forfeit_hp']} acts {a['acts_cleared']}/{a['act_runs']} fights {a['act_fights']}")
