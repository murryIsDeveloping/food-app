# Drives the app in its own headless Chrome through a script of plain commands (see tests/*.txt).
#   powershell -ExecutionPolicy Bypass -File tests/drive.ps1 -Script tests/flow.txt -Out <folder> [-Url http://localhost:8080/food-app/]
param([string]$Script, [string]$Out, [string]$Url = 'http://localhost:8080/food-app/', [string]$ChromeProfile = '')
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
$keep = [bool]$ChromeProfile
if (-not $keep) { $ChromeProfile = Join-Path $env:TEMP ('dinner-chrome-' + [guid]::NewGuid().ToString('N')) }
New-Item -ItemType Directory -Force $Out, $ChromeProfile | Out-Null
$portFile = Join-Path $ChromeProfile 'DevToolsActivePort'; if (Test-Path $portFile) { Remove-Item $portFile }
$proc = Start-Process $chrome -PassThru -ArgumentList '--headless=new', '--remote-debugging-port=0', "--user-data-dir=`"$ChromeProfile`"", '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', 'about:blank'
$script:n = 0; $script:fails = 0; $script:dateId = $null
try {
  for ($i = 0; $i -lt 100 -and -not (Test-Path $portFile); $i++) { Start-Sleep -Milliseconds 100 }
  Start-Sleep -Milliseconds 200
  $port = (Get-Content $portFile)[0]
  $page = (Invoke-RestMethod "http://127.0.0.1:$port/json") | Where-Object { $_.type -eq 'page' } | Select-Object -First 1
  $ws = New-Object Net.WebSockets.ClientWebSocket; $none = [Threading.CancellationToken]::None
  $ws.ConnectAsync($page.webSocketDebuggerUrl, $none).Wait()
  $buf = New-Object byte[] 1048576
  function Send-Cdp($method, $params = @{}) {
    $script:n++; $id = $script:n
    $bytes = [Text.Encoding]::UTF8.GetBytes((@{ id = $id; method = $method; params = $params } | ConvertTo-Json -Depth 12 -Compress))
    $ws.SendAsync([ArraySegment[byte]]$bytes, 'Text', $true, $none).Wait()
    while ($true) {
      $ms = New-Object IO.MemoryStream
      do { $r = $ws.ReceiveAsync([ArraySegment[byte]]$buf, $none).Result; $ms.Write($buf, 0, $r.Count) } until ($r.EndOfMessage)
      $text = [Text.Encoding]::UTF8.GetString($ms.ToArray())
      if ($text -match '"method":"Runtime.exceptionThrown"') { $script:fails++; Write-Output ('PAGE ERROR ' + $text.Substring(0, [Math]::Min(1500, $text.Length))) | Out-Host }
      if ($text -match ('^\{"id":' + $id + '[,}]')) { if ($text -match '^\{"id":\d+,"error"') { Write-Host "CDP $method $text" }; if ($method -eq 'Page.captureScreenshot') { return $text }; return ($text | ConvertFrom-Json).result }
    }
  }
  function Eval-Js($js) {
    $r = Send-Cdp 'Runtime.evaluate' @{ expression = $js; awaitPromise = $true; returnByValue = $true; userGesture = $true }
    if ($r.exceptionDetails) { $script:fails++; return 'JS ERROR ' + $r.exceptionDetails.text + ' ' + $r.exceptionDetails.exception.description }
    return $r.result.value
  }
  function Save-Shot($name, $full) {
    $p = @{ format = 'png' }; if ($full) { $p.captureBeyondViewport = $true; $m = (Send-Cdp 'Page.getLayoutMetrics').cssContentSize; $p.clip = @{ x = 0; y = 0; width = $m.width; height = [Math]::Min($m.height, 4000); scale = 1 } }
    $t = Send-Cdp 'Page.captureScreenshot' $p
    if ($t -match '"data":"([^"]+)"') { [IO.File]::WriteAllBytes((Join-Path $Out "$name.png"), [Convert]::FromBase64String($Matches[1])) }
  }
  # a busy computer can take longer to start the app
  function Wait-App { for ($i = 0; $i -lt 40; $i++) { if ((Eval-Js "document.readyState === 'complete' && (!document.querySelector('main') || !!document.querySelector('main').innerHTML)") -eq $true) { return }; Start-Sleep -Milliseconds 200 } }
  $finder = @'
(q => { const vis = e => { const r = e.getBoundingClientRect(); return r.width && r.height && getComputedStyle(e).visibility !== 'hidden'; };
  const root = document.querySelector('dialog[open]') || document; let e;
  if (q.startsWith('css:')) e = [...document.querySelectorAll(q.slice(4))].find(vis);
  else { const c = [...root.querySelectorAll('button,a,label,summary,[role=button]')].filter(vis); const t = x => (x.getAttribute('aria-label') || x.innerText || '').replace(/\s+/g, ' ').trim(); e = c.find(x => t(x) === q) || c.find(x => x.innerText.replace(/\s+/g, ' ').trim() === q) || c.find(x => t(x).startsWith(q)) || c.find(x => t(x).includes(q)); }
  if (!e) return 'missing'; const b0 = e.getBoundingClientRect(); if (b0.top < 70 || b0.bottom > innerHeight - 150 || b0.left < 0 || b0.right > innerWidth) e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y);
  return (hit && (e.contains(hit) || hit.contains(e)) ? 'ok' : 'covered') + '|' + x + '|' + y; })
'@
  Send-Cdp 'Page.enable' | Out-Null; Send-Cdp 'Runtime.enable' | Out-Null; Send-Cdp 'Network.enable' | Out-Null
  foreach ($line in Get-Content $Script -Encoding UTF8) {
    $line = $line.Trim(); if (-not $line -or $line[0] -eq '#') { continue }
    $cmd, $arg = $line -split '\s+', 2
    switch ($cmd) {
      'size' { $w, $h = $arg -split '\s+'; $m = [int]$w -lt 700; Send-Cdp 'Emulation.setDeviceMetricsOverride' @{ width = [int]$w; height = [int]$h; deviceScaleFactor = $(if ($m) { 2 } else { 1 }); mobile = $m } | Out-Null; Send-Cdp 'Emulation.setTouchEmulationEnabled' @{ enabled = $m } | Out-Null }
      'dark' { Send-Cdp 'Emulation.setEmulatedMedia' @{ features = @(@{ name = 'prefers-color-scheme'; value = $(if ($arg -eq 'on') { 'dark' } else { 'light' }) }) } | Out-Null }
      'date' { if ($script:dateId) { Send-Cdp 'Page.removeScriptToEvaluateOnNewDocument' @{ identifier = $script:dateId } | Out-Null }
        $src = "(()=>{const R=Date,off=new R('$arg').getTime()-R.now();class M extends R{constructor(...a){if(a.length)super(...a);else super(R.now()+off)}static now(){return R.now()+off}}window.Date=M})()"
        $script:dateId = (Send-Cdp 'Page.addScriptToEvaluateOnNewDocument' @{ source = $src }).identifier }
      'cpu' { Send-Cdp 'Emulation.setCPUThrottlingRate' @{ rate = [int]$arg } | Out-Null }
      'offline' { $off = $arg -eq 'on'; Send-Cdp 'Network.emulateNetworkConditions' @{ offline = $off; latency = 0; downloadThroughput = -1; uploadThroughput = -1 } | Out-Null }
      'goto' { Send-Cdp 'Page.navigate' @{ url = $(if ($arg -match '^http|^about') { $arg } else { $Url + $arg }) } | Out-Null; Start-Sleep -Milliseconds 900; Wait-App }
      'reload' { Send-Cdp 'Page.reload' | Out-Null; Start-Sleep -Milliseconds 900; Wait-App }
      'wait' { Start-Sleep -Milliseconds ([int]$arg) }
      'type' { Send-Cdp 'Input.insertText' @{ text = $arg } | Out-Null; Start-Sleep -Milliseconds 150 }
      'key' { foreach ($k in 'keyDown', 'keyUp') { Send-Cdp 'Input.dispatchKeyEvent' @{ type = $k; text = $(if ($arg -eq 'Enter' -and $k -eq 'keyDown') { "`r" } else { '' }); key = $arg; code = $arg; windowsVirtualKeyCode = $(if ($arg -eq 'Tab') { 9 } elseif ($arg -eq 'Escape') { 27 } else { 13 }) } | Out-Null }; Start-Sleep -Milliseconds 100 }
      'click' { $r = Eval-Js ($finder + '(' + (ConvertTo-Json $arg) + ')'); $s, $x, $y = $r -split '\|'
        if ($s -ne 'ok') { $script:fails++; Write-Host "FAIL click '$arg': $s"; Save-Shot ('fail-' + $script:fails) $false }
        if ($x) { foreach ($k in 'mousePressed', 'mouseReleased') { Send-Cdp 'Input.dispatchMouseEvent' @{ type = $k; x = [double]$x; y = [double]$y; button = 'left'; clickCount = 1 } | Out-Null } }
        Start-Sleep -Milliseconds 330 }
      'js' { Write-Host ('  ' + (Eval-Js $arg)) }
      'expect' { $v = Eval-Js $arg; if ($v -ne $true) { $script:fails++; Write-Host "FAIL expect $arg -> $v" } else { Write-Host "ok   $arg" } }
      'cdp' { $m, $j = $arg -split '\s+', 2; Write-Host (Send-Cdp $m $(if ($j) { ($j | ConvertFrom-Json) } else { @{} }) | ConvertTo-Json -Depth 8 -Compress) }
      'shot' { Save-Shot $arg $false }
      'full' { Save-Shot $arg $true }
      'say' { Write-Host "-- $arg" }
      default { Write-Host "unknown command $cmd" }
    }
  }
  try { Send-Cdp 'Browser.close' | Out-Null } catch { }
} finally {
  Start-Sleep -Milliseconds 400
  if (-not $proc.HasExited) { Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue }
  if (-not $keep) { Start-Sleep -Milliseconds 500; Remove-Item -Recurse -Force $ChromeProfile -ErrorAction SilentlyContinue }
}
Write-Host $(if ($script:fails) { "$($script:fails) problem(s)" } else { 'All steps passed' })
exit $(if ($script:fails) { 1 } else { 0 })
