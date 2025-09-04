#!/bin/bash
export DATADIR="$HOME/mysql-data"
export SOCK="$HOME/mysql.sock"
rm -f "$SOCK"
[ -d "$DATADIR/mysql" ] || mysqld --initialize-insecure --datadir="$DATADIR"
nohup mysqld --datadir="$DATADIR" --socket="$SOCK" --port=3306 \
  --bind-address=0.0.0.0 --skip-networking=0 --skip-name-resolve --mysqlx=0 \
  >/tmp/mysqld.log 2>&1 &
for i in {1..40}; do
  mysqladmin --socket="$SOCK" ping >/dev/null 2>&1 && break
  sleep 0.5
done