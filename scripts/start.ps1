$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$Logs = Join-Path $Root "storage\logs"
$Runtime = Join-Path $Root "storage\runtime"
New-Item -ItemType Directory -Force -Path $Logs, $Runtime, (Join-Path $Root "database") | Out-Null

$Stamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$StartLog = Join-Path $Logs "inicio-$Stamp.log"
$RunLog = Join-Path $Logs "execucao-$Stamp.log"
$ErrorLog = Join-Path $Logs "erros-$Stamp.log"
$PidFile = Join-Path $Runtime "gestorkey.pid"

function Write-Log([string]$Message, [string]$Level = "INFO") {
  $Line = "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] [$Level] $Message"
  Write-Host $Line
  $Line | Out-File -FilePath $StartLog -Append -Encoding utf8
}


function Clear-GestorKeyPort([int]$Port) {
  $Connections = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
  foreach ($Connection in @($Connections)) {
    $OwnerPid = $Connection.OwningProcess
    if (-not $OwnerPid) { continue }

    $Owner = Get-Process -Id $OwnerPid -ErrorAction SilentlyContinue
    if (-not $Owner) { continue }

    $SafeNames = @("node", "npm", "cmd", "powershell", "pwsh")
    if ($SafeNames -contains $Owner.ProcessName.ToLowerInvariant()) {
      Write-Log "Encerrando processo anterior na porta $Port (PID $OwnerPid - $($Owner.ProcessName))"
      Stop-Process -Id $OwnerPid -Force -ErrorAction SilentlyContinue
      Start-Sleep -Milliseconds 500
    } else {
      throw "A porta $Port está sendo usada pelo programa '$($Owner.ProcessName)' (PID $OwnerPid). Feche esse programa e tente novamente."
    }
  }

  $StillBusy = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
  if ($StillBusy) {
    throw "Não foi possível liberar a porta $Port. Execute 'Parar GestorKey.bat' e tente novamente."
  }
}

try {
  Write-Log "Iniciando GestorKey"

  $NodeCommand = Get-Command node -ErrorAction SilentlyContinue
  $NpmCommand = Get-Command npm.cmd -ErrorAction SilentlyContinue
  if (-not $NpmCommand) {
    $NpmCommand = Get-Command npm -ErrorAction SilentlyContinue
  }

  if (-not $NodeCommand) {
    throw "Node.js não foi encontrado. Instale o Node.js LTS e tente novamente."
  }
  if (-not $NpmCommand) {
    throw "npm não foi encontrado junto com o Node.js."
  }

  Write-Log "Node encontrado: $(node --version)"
  Write-Log "Frontend configurado em http://localhost:3232"
  Write-Log "API configurada em http://localhost:3233"

  Set-Location -LiteralPath $Root

  $RequiredCommands = @(
    (Join-Path $Root "node_modules\.bin\prisma.cmd"),
    (Join-Path $Root "node_modules\.bin\tsx.cmd"),
    (Join-Path $Root "node_modules\.bin\vite.cmd")
  )

  $DependenciesReady = Test-Path (Join-Path $Root "node_modules")
  foreach ($RequiredCommand in $RequiredCommands) {
    if (-not (Test-Path $RequiredCommand)) {
      $DependenciesReady = $false
      break
    }
  }

  if (-not $DependenciesReady) {
    Write-Log "Dependências ausentes ou desatualizadas. Executando npm install"
    & $NpmCommand.Source install --no-audit --no-fund *>> $StartLog
    if ($LASTEXITCODE -ne 0) {
      throw "Falha ao instalar ou atualizar as dependências. Verifique sua internet e consulte $StartLog"
    }

    foreach ($RequiredCommand in $RequiredCommands) {
      if (-not (Test-Path $RequiredCommand)) {
        throw "A instalação terminou, mas um pacote essencial não foi encontrado: $RequiredCommand"
      }
    }

    Write-Log "Dependências instaladas e verificadas com sucesso"
  } else {
    Write-Log "Dependências essenciais verificadas"
  }

  # Encerra uma execução anterior registrada e libera as portas oficiais.
  if (Test-Path $PidFile) {
    $OldPid = Get-Content $PidFile -ErrorAction SilentlyContinue
    if ($OldPid) {
      Stop-Process -Id $OldPid -Force -ErrorAction SilentlyContinue
    }
    Remove-Item $PidFile -Force -ErrorAction SilentlyContinue
  }

  Clear-GestorKeyPort 3232
  Clear-GestorKeyPort 3233

  Write-Log "Portas 3232 e 3233 verificadas e liberadas"
  Write-Log "Abrindo frontend e API"
  $env:PORT = "3233"

  # Inicia o npm diretamente, sem misturar sintaxe de CMD com PowerShell.
  $Process = Start-Process `
    -FilePath $NpmCommand.Source `
    -ArgumentList @("run", "dev") `
    -WorkingDirectory $Root `
    -RedirectStandardOutput $RunLog `
    -RedirectStandardError $ErrorLog `
    -WindowStyle Hidden `
    -PassThru

  $Process.Id | Out-File -FilePath $PidFile -Encoding ascii
  Write-Log "Processo iniciado com PID $($Process.Id)"

  $Ready = $false
  for ($i = 0; $i -lt 45; $i++) {
    Start-Sleep -Seconds 1
    if ($Process.HasExited) {
      throw "O servidor encerrou durante a inicialização. Consulte $RunLog e $ErrorLog"
    }

    try {
      $Response = Invoke-WebRequest -Uri "http://localhost:3232" -UseBasicParsing -TimeoutSec 2
      if ($Response.StatusCode -ge 200 -and $Response.StatusCode -lt 500) {
        $Ready = $true
        break
      }
    } catch { }
  }

  if (-not $Ready) {
    Write-Log "O servidor ainda não respondeu na porta 3232. Consulte os logs." "AVISO"
  }

  Start-Process "http://localhost:3232"
  Write-Log "Navegador aberto em http://localhost:3232"
} catch {
  $Message = $_.Exception.Message
  Write-Log "ERRO: $Message" "ERRO"
  $Message | Out-File -FilePath $ErrorLog -Append -Encoding utf8

  try {
    Add-Type -AssemblyName PresentationFramework
    [System.Windows.MessageBox]::Show(
      "$Message`n`nConsulte storage\logs para mais detalhes.",
      "GestorKey - Erro"
    ) | Out-Null
  } catch {
    Write-Host $Message
  }

  exit 1
}
