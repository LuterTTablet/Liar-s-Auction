# Serves online.html at http://localhost:8137 on this computer only
$file = Join-Path $PSScriptRoot 'online.html'
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add('http://localhost:8137/')
$l.Start()
Write-Host 'ready: http://localhost:8137'
while ($l.IsListening) {
  $c = $l.GetContext()
  if ($c.Request.Url.AbsolutePath -eq '/') {
    $b = [IO.File]::ReadAllBytes($file)
    $c.Response.ContentType = 'text/html; charset=utf-8'
    $c.Response.Headers.Add('Cache-Control', 'no-store')
    $c.Response.OutputStream.Write($b, 0, $b.Length)
  } else { $c.Response.StatusCode = 404 }
  $c.Response.Close()
}
