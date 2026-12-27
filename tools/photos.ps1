# Usage (run from the project folder; prefix each with: powershell -NoProfile -ExecutionPolicy Bypass -File tools/photos.ps1)
#   Make one photo:     -In <file> -Out images/<recipe-slug>.jpg [-X 0.5] [-Y 0.5] [-Zoom 1] [-Light 0]
#   Make many at once:  -List <text file>     one per line:  input file | images/<slug>.jpg | X | Y | Zoom | Light   (last four optional; # starts a comment)
#   Contact sheet:      -Sheet <folder> -Out <sheet.jpg> [-Columns 5]     every picture shown whole, labelled with its file name and size;
#                       more than 40 pictures become sheet.jpg, sheet-2.jpg ...
# Photos become 600x450 JPEGs under 60 KB (aiming for about 40), upright, with all metadata removed.
#   -X, -Y   where the crop sits: 0 = left/top, 0.5 = middle, 1 = right/bottom.   -Zoom 1.3 crops in closer.   -Light -0.3 to 0.3 is a light exposure fix.
# Reads JPG, PNG, GIF, BMP and TIFF, not WebP or SVG: from Wikimedia ask for a JPG thumbnail, about 1200 px wide.
param([string]$In, [string]$Out, [double]$X = 0.5, [double]$Y = 0.5, [double]$Zoom = 1, [double]$Light = 0, [string]$List, [string]$Sheet, [int]$Columns = 5)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$jpeg = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
function Get-FullPath($p) { $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($p) }
function Open-Picture($path) {
  $ms = New-Object IO.MemoryStream (, [IO.File]::ReadAllBytes((Get-FullPath $path)))
  try { $img = [Drawing.Image]::FromStream($ms) } catch { throw "cannot read this as a picture: $path" }
  if ($img.PropertyIdList -contains 274) {
    $turn = @{ 2 = 'RotateNoneFlipX'; 3 = 'Rotate180FlipNone'; 4 = 'RotateNoneFlipY'; 5 = 'Rotate90FlipX'; 6 = 'Rotate90FlipNone'; 7 = 'Rotate270FlipX'; 8 = 'Rotate270FlipNone' }[[int]$img.GetPropertyItem(274).Value[0]]
    if ($turn) { $img.RotateFlip($turn) }
  }
  return $img
}
function New-Canvas($w, $h, $colour) {
  $bmp = New-Object Drawing.Bitmap $w, $h, ([Drawing.Imaging.PixelFormat]::Format24bppRgb); $bmp.SetResolution(72, 72)
  $g = [Drawing.Graphics]::FromImage($bmp); $g.Clear($colour)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; $g.SmoothingMode = 'HighQuality'; $g.CompositingQuality = 'HighQuality'
  return $bmp, $g
}
function Get-Jpeg($bmp, [long]$quality) {
  $ps = New-Object Drawing.Imaging.EncoderParameters 1; $ps.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), $quality
  $ms = New-Object IO.MemoryStream; $bmp.Save($ms, $jpeg, $ps); return , $ms.ToArray()
}
function Save-Photo($src, $dst, $fx, $fy, $zoom, $light) {
  $dst = Get-FullPath $dst; $img = Open-Picture $src
  try {
    $zoom = [Math]::Max([double]1, [double]$zoom); $fx = [Math]::Min([double]1, [Math]::Max([double]0, [double]$fx)); $fy = [Math]::Min([double]1, [Math]::Max([double]0, [double]$fy))
    $w = [Math]::Min($img.Width, $img.Height * 4 / 3) / $zoom; $h = $w * 3 / 4
    $small = $w -lt 600
    $bmp, $g = New-Canvas 600 450 ([Drawing.Color]::White)
    $attr = New-Object Drawing.Imaging.ImageAttributes; $attr.SetWrapMode('TileFlipXY')
    if ($light) { $m = New-Object Drawing.Imaging.ColorMatrix; $k = [float](1 + [Math]::Max([double]-0.3, [Math]::Min([double]0.3, [double]$light))); $m.Matrix00 = $k; $m.Matrix11 = $k; $m.Matrix22 = $k; $attr.SetColorMatrix($m) }
    $g.DrawImage($img, (New-Object Drawing.Rectangle 0, 0, 600, 450), [float](($img.Width - $w) * $fx), [float](($img.Height - $h) * $fy), [float]$w, [float]$h, [Drawing.GraphicsUnit]::Pixel, $attr)
    $g.Dispose()
    foreach ($q in 82, 78, 74, 70, 66, 62, 58, 54, 50, 45, 40, 35, 30) { $bytes = Get-Jpeg $bmp $q; if ($bytes.Length -le 45000 -or ($q -le 62 -and $bytes.Length -le 59000)) { break } }
    $bmp.Dispose()
    [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($dst)) | Out-Null
    [IO.File]::WriteAllBytes($dst, $bytes)
    Write-Host ("OK    {0}  {1} KB, quality {2}{3}" -f [IO.Path]::GetFileName($dst), [Math]::Round($bytes.Length / 1000), $q, $(if ($small) { '  WARN crop is only ' + [int]$w + ' px wide, so it may look soft' } else { '' }))
    if ($bytes.Length -gt 60000) { throw "still over 60 KB: $dst" }
  } finally { $img.Dispose() }
}
function Save-Sheet($folder, $dst, $cols) {
  $files = @(Get-ChildItem (Get-FullPath $folder) -File | Where-Object { $_.Extension -match '^\.(jpe?g|png|gif|bmp|tiff?)$' } | Sort-Object Name)
  if (-not $files) { throw "no pictures in $folder" }
  $dst = Get-FullPath $dst; $cw = 260; $ch = 236
  for ($p = 0; $p * 40 -lt $files.Count; $p++) {
    $set = @($files | Select-Object -Skip ($p * 40) -First 40); $rows = [Math]::Ceiling($set.Count / $cols)
    $bmp, $g = New-Canvas ($cw * $cols) ($ch * $rows) ([Drawing.Color]::FromArgb(40, 40, 40)); $font = New-Object Drawing.Font 'Segoe UI', 13, ([Drawing.FontStyle]::Regular), ([Drawing.GraphicsUnit]::Pixel)
    for ($i = 0; $i -lt $set.Count; $i++) {
      $x0 = ($i % $cols) * $cw; $y0 = [Math]::Floor($i / $cols) * $ch; $size = 'unreadable'
      try { $img = Open-Picture $set[$i].FullName; $size = "$($img.Width)x$($img.Height)"; $k = [Math]::Min(250 / $img.Width, 188 / $img.Height); $w = $img.Width * $k; $h = $img.Height * $k; $g.DrawImage($img, [float]($x0 + ($cw - $w) / 2), [float]($y0 + 5 + (188 - $h) / 2), [float]$w, [float]$h); $img.Dispose() } catch { }
      $g.DrawString($set[$i].BaseName, $font, [Drawing.Brushes]::White, (New-Object Drawing.RectangleF ($x0 + 5), ($y0 + 195), ($cw - 10), 19))
      $g.DrawString($size, $font, [Drawing.Brushes]::Silver, [float]($x0 + 5), [float]($y0 + 213))
    }
    $g.Dispose(); $name = $dst; if ($p) { $name = [IO.Path]::Combine([IO.Path]::GetDirectoryName($dst), [IO.Path]::GetFileNameWithoutExtension($dst) + "-$($p + 1).jpg") }
    [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($name)) | Out-Null
    [IO.File]::WriteAllBytes($name, (Get-Jpeg $bmp 82)); $bmp.Dispose(); Write-Host "OK    $name  $($set.Count) pictures"
  }
}
$bad = 0
if ($Sheet) { if (-not $Out) { throw 'Give -Out for the contact sheet' }; Save-Sheet $Sheet $Out $Columns }
elseif ($List) {
  $inv = [Globalization.CultureInfo]::InvariantCulture
  foreach ($line in [IO.File]::ReadAllLines((Get-FullPath $List))) {
    if ($line.Trim() -eq '' -or $line.TrimStart()[0] -eq '#') { continue }
    $f = @($line.Split('|') | ForEach-Object { $_.Trim() }); $n = 0.5, 0.5, 1, 0
    try { for ($i = 0; $i -lt 4; $i++) { if ($f.Count -gt $i + 2 -and $f[$i + 2]) { $n[$i] = [double]::Parse($f[$i + 2], $inv) } }; Save-Photo $f[0] $f[1] $n[0] $n[1] $n[2] $n[3] } catch { $bad++; Write-Host "ERROR $($f[0]): $($_.Exception.Message)" }
  }
}
elseif ($In -and $Out) { Save-Photo $In $Out $X $Y $Zoom $Light }
else { Get-Content $PSCommandPath -TotalCount 9 }
if ($bad) { exit 1 }
