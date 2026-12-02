#!/usr/bin/env bash
# 工作区虚拟环境一键配置（优先 Conda）。只写工作区内 .conda/ 与 .cache/，不碰系统环境。
# 用法：bash scripts/setup-env.sh
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"

export CONDA_ENVS_PATH="$root/.conda"
export CONDA_PKGS_DIRS="$root/.cache/conda-pkgs"
export CONDA_REGISTER_ENVS=false
export npm_config_cache="$root/.cache/npm"

if command -v conda >/dev/null 2>&1; then
  if [ ! -d "$CONDA_ENVS_PATH/targeted-resume" ]; then
    echo '创建 Conda 环境 targeted-resume（工作区内）…'
    conda env create --file environment.yml
  else
    echo '复用已有工作区 Conda 环境。'
  fi
  conda run --no-capture-output -n targeted-resume npm ci
  conda run --no-capture-output -n targeted-resume npm run audit:copy
  conda run --no-capture-output -n targeted-resume npm run acceptance
  echo '环境就绪。预览成品：conda run --no-capture-output -n targeted-resume npm run serve'
else
  if ! command -v node >/dev/null 2>&1; then
    echo '未找到 Conda 或 Node.js。请安装 Miniconda（推荐）或 Node.js 22.13+，然后重跑本脚本。' >&2
    exit 1
  fi
  version="$(node --version | sed 's/^v//')"
  major="${version%%.*}"
  rest="${version#*.}"; minor="${rest%%.*}"
  if [ "$major" -lt 22 ] || { [ "$major" -eq 22 ] && [ "$minor" -lt 13 ]; }; then
    echo "Node.js $version 低于 22.13。推荐安装 Miniconda 后重跑本脚本。" >&2
    exit 1
  fi
  echo "无 Conda，使用已有 Node.js $version（npm 缓存仍指向工作区）。"
  npm ci
  npm run audit:copy
  npm run acceptance
  echo '环境就绪。预览成品：npm run serve'
fi