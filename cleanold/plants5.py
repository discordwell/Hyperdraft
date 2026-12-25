import sys; sys.path.insert(0,'/tmp/cleanold'); from plant import plant
A=['tests/test_old_addresses.py']; G=['tests/test_old_games.py']; P=['src/pages/oldAddresses.test.tsx']
plant('hearthstone turn trips','src/engine/hearthstone_play.py','def play_card(','def play_card_gone(',G)
plant('admin open','src/server/routes/admin.py','raise HTTPException(status_code=404, detail="Not found")','pass',A)
plant('replay gone','src/server/routes/match.py','@router.get("/{match_id}/replay','@router.get("/{match_id}/replayz',A)
