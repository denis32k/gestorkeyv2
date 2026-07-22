$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$Stamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$Output = Join-Path $Root "feedback-gestorkey-$Stamp.zip"
$Temp = Join-Path $env:TEMP "gestorkey-feedback-$Stamp"

New-Item -ItemType Directory -Force -Path $Temp | Out-Null

# Inclui o código necessário para continuar o trabalho, mas exclui dependências e builds pesados.
$Items = @(
  "app", "api", "docs", "scripts", "storage\logs", "storage\screenshots",
  "package.json", "package-lock.json", ".env.example", ".gitignore", "ONDE_PARAMOS.md",
  "Iniciar GestorKey.bat", "Parar GestorKey.bat", "Empacotar Feedback.bat"
)

foreach ($Item in $Items) {
  $Source = Join-Path $Root $Item
  if (Test-Path $Source) {
    $Destination = Join-Path $Temp $Item
    $DestinationParent = Split-Path -Parent $Destination
    if ($DestinationParent) { New-Item -ItemType Directory -Force -Path $DestinationParent | Out-Null }
    Copy-Item $Source $Destination -Recurse -Force
  }
}

Get-ChildItem $Temp -Recurse -Directory | Where-Object {
  $_.Name -in @("node_modules", "dist", ".vite", "coverage", "runtime", "feedback", ".git")
} | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue

# Nunca inclui segredos locais no pacote de feedback.
Get-ChildItem $Temp -Recurse -Force -File | Where-Object {
  $_.Name -eq ".env" -or $_.Name -like "*.db" -or $_.Name -like "*.db-*"
} | Remove-Item -Force -ErrorAction SilentlyContinue

Compress-Archive -Path (Join-Path $Temp "*") -DestinationPath $Output -Force
Remove-Item $Temp -Recurse -Force

Add-Type -AssemblyName PresentationFramework
[System.Windows.MessageBox]::Show("Feedback criado em:`n$Output", "GestorKey") | Out-Null
