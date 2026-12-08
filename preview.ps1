param(
  [int]$Port = 4173
)
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()

$mimeTypes = @{
  '.html' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.webmanifest' = 'application/manifest+json; charset=utf-8'
  '.svg'  = 'image/svg+xml'
  '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg'
  '.jpeg' = 'image/jpeg'
  '.webp' = 'image/webp'
  '.mp4'  = 'video/mp4'
  '.wav'  = 'audio/wav'
  '.mp3'  = 'audio/mpeg'
  '.ics'  = 'text/calendar; charset=utf-8'
}

Write-Host "Serving Inshara & Moazam Wedding Invitation at http://localhost:$Port/baraat (Ctrl+C to stop)"

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    try {
      $reqPath = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
      if ([string]::IsNullOrWhiteSpace($reqPath)) { $reqPath = 'index.html' }

      $filePath = Join-Path $root ($reqPath -replace '/', '\')
      if (-not (Test-Path $filePath -PathType Leaf)) {
        if ($reqPath -match '(assets/.+|styles\.css|app\.js|three-fx\.js|sw\.js|manifest\.webmanifest)$') {
          $filePath = Join-Path $root ($Matches[1] -replace '/', '\')
        }
      }
      if (-not (Test-Path $filePath -PathType Leaf)) {
        $filePath = Join-Path $root 'index.html'
      }

      $ext = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
      $mime = $mimeTypes[$ext]
      if (-not $mime) { $mime = 'application/octet-stream' }

      $fileInfo = Get-Item $filePath
      $totalLen = $fileInfo.Length
      $rangeHeader = $ctx.Request.Headers['Range']

      $ctx.Response.ContentType = $mime
      $ctx.Response.Headers.Add('Accept-Ranges', 'bytes')
      $ctx.Response.Headers.Add('Cache-Control', 'no-cache')

      if ($rangeHeader -and $rangeHeader -match '^bytes=(\d*)-(\d*)$') {
        $start = if ($Matches[1]) { [long]$Matches[1] } else { 0 }
        $end = if ($Matches[2]) { [long]$Matches[2] } else { $totalLen - 1 }
        if ($start -ge $totalLen) { $start = 0 }
        if ($end -ge $totalLen) { $end = $totalLen - 1 }
        $chunkLen = $end - $start + 1

        $ctx.Response.StatusCode = 206
        $ctx.Response.Headers.Add('Content-Range', "bytes $start-$end/$totalLen")
        $ctx.Response.ContentLength64 = $chunkLen

        $fs = [System.IO.File]::OpenRead($filePath)
        try {
          $fs.Seek($start, [System.IO.SeekOrigin]::Begin) | Out-Null
          $buf = New-Object byte[] 65536
          $remaining = $chunkLen
          while ($remaining -gt 0) {
            $toRead = [int][Math]::Min($buf.Length, $remaining)
            $read = $fs.Read($buf, 0, $toRead)
            if ($read -le 0) { break }
            $ctx.Response.OutputStream.Write($buf, 0, $read)
            $remaining -= $read
          }
        } finally {
          $fs.Dispose()
        }
      } else {
        $bytes = [System.IO.File]::ReadAllBytes($filePath)
        $ctx.Response.StatusCode = 200
        $ctx.Response.ContentLength64 = $bytes.Length
        $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
      }
      $ctx.Response.OutputStream.Close()
    } catch {
      try { $ctx.Response.Abort() } catch {}
    }
  }
} finally {
  $listener.Stop()
}
