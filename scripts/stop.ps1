$Root = Split-Path -Parent $PSScriptRoot
$Runtime = Join-Path $Root "storage\runtime"
$PidFile = Join-Path $Runtime "gestorkey.pid"

if (Test-Path $PidFile) {
  $ProcessId = Get-Content $PidFile -ErrorAction SilentlyContinue
  if ($ProcessId) {
    Stop-Process -Id $ProcessId -Force -ErrorAction SilentlyContinue
  }
  Remove-Item $PidFile -Force -ErrorAction SilentlyContinue
}

Get-CimInstance Win32_Process | Where-Object {
  $_.CommandLine -like "*$Root*" -and ($_.Name -like "node*" -or $_.Name -like "powershell*")
} | ForEach-Object {
  Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue
}

Add-Type -AssemblyName PresentationFramework
[System.Windows.MessageBox]::Show("GestorKey encerrado.", "GestorKey") | Out-Null
