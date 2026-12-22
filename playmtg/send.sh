#!/bin/bash
curl -s -m 100 --data-binary "@$2" "http://127.0.0.1:8412/$1"
