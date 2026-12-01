param([switch]$StopServer)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$hash = [Security.Cryptography.SHA256]::Create()
$pathBytes = [Text.Encoding]::UTF8.GetBytes($PSScriptRoot.ToUpperInvariant())
$eventName = 'Local\TOEFL-Focus-' + [BitConverter]::ToString($hash.ComputeHash($pathBytes))
$hash.Dispose()

if ($StopServer) {
  try { $signal = [Threading.EventWaitHandle]::OpenExisting($eventName) }
  catch [Threading.WaitHandleCannotBeOpenedException] {
    Write-Host 'This copy of TOEFL Focus is not running.'
    exit 0
  }
  try { [void]$signal.Set() }
  finally { $signal.Dispose() }
  exit 0
}

$created = $false
$signal = [Threading.EventWaitHandle]::new($false, [Threading.EventResetMode]::ManualReset, $eventName, [ref]$created)
if (-not $created) {
  $signal.Dispose()
  throw 'TOEFL Focus is already running at http://127.0.0.1:4173/'
}

try {
  $root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot 'dist')) + [IO.Path]::DirectorySeparatorChar
  if (-not [IO.File]::Exists((Join-Path $root 'index.html'))) { throw 'Extract the entire ZIP before starting TOEFL Focus.' }
  $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 4173)
  $listener.Start()
  Write-Host 'TOEFL Focus: http://127.0.0.1:4173/  |  Stop: stop-local.bat or Ctrl+C'
  Start-Process 'http://127.0.0.1:4173/'
  $types = @{'.html'='text/html';'.js'='text/javascript';'.mjs'='text/javascript';'.css'='text/css';'.json'='application/json';'.txt'='text/plain';'.wav'='audio/wav';'.mp3'='audio/mpeg'}
  while (-not $signal.WaitOne(20)) {
    if (-not $listener.Pending()) { continue }
    $client = $listener.AcceptTcpClient()
    try {
      $client.ReceiveTimeout = 1000
      $client.SendTimeout = 2000
      $stream = $client.GetStream()
      $reader = [IO.StreamReader]::new($stream)
      $request = $reader.ReadLine()
      if ($request -notmatch '^(GET|HEAD) (/[^ ]*) HTTP/1\.[01]$') { continue }
      $method = $Matches[1]
      $url = $Matches[2]
      do { $header = $reader.ReadLine() } while ($header)
      $path = [Uri]::UnescapeDataString(($url -split '\?',2)[0]).TrimStart('/')
      if (-not $path) { $path = 'index.html' }
      $file = [IO.Path]::GetFullPath([IO.Path]::Combine($root,$path))
      $body = [byte[]]@()
      $status = '404 Not Found'
      $type = 'text/plain'
      if ($file.StartsWith($root,[StringComparison]::OrdinalIgnoreCase) -and [IO.File]::Exists($file)) {
        $body = [IO.File]::ReadAllBytes($file)
        $status = '200 OK'
        $type = $types[[IO.Path]::GetExtension($file)]
        if (-not $type) { $type = 'application/octet-stream' }
      }
      $crlf = [string][char]13 + [char]10
      $response = [Text.Encoding]::ASCII.GetBytes("HTTP/1.1 $status${crlf}Content-Type: $type${crlf}Content-Length: $($body.Length)${crlf}Cache-Control: no-store${crlf}Connection: close${crlf}${crlf}")
      $stream.Write($response,0,$response.Length)
      if ($method -eq 'GET') { $stream.Write($body,0,$body.Length) }
    } catch [IO.IOException] {
      continue
    } catch [ArgumentException] {
      continue
    } finally { $client.Dispose() }
  }
} finally {
  if ($listener) { $listener.Stop() }
  $signal.Dispose()
}
