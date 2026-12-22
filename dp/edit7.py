exec(open('/tmp/dp/edit1.py').read().split("sub('src/engine/depths_core.py'")[0])
sub('src/ai/depths/port.py', [
('''    name = boat.card.name
    if sum(''','''    name = boat.card.name.removeprefix("The ")
    if sum('''),
])
