$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (Get-Command py -ErrorAction SilentlyContinue) {
  py -m http.server 4173 --directory dist
  exit
}
if (Get-Command python -ErrorAction SilentlyContinue) {
  python -m http.server 4173 --directory dist
  exit
}
if (Get-Command node -ErrorAction SilentlyContinue) {
  node preview.mjs
  exit
}
Write-Error 'Please install Python 3 or Node.js, then run this file again.'
