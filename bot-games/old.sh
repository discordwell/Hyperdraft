cd /tmp/bot-games/before
for k in "answered and bot-game" "answered and match" "opening_hand" "visitor"; do
  timeout 60 python -m pytest -q tests/server/test_bot_games_apart.py tests/server/test_no_agents_for_visitors.py -k "$k" 2>&1 | grep -E "^(FAILED|ERROR|E  )|passed|failed" | cut -c1-200; echo "-- $k: ${PIPESTATUS[0]}"
done
