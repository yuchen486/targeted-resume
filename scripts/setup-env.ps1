# 工作区虚拟环境与本机多 Agent 一键配置（优先 Conda）。只写工作区内 .conda/、.cache/ 及宿主技能轻链接，不改动系统全局包。
# 用法：powershell -ExecutionPolicy Bypass -File scripts/setup-env.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$env:CONDA_ENVS_PATH = Join-Path $root '.conda'
$env:CONDA_PKGS_DIRS = Join-Path $root '.cache/conda-pkgs'
$env:CONDA_REGISTER_ENVS = 'false'
$env:npm_config_cache = Join-Path $root '.cache/npm'

$conda = Get-Command conda -ErrorAction SilentlyContinue
if ($conda) {
  $envExists = Test-Path (Join-Path $env:CONDA_ENVS_PATH 'targeted-resume')
  if (-not $envExists) {
    Write-Host '创建 Conda 环境 targeted-resume（工作区内）…'
    conda env create --file environment.yml
  } else {
    Write-Host '复用已有工作区 Conda 环境。'
  }
  conda run --no-capture-output -n targeted-resume npm.cmd ci
  conda run --no-capture-output -n targeted-resume node scripts/ensure-fonts.mjs
  conda run --no-capture-output -n targeted-resume node scripts/link-agents.mjs
  conda run --no-capture-output -n targeted-resume node scripts/audit-copy.mjs
  conda run --no-capture-output -n targeted-resume node scripts/acceptance.mjs
  Write-Host '环境与本机多 Agent 互联已就绪。预览成品：conda run --no-capture-output -n targeted-resume npm.cmd run serve'
} else {
  $node = Get-Command node -ErrorAction SilentlyContinue
  if (-not $node) { throw '未找到 Conda 或 Node.js。请安装 Miniconda（推荐）或 Node.js 22.13+，然后重跑本脚本。' }
  $version = [version](node --version).TrimStart('v')
  if ($version -lt [version]'22.13.0') { throw "Node.js $version 低于 22.13。推荐安装 Miniconda 后重跑本脚本。" }
  Write-Host "无 Conda，使用已有 Node.js $version（npm 缓存指向工作区）。"
  npm ci
  node scripts/ensure-fonts.mjs
  node scripts/link-agents.mjs
  node scripts/audit-copy.mjs
  node scripts/acceptance.mjs
  Write-Host '环境与本机多 Agent 互联已就绪。预览成品：npm run serve'
}
