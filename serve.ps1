# Serves the app on this computer only, under a subpath like GitHub Pages does.
#   powershell -ExecutionPolicy Bypass -File serve.ps1 [-Port 8080]
param([int]$Port = 8080, [string]$Base = 'food-app')
$root = $PSScriptRoot
$types = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.webmanifest' = 'application/manifest+json'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.svg' = 'image/svg+xml'; '.woff2' = 'font/woff2'; '.txt' = 'text/plain; charset=utf-8' }
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Dinner Sorted: http://localhost:$Port/$Base/   (Ctrl+C to stop)"
try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext(); $res = $ctx.Response
    try {
      $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath)
      if ($path -eq '/' -or $path -eq "/$Base") { $res.StatusCode = 302; $res.Headers['Location'] = "/$Base/" }
      else {
        $file = $null
        if ($path.StartsWith("/$Base/", [StringComparison]::Ordinal)) {
          $rel = $path.Substring($Base.Length + 2); if ($rel -eq '' -or $rel.EndsWith('/')) { $rel += 'index.html' }
          $full = [IO.Path]::GetFullPath((Join-Path $root $rel))
          if ($full.StartsWith($root + '\') -and $rel -notmatch '(^|/)\.' -and [IO.File]::Exists($full)) { $file = $full }
        }
        if ($file) {
          $bytes = [IO.File]::ReadAllBytes($file); $type = $types[[IO.Path]::GetExtension($file).ToLower()]
          $res.ContentType = $(if ($type) { $type } else { 'application/octet-stream' })
          $res.Headers['Cache-Control'] = 'max-age=600'   # what GitHub Pages sends
          $res.ContentLength64 = $bytes.Length; $res.OutputStream.Write($bytes, 0, $bytes.Length)
        } else { $res.StatusCode = 404 }
      }
    } catch { } finally { try { $res.Close() } catch { } }
  }
} finally { $listener.Stop() }
