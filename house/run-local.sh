cd ~/wt/clean-house && ~/venv/bin/python -m pytest -q -p no:xdist --durations=15 --tb=short "$@" 2>&1 | tail -80
