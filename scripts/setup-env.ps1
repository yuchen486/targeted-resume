# 工作区虚拟环境、验收与部署挂载（优先 Conda）。检测到 .targeted-resume-development 或传入 -SkipLink 时跳过全局技能挂载。
# 用法：powershell -ExecutionPolicy Bypass -File scripts/setup-env.ps1 [-SkipLink]
param(
  [switch]$SkipLink
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$env:CONDA_ENVS_PATH = Join-Path $root '.conda'
$env:CONDA_PKGS_DIRS = Join-Path $root '.cache/conda-pkgs'
$env:CONDA_REGISTER_ENVS = 'false'
$env:npm_config_cache = Join-Path $root '.cache/npm'
$isDevWorkspace = Test-Path (Join-Path $root '.targeted-resume-development')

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
  conda run --no-capture-output -n targeted-resume node scripts/audit-copy.mjs
  conda run --no-capture-output -n targeted-resume node scripts/acceptance.mjs
  if ($SkipLink -or $isDevWorkspace) {
    Write-Host '检测到开发标记（.targeted-resume-development）或 -SkipLink，已跳过全局技能挂载与工作区指针注册。'
  } else {
    conda run --no-capture-output -n targeted-resume node scripts/link-agents.mjs
  }
  Write-Host '工作区环境与验收已就绪。预览成品：conda run --no-capture-output -n targeted-resume npm.cmd run serve'
} else {
  $node = Get-Command node -ErrorAction SilentlyContinue
  if (-not $node) { throw '未找到 Conda 或 Node.js。请安装 Miniconda（推荐）或 Node.js 22.13+，然后重跑本脚本。' }
  $version = [version](node --version).TrimStart('v')
  if ($version -lt [version]'22.13.0') { throw "Node.js $version 低于 22.13。推荐安装 Miniconda 后重跑本脚本。" }
  Write-Host "无 Conda，使用已有 Node.js $version（npm 缓存指向工作区）。"
  npm ci
  node scripts/ensure-fonts.mjs
  node scripts/audit-copy.mjs
  node scripts/acceptance.mjs
  if ($SkipLink -or $isDevWorkspace) {
    Write-Host '检测到开发标记（.targeted-resume-development）或 -SkipLink，已跳过全局技能挂载与工作区指针注册。'
  } else {
    node scripts/link-agents.mjs
  }
  Write-Host '工作区环境与验收已就绪。预览成品：npm run serve'
}
