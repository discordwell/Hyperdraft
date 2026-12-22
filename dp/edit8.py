exec(open('/tmp/dp/edit1.py').read().split("sub('src/engine/depths_core.py'")[0])
sub('frontend/src/table/YourRecord.tsx', [
('''    <span className="t-record" data-few={few || undefined}>
''','''    <span className="t-record" data-few={few || undefined}>
      {!few && <span>{`last ${kind === 'runs' ? 'draft' : 'match'}${shown.length === 1 ? '' : kind === 'runs' ? 's' : 'es'}`}</span>}
'''),
('''      {tally && (!few''','''      {!tally && <span className="t-record-now"><span>{LEVEL_WORDS[at]}</span><span>none yet</span></span>}
      {tally && (!few'''),
])
