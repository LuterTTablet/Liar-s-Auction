# Joins the parts in src into one file: online.html
$ErrorActionPreference = 'Stop'
$u = New-Object Text.UTF8Encoding $false
$parts = 'page.html', 'game.js', 'i18n.js', 'drawings.js', 'screens.js'
$text = -join ($parts | ForEach-Object { [IO.File]::ReadAllText((Join-Path $PSScriptRoot "src\$_"), $u) })
[IO.File]::WriteAllText((Join-Path $PSScriptRoot 'online.html'), $text, $u)
# The same page under the name GitHub Pages opens by default
[IO.File]::WriteAllText((Join-Path $PSScriptRoot 'index.html'), $text, $u)
"online.html, index.html: $($text.Length) characters"
