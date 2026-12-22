. ~/venv/bin/activate; cd ~/wt/scp
timeout 280 python -m pytest -q -x tests/table -k scp 2>&1 | tail -30
timeout 200 python -m pytest -q -x tests/ai/core/test_bench.py tests/ai/core/test_renumber_cache.py 2>&1 | tail -30
