#!/bin/bash

set -eo pipefail

build_script=${3:-build}
case "$build_script" in
  build|build:fast) ;;
  *) echo "Unknown build script: $build_script" >&2; exit 2 ;;
esac

echo "--- ulearning-docs server starting ---"

export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if [ -s "$NVM_DIR/nvm.sh" ]; then
  . "$NVM_DIR/nvm.sh"
  nvm install
  nvm use
fi

NODE_MAJOR="$(node -p "process.versions.node.split('.')[0]")"
if [ "$NODE_MAJOR" -lt 16 ]; then
  echo "Node.js 16 or newer is required. Current version: $(node --version)"
  exit 1
fi

echo "--- install dependencies ---"
npm install
npm install pm2@5.4.3 -g

echo "--- start build ---"
# Respect explicit heap settings; otherwise leave headroom within host/cgroup limits.
if [[ "${NODE_OPTIONS:-}" =~ --max[-_]old[-_]space[-_]size(=|[[:space:]]) ]]; then
  node scripts/build-memory.cjs --report
  echo "Using the explicitly configured Node heap limit."
else
  BUILD_HEAP_MB="$(node scripts/build-memory.cjs)"
  export NODE_OPTIONS="${NODE_OPTIONS:+$NODE_OPTIONS }--max-old-space-size=$BUILD_HEAP_MB"
fi

if npm run "$build_script"; then
  echo "--- build completed ---"
else
  BUILD_EXIT_CODE=$?
  echo "--- build failed (exit $BUILD_EXIT_CODE) ---"
  node scripts/build-memory.cjs --report || true
  if [ "$BUILD_EXIT_CODE" -eq 137 ]; then
    echo "SIGKILL received. Check the remote host's kernel OOM log and cgroup memory.events; increase available memory if OOM is confirmed."
  fi
  exit "$BUILD_EXIT_CODE"
fi

if [[ ${1:-} == deploy ]]; then
  build_dir=$PWD
  deploy_dir=${2:?Missing deployment directory}
  [[ $deploy_dir == /* && $deploy_dir != */ && $build_dir == "$deploy_dir"-build.*/ulearning-docs ]]
  sudo rm -rf -- "$deploy_dir"
  mv -T -- "$build_dir" "$deploy_dir"
  cd "$deploy_dir"
fi

echo "--- running ---"
pm2 delete ulearning-docs || true
pm2 start -n ulearning-docs npm -- run start
pm2 save
