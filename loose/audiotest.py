p='~/wt/chair/frontend/src/table/Sounds.test.tsx'; s=open(p).read()
s=s.replace('''  own.voices = { play: {}, down: {} };
  lands();
  expect(said).toEqual(['down', 'down']);
});''','''  own.voices = { play: {}, down: {} };
  lands();
  expect(said).toEqual(['down', 'down']);
  own.touches = () => [{ voice: 'splash' }];
  lands();
  own.touches = () => null;
  lands();
  own.touches = undefined;
  expect(said).toEqual(['down', 'down', 'splash']);
});''')
open(p,'w').write(s)
