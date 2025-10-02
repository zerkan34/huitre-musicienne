param(
  [int]$Port = 8080,
  [string]$Root = (Get-Location).Path
)

$prefix = "http://localhost:$Port/"

try {
  $listener = New-Object System.Net.HttpListener
  $listener.Prefixes.Add($prefix)
  $listener.Start()
  Write-Host "Serving $Root at $prefix (Ctrl+C to stop)"
} catch {
  Write-Error "Failed to start HttpListener on $prefix. Error: $($_.Exception.Message)"
  Write-Error "If this is an access error, you may need to run PowerShell as Administrator or reserve the URL with:"
  Write-Error "  netsh http add urlacl url=$prefix user=Everyone"
  exit 1
}

$mimes = @{
  '.html'='text/html'
  '.htm'='text/html'
  '.css'='text/css'
  '.js'='application/javascript'
  '.json'='application/json'
  '.svg'='image/svg+xml'
  '.png'='image/png'
  '.jpg'='image/jpeg'
  '.jpeg'='image/jpeg'
  '.gif'='image/gif'
  '.ico'='image/x-icon'
  '.webp'='image/webp'
  '.txt'='text/plain'
  '.pdf'='application/pdf'
}

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $relPath = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
    if ([string]::IsNullOrWhiteSpace($relPath)) { $relPath = 'login.html' }

    $full = Join-Path $Root $relPath
    if (-not (Test-Path $full)) {
      # SPA fallback to index.html
      $full = Join-Path $Root 'index.html'
    }

    try {
      $bytes = [System.IO.File]::ReadAllBytes($full)
      $ext = [System.IO.Path]::GetExtension($full).ToLower()
      $ctype = $mimes[$ext]
      if (-not $ctype) { $ctype = 'application/octet-stream' }

      $ctx.Response.StatusCode = 200
      $ctx.Response.ContentType = $ctype
      $ctx.Response.ContentLength64 = $bytes.Length
      $ctx.Response.OutputStream.Write($bytes,0,$bytes.Length)
    } catch {
      $errBytes = [Text.Encoding]::UTF8.GetBytes('Internal Server Error')
      $ctx.Response.StatusCode = 500
      $ctx.Response.ContentLength64 = $errBytes.Length
      $ctx.Response.OutputStream.Write($errBytes,0,$errBytes.Length)
    } finally {
      $ctx.Response.OutputStream.Close()
    }
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
