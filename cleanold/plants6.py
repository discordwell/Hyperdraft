import sys; sys.path.insert(0,'/tmp/cleanold'); from plant import plant
P=['src/pages/oldAddresses.test.tsx']; F='frontend/src/App.tsx'
plant('none',F,"path=","path=",P,True)
plant('star',F,'<Route path="*" element={<Navigate to={DOOR} replace />} />','',P,True)
plant('gatherer',F,'<Route path="/pokemon-gatherer" element={<PokemonGatherer />} />','',P,True)
plant('mc',F,'<Route path="/game/:matchId/mc" element={<MCGameView />} />','',P,True)
plant('admin second wall','src/server/routes/admin.py','''    if not provided or not hmac.compare_digest(provided, expected):
        raise HTTPException(status_code=404, detail="Not found")''','',['tests/test_old_addresses.py'])
