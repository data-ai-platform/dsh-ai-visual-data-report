#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

node_major="$(node -p 'process.versions.node.split(".")[0]')"
if [ "$node_major" -lt 22 ]; then
  echo "dsh 插件需要 Node 22+，当前 $(node -v)" >&2
  exit 1
fi

# npm install 会清理宿主依赖链接，先撤掉上一次构建的符号链接。
if [ -L node_modules/@deepseek-ai ]; then
  rm node_modules/@deepseek-ai
fi
rm -f node_modules/.bin/dsh

npm install --legacy-peer-deps --no-audit --no-fund

if [ -n "${DSH_HOST_MODULES:-}" ]; then
  python3 scripts/link_deps.py --host "$DSH_HOST_MODULES"
else
  python3 scripts/link_deps.py
fi

rm -rf lib
mkdir -p lib
npx tsdown
python3 scripts/check_client.py
