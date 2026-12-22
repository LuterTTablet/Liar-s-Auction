# Joins the parts in src into one file: online.html
$ErrorActionPreference = 'Stop'
$u = New-Object Text.UTF8Encoding $false
$parts = 'page.html', 'game.js', 'i18n.js', 'i18n-more.js', 'i18n-chaos.js', 'sound.js', 'drawings.js', 'rules.js', 'quick.js', 'screens.js'
$text = -join ($parts | ForEach-Object { [IO.File]::ReadAllText((Join-Path $PSScriptRoot "src\$_"), $u) })
# The invite key lives only in key.txt (not in the repository); the page gets just its SHA-256 fingerprint.
# To lock out everyone with the old link, delete key.txt, build again, commit and push.
$keyFile = Join-Path $PSScriptRoot 'key.txt'
if (-not (Test-Path -LiteralPath $keyFile)) {
  $abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  $rng = [Security.Cryptography.RandomNumberGenerator]::Create(); $one = New-Object byte[] 1; $key = ''
  while ($key.Length -lt 16) { $rng.GetBytes($one); if ($one[0] -lt 248) { $key += $abc[$one[0] % 31] } }
  [IO.File]::WriteAllText($keyFile, $key, $u)
}
$key = [IO.File]::ReadAllText($keyFile, $u).Trim().ToUpperInvariant()
if ($key.Length -lt 12) { throw 'key.txt: the key must have at least 12 characters' }
$hash = [Security.Cryptography.SHA256]::Create().ComputeHash($u.GetBytes("lock:$key"))
$text = $text.Replace('@@LOCK@@', (-join ($hash | ForEach-Object { $_.ToString('x2') })))
[IO.File]::WriteAllText((Join-Path $PSScriptRoot 'online.html'), $text, $u)
# The same page under the name GitHub Pages opens by default
[IO.File]::WriteAllText((Join-Path $PSScriptRoot 'index.html'), $text, $u)
"online.html, index.html: $($text.Length) characters"
