import json,pathlib
W=pathlib.Path('~/wt/wiki-frame/src/wiki/looks')
S=dict(
 hearthstone=dict(energy='mana',creature='minion',monster='minion',guy='minion',hp='health',fireplace='hearth',furnace='hearth',defend='taunt',trash='burn',weapon='weapon'),
 kindling=dict(evolve='grow',energy='light',mana='light',lives='candles',life='candles',hp='health',animal='creature',monster='creature',active='front',item='charm'),
 minecraft=dict(hp='health',life='health',creature='mob',minion='mob',dig='mine',attack='strike',house='base',home='base',mana='materials',block='guard'),
 scp=dict(mana='money',energy='money',coins='money',cash='money',room='cell',match='action',lamp='action',thief='thieves',hp='hand'),
 mtg=dict(hp='life',health='life',monster='creature',minion='creature',energy='mana',sideways='tapped',turned='tapped',summon='cast',discarded='graveyard',exhausted='tapped'),
 cats=dict(sofa='couch',food='bowl',sun='sunbeam',score='points',trick='round',creature='cat',monster='cat',strength='number',power='number',race='breed'),
 yugioh=dict(sacrifice='tribute',creature='monster',minion='monster',hp='life',health='life',grave='graveyard',exile='banish',defense='defence',defend='defence',sideways='defence'),
 pokemon=dict(hp='hit',health='hit',kill='knock',died='knock',mana='energy',swap='switch',creature='pokemon',monster='pokemon',active='front',lives='prize'),
 finance=dict(mana='cash',energy='cash',money='cash',hp='capital',life='capital',loan='debt',interest='rate',creature='trader',monster='trader',animal='trader'),
 clankers=dict(mana='compute',energy='compute',life='workshop',creature='robot',minion='robot',mech='robot',bot='robot',heal='repair',tired='exhausted',armor='plating'),
 depths=dict(mana='torpedoes',hp='hull',health='hull',life='hull',ship='boat',submarine='boat',sub='boat',radar='sonar',attack='fire',shoot='fire'),
)
S['draft']=S['mtg']
del S['hearthstone']['weapon']; del S['scp']['hp']
for g,m in S.items():
    p=W/f'{g}.json'; s=p.read_text(); d=json.loads(s)
    line=f' "same": {json.dumps(m,ensure_ascii=False)}'
    assert len(m)<=10
    import re
    s=re.sub(r',\n "same": \{[^\n]*\}','',s).rstrip(); assert s.endswith('}')
    s=s[:-1].rstrip()+',\n'+line+'\n}\n'; json.loads(s); p.write_text(s)
