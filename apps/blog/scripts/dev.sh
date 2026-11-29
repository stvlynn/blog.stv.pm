#!/bin/sh
# Start the blog's dev server. Install workspace dependencies when they are
# absent, and stop a server already running for this app so the port is free.
set -eu

cd "$(dirname "$0")/.."
ROOT=$(pwd)
PORT=4321

if [ ! -x node_modules/.bin/astro ]; then
  echo "Dependencies are not installed. Running pnpm install in the workspace."
  pnpm --dir ../.. install
fi

port_pids() {
  lsof -nP -iTCP:"$PORT" -sTCP:LISTEN -t 2>/dev/null || true
}

# astro dev for this app, plus the pnpm process that launched a listener.
dev_pids() {
  port_pids | while IFS= read -r pid; do
    [ -n "$pid" ] || continue
    echo "$pid"
    parent=$(ps -o ppid= -p "$pid" 2>/dev/null | tr -d ' ')
    command=$(ps -o command= -p "$parent" 2>/dev/null || true)
    case $command in
      *pnpm*|*astro*) echo "$parent" ;;
    esac
  done
  ps -axww -o pid=,command= | awk -v root="$ROOT" '
    index($0, root) && /astro/ && /(^|[[:space:]])dev([[:space:]]|$)/ { print $1 }
  '
}

pids=$(dev_pids | awk 'NF && !seen[$1]++')
if [ -n "$pids" ]; then
  echo "Stopping the dev server already running: $(echo "$pids" | tr '\n' ' ')"
  # shellcheck disable=SC2086
  kill $pids 2>/dev/null || true
  i=0
  while [ "$i" -lt 25 ]; do
    [ -z "$(port_pids)" ] && break
    i=$((i + 1))
    sleep 0.2
  done
  left=$(port_pids)
  if [ -n "$left" ]; then
    echo "Port $PORT is still in use. Sending SIGKILL to: $(echo "$left" | tr '\n' ' ')"
    # shellcheck disable=SC2086
    kill -9 $left 2>/dev/null || true
  fi
fi

exec pnpm dev
