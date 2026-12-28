# Stands in for the Google script (sync/Code.gs) while testing: same questions, same answers, on this computer only.
#   powershell -ExecutionPolicy Bypass -File tests/sync-server.ps1 -Port 8150
# The link is http://localhost:8150/macros/s/test/exec. Like Google, it answers by sending the browser on to a one-time
# address, and does not answer the browser's permission check (OPTIONS). Each name after /s/ is a separate file.
# For tests: /test/get?s=NAME, /test/set?s=NAME (body: { rev, doc }), /test/log?s=NAME, /test/mode?s=NAME&fail=N&delay=MS&html=N&now=MS
param([int]$Port = 8150)
Add-Type -AssemblyName System.Web.Extensions
$json = New-Object Web.Script.Serialization.JavaScriptSerializer; $json.MaxJsonLength = 100000000; $json.RecursionLimit = 100
$files = @{}; $once = @{}
function Get-File($n) { if (-not $files[$n]) { $files[$n] = @{ rev = ''; doc = $null; copies = 0; gets = 0; posts = 0; same = 0; conflicts = 0; options = 0; fail = 0; html = 0; delay = 0; now = 0; types = @{} } }; $files[$n] }
function Test-Doc($d) { ($d -is [Collections.IDictionary]) -and $d['app'] -eq 'dinner-sorted' -and ($d['version'] -is [ValueType]) -and ($d['sync'] -is [ValueType]) -and ($d['cells'] -is [Collections.IDictionary]) }
function Send-Text($res, $text, $type, $cors) { $b = [Text.Encoding]::UTF8.GetBytes($text); $res.ContentType = $type; if ($cors) { $res.Headers['Access-Control-Allow-Origin'] = '*' }; $res.ContentLength64 = $b.Length; $res.OutputStream.Write($b, 0, $b.Length) }
function Read-Body($req) { (New-Object IO.StreamReader($req.InputStream, [Text.Encoding]::UTF8)).ReadToEnd() }
$listener = New-Object Net.HttpListener; $listener.Prefixes.Add("http://localhost:$Port/"); $listener.Start()
Write-Host "Test sync link: http://localhost:$Port/macros/s/test/exec"
try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext(); $req = $ctx.Request; $res = $ctx.Response; $path = $req.Url.AbsolutePath; $q = $req.QueryString
    try {
      if ($path -match '^/once/(.+)$') { $t = $once[$Matches[1]]; $once.Remove($Matches[1]); if ($t) { Send-Text $res $t 'application/json; charset=utf-8' $true } else { $res.StatusCode = 404 } }
      elseif ($path -match '^/test/(\w+)$') {
        $do = $Matches[1]; $f = Get-File $q['s']
        if ($do -eq 'set') { $n = $json.DeserializeObject((Read-Body $req)); $f.rev = [string]$n['rev']; $f.doc = $n['doc'] }
        if ($do -eq 'mode') { foreach ($k in 'fail', 'delay', 'html', 'now') { if ($null -ne $q[$k]) { $f[$k] = [double]$q[$k] } } }
        Send-Text $res $(if ($do -eq 'get') { $json.Serialize(@{ rev = $f.rev; doc = $f.doc }) } else { $json.Serialize(@{ gets = $f.gets; posts = $f.posts; same = $f.same; conflicts = $f.conflicts; options = $f.options; copies = $f.copies; types = $f.types }) }) 'application/json' $true
      }
      elseif ($path -match '^/macros/s/([\w-]+)/exec$') {
        $f = Get-File $Matches[1]; $out = $null
        if ($req.HttpMethod -eq 'OPTIONS') { $f.options++; $res.StatusCode = 405; continue }
        if ($req.HttpMethod -eq 'POST') { $f.posts++; $f.types[[string]$req.ContentType] = 1 } else { $f.gets++ }
        $body = if ($req.HttpMethod -eq 'POST') { Read-Body $req } else { '' }
        if ($f.delay) { Start-Sleep -Milliseconds $f.delay }
        if ($f.fail -gt 0) { $f.fail--; $res.StatusCode = 500; continue }                                  # no permission header, as when Google itself has trouble
        if ($f.html -gt 0) { $f.html--; Send-Text $res '<!DOCTYPE html><title>Sign in</title>' 'text/html' $true; continue }
        if ($req.HttpMethod -eq 'POST') {
          $sent = $null; if ($body.Length -le 5000000) { try { $sent = $json.DeserializeObject($body) } catch { } }
          if ($body.Length -gt 5000000) { $out = @{ ok = $false; error = 'big' } }
          elseif (-not ($sent -is [Collections.IDictionary]) -or -not ($sent['baseRev'] -is [string]) -or -not (Test-Doc $sent['doc'])) { $out = @{ ok = $false; error = 'badrequest' } }
          elseif ($f.doc -and ($f.doc['version'] -gt $sent['doc']['version'] -or $f.doc['sync'] -gt $sent['doc']['sync'])) { $out = @{ ok = $false; error = 'newer' } }
          elseif ($f.rev -cne $sent['baseRev']) { $f.conflicts++; $out = @{ ok = $false; conflict = $true; rev = $f.rev; doc = $f.doc } }
          else { if ($f.doc) { $f.copies = 1 }; $f.rev = [guid]::NewGuid().ToString(); $f.doc = $sent['doc']; $out = @{ ok = $true; rev = $f.rev } }
        }
        elseif ($q['rev'] -and $q['rev'] -ceq $f.rev) { $f.same++; $out = @{ ok = $true; rev = $f.rev; same = $true } }
        else { $out = @{ ok = $true; rev = $f.rev; doc = $f.doc } }
        $out['now'] = if ($f.now) { $f.now } else { [Math]::Floor(([DateTime]::UtcNow - [DateTime]'1970-01-01').TotalMilliseconds) }
        $id = [guid]::NewGuid().ToString('N'); $once[$id] = $json.Serialize($out)
        $res.StatusCode = 302; $res.Headers['Location'] = "http://localhost:$Port/once/$id"; $res.Headers['Access-Control-Allow-Origin'] = '*'
      }
      else { $res.StatusCode = 404 }
    } catch { try { $res.StatusCode = 500 } catch { } } finally { try { $res.Close() } catch { } }
  }
} finally { $listener.Stop() }
