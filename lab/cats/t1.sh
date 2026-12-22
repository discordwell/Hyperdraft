cd ~/wt/cats; . ~/venv/bin/activate
timeout 900 python -m pytest -q -x tests/cards/cats/test_cat_house.py tests/ai/cat_house tests/table -k "cat" > ~/lab/cats/t1.txt 2>&1
echo done >> ~/lab/cats/t1.txt
