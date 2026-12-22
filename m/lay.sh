#!/bin/bash
# lay.sh '<json>' -> match id
curl -s -X POST -H 'content-type: application/json' -d "$1" http://127.0.0.1:8261/api/lay | tr -d '"'
