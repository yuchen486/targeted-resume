#!/usr/bin/env bash
# 工作区虚拟环境、验收与部署挂载（优先 Conda）。检测到 .targeted-resume-development 或传入 --skip-link 时跳过全局技能挂载。
# 用法：bash scripts/setup-env.sh [--skip-link]
set -euo pipefail
skip_link=0
for arg in "$@"; do
  if [ "$arg" = "--skip-link" ]; then
    skip_link=1
  fi
done

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"

export CONDA_ENVS_PATH="$root/.conda"
export CONDA_PKGS_DIRS="$root/.cache/conda-pkgs"
export CONDA_REGISTER_ENVS=false
export npm_config_cache="$root/.cache/npm"

is_dev_workspace=0
if [ -e "$root/.targeted-resume-development" ]; then
  is_dev_workspace=1
fi

if command -v conda >/dev/null 2>&1; then
  if [ ! -d "$CONDA_ENVS_PATH/targeted-resume" ]; then
    echo '创建 Conda 环境 targeted-resume（工作区内）…'
    conda env create --file environment.yml
  else
    echo '复用已有工作区 Conda 环境。'
  fi
  conda run --no-capture-output -n targeted-resume npm ci
  conda run --no-capture-output -n targeted-resume node scripts/ensure-fonts.mjs
  conda run --no-capture-output -n targeted-resume node scripts/audit-copy.mjs
  conda run --no-capture-output -n targeted-resume node scripts/acceptance.mjs
  if [ "$skip_link" -eq 1 ] || [ "$is_dev_workspace" -eq 1 ]; then
    echo '检测到开发标记（.targeted-resume-development）或 --skip-link，已跳过全局技能挂载与工作区指针注册。'
  else
    conda run --no-capture-output -n targeted-resume node scripts/link-agents.mjs
  fi
  echo '工作区环境与验收已就绪。预览成品：conda run --no-capture-output -n targeted-resume npm run serve'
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
  echo "无 Conda，使用已有 Node.js $version（npm 缓存指向工作区）。"
  npm ci
  node scripts/ensure-fonts.mjs
  node scripts/audit-copy.mjs
  node scripts/acceptance.mjs
  if [ "$skip_link" -eq 1 ] || [ "$is_dev_workspace" -eq 1 ]; then
    echo '检测到开发标记（.targeted-resume-development）或 --skip-link，已跳过全局技能挂载与工作区指针注册。'
  else
    node scripts/link-agents.mjs
  fi
  echo '工作区环境与验收已就绪。预览成品：npm run serve'
fi
