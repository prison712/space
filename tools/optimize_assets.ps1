$ErrorActionPreference = 'Stop'

$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$backupRoot = Join-Path $root ".asset-originals\$stamp"
$publicRoot = Join-Path $root 'public'
$imageRoots = @(
  (Join-Path $publicRoot 'images'),
  (Join-Path $publicRoot 'upload')
) | Where-Object { Test-Path -LiteralPath $_ }
$videoRoot = Join-Path $publicRoot 'video'

function Ensure-InWorkspace([string]$path) {
  $resolved = (Resolve-Path -LiteralPath $path).Path
  if (-not $resolved.StartsWith($root, [StringComparison]::OrdinalIgnoreCase)) {
    throw "Path outside workspace: $resolved"
  }
  return $resolved
}

function Backup-File([string]$path) {
  $resolved = Ensure-InWorkspace $path
  $relative = Get-RelativePath $resolved
  $destination = Join-Path $backupRoot $relative
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $destination) | Out-Null
  Copy-Item -LiteralPath $resolved -Destination $destination -Force
}

function Get-RelativePath([string]$path) {
  $resolved = Ensure-InWorkspace $path
  return $resolved.Substring($root.Length).TrimStart('\', '/')
}

function Get-Media-Dimensions([string]$path) {
  $oldErrorAction = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  $dim = & ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=s=x:p=0 $path 2>$null
  $ErrorActionPreference = $oldErrorAction
  if (-not $dim -or $dim -notmatch '^(\d+)x(\d+)') { return $null }
  [pscustomobject]@{ Width = [int]$Matches[1]; Height = [int]$Matches[2] }
}

function Optimize-Image([IO.FileInfo]$file) {
  $dim = Get-Media-Dimensions $file.FullName
  if (-not $dim) { return $null }

  $ext = $file.Extension.ToLowerInvariant()
  $filters = @()
  $mode = 'recompress'

  if ($dim.Width -gt 2400 -or $dim.Height -gt 1600) {
    $filters += "scale='min(1920,iw)':-2:flags=lanczos"
    $filters += 'unsharp=5:5:0.35:3:3:0.2'
    $mode = 'downscale'
  } elseif (($file.FullName -match '\\(products|new product|upload)\\') -and $dim.Width -lt 900) {
    $target = [Math]::Min($dim.Width * 2, 1400)
    $filters += "scale=$target`:-2:flags=lanczos"
    $filters += 'unsharp=5:5:0.65:3:3:0.35'
    $mode = 'upscale-sharpen'
  } elseif ($file.FullName -match '\\(products|new product|interior|scenes)\\') {
    $filters += 'unsharp=5:5:0.25:3:3:0.15'
    $mode = 'sharpen'
  }

  $tmp = Join-Path $file.DirectoryName ('.opt-' + [IO.Path]::GetFileName($file.Name))
  if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Force }

  $args = @('-y', '-hide_banner', '-loglevel', 'error', '-i', $file.FullName)
  if ($filters.Count) { $args += @('-vf', ($filters -join ',')) }
  if ($ext -eq '.png') {
    $args += @('-compression_level', '9', $tmp)
  } elseif ($ext -eq '.jpg' -or $ext -eq '.jpeg') {
    $args += @('-q:v', '3', $tmp)
  } else {
    return $null
  }

  & ffmpeg @args
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $tmp)) {
    if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Force }
    return $null
  }

  $newSize = (Get-Item -LiteralPath $tmp).Length
  $oldSize = $file.Length
  $shouldReplace = $true
  if ($mode -ne 'upscale-sharpen' -and $newSize -gt [int64]($oldSize * 1.05)) {
    $shouldReplace = $false
  }

  if ($shouldReplace) {
    Backup-File $file.FullName
    Remove-Item -LiteralPath $file.FullName -Force
    Move-Item -LiteralPath $tmp -Destination $file.FullName
    return [pscustomobject]@{
      Path = Get-RelativePath $file.FullName
      Mode = $mode
      OldKB = [Math]::Round($oldSize / 1KB, 1)
      NewKB = [Math]::Round($newSize / 1KB, 1)
      SavedKB = [Math]::Round(($oldSize - $newSize) / 1KB, 1)
      Dimensions = "$($dim.Width)x$($dim.Height)"
    }
  }

  Remove-Item -LiteralPath $tmp -Force
  return [pscustomobject]@{
    Path = Get-RelativePath $file.FullName
    Mode = 'kept-original'
    OldKB = [Math]::Round($oldSize / 1KB, 1)
    NewKB = [Math]::Round($oldSize / 1KB, 1)
    SavedKB = 0
    Dimensions = "$($dim.Width)x$($dim.Height)"
  }
}

function Optimize-Video([IO.FileInfo]$file) {
  $tmp = Join-Path $file.DirectoryName ('.opt-' + $file.Name)
  if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Force }

  & ffmpeg -y -hide_banner -loglevel error -i $file.FullName `
    -vf "scale='min(1920,iw)':-2:flags=lanczos" `
    -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p `
    -movflags +faststart -an $tmp

  if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $tmp)) {
    if (Test-Path -LiteralPath $tmp) { Remove-Item -LiteralPath $tmp -Force }
    return $null
  }

  $newSize = (Get-Item -LiteralPath $tmp).Length
  $oldSize = $file.Length

  if ($newSize -lt $oldSize) {
    Backup-File $file.FullName
    Remove-Item -LiteralPath $file.FullName -Force
    Move-Item -LiteralPath $tmp -Destination $file.FullName
    return [pscustomobject]@{
      Path = Get-RelativePath $file.FullName
      Mode = '1080p-h264-crf26'
      OldKB = [Math]::Round($oldSize / 1KB, 1)
      NewKB = [Math]::Round($newSize / 1KB, 1)
      SavedKB = [Math]::Round(($oldSize - $newSize) / 1KB, 1)
      Dimensions = ''
    }
  }

  Remove-Item -LiteralPath $tmp -Force
  return [pscustomobject]@{
    Path = Get-RelativePath $file.FullName
    Mode = 'kept-original'
    OldKB = [Math]::Round($oldSize / 1KB, 1)
    NewKB = [Math]::Round($oldSize / 1KB, 1)
    SavedKB = 0
    Dimensions = ''
  }
}

New-Item -ItemType Directory -Force -Path $backupRoot | Out-Null

$results = @()
foreach ($dir in $imageRoots) {
  Get-ChildItem -LiteralPath $dir -Recurse -File -Include *.png,*.jpg,*.jpeg |
    Where-Object { $_.Name -notlike '.opt-*' } |
    ForEach-Object { $r = Optimize-Image $_; if ($r) { $results += $r } }
}

if (Test-Path -LiteralPath $videoRoot) {
  Get-ChildItem -LiteralPath $videoRoot -File -Include *.mp4 |
    Where-Object { $_.Name -notlike '.opt-*' } |
    ForEach-Object { $r = Optimize-Video $_; if ($r) { $results += $r } }
}

$report = Join-Path $backupRoot 'optimization-report.csv'
$results | Export-Csv -NoTypeInformation -Encoding UTF8 -Path $report

$totalSaved = ($results | Measure-Object SavedKB -Sum).Sum
[pscustomobject]@{
  Processed = $results.Count
  BackupRoot = $backupRoot
  Report = $report
  SavedMB = [Math]::Round($totalSaved / 1024, 2)
}
