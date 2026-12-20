<#
.SYNOPSIS
  Packages a build directory into a versioned zip archive and prints
  sizeBytes, SHA-256 hash, and a ready-to-paste BRTools catalog JSON snippet.

.EXAMPLE
  .\scripts\package-tool.ps1 -SourceDir ".\build\MyTool" -ToolId "my-tool" -Version "1.0.0" -OutDir ".\release"
#>
param(
  [Parameter(Mandatory = $true)]
  [string]$SourceDir,

  [Parameter(Mandatory = $true)]
  [ValidatePattern('^[a-z0-9]+(?:-[a-z0-9]+)*$')]
  [string]$ToolId,

  [Parameter(Mandatory = $true)]
  [ValidatePattern('^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?$')]
  [string]$Version,

  [string]$OutDir = ".\release"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$resolvedSource = Resolve-Path -LiteralPath $SourceDir
if (-not (Test-Path -LiteralPath $OutDir)) {
  New-Item -ItemType Directory -Path $OutDir -Force | Out-Null
}
$resolvedOut = Resolve-Path -LiteralPath $OutDir

$zipName = "$ToolId-$Version.zip"
$zipPath = Join-Path $resolvedOut $zipName

if (Test-Path -LiteralPath $zipPath) {
  throw "Archive already exists: $zipPath. Versioned zips are immutable — bump the version or remove the local file first."
}

Write-Host "Compressing '$resolvedSource' -> '$zipPath'..." -ForegroundColor Cyan
Compress-Archive -Path (Join-Path $resolvedSource '*') -DestinationPath $zipPath -CompressionLevel Optimal

$fileInfo = Get-Item -LiteralPath $zipPath
$sha256 = (Get-FileHash -LiteralPath $zipPath -Algorithm SHA256).Hash.ToLowerInvariant()
$today = Get-Date -Format 'yyyy-MM-dd'

Write-Host ""
Write-Host "Package ready!" -ForegroundColor Green
Write-Host "  File      : $zipPath"
Write-Host "  sizeBytes : $($fileInfo.Length)"
Write-Host "  sha256    : $sha256"
Write-Host ""
Write-Host "Version snippet for catalog/tools/$ToolId.json:" -ForegroundColor Yellow

$snippet = [ordered]@{
  version      = $Version
  releaseDate  = $today
  storageType  = 'sharepoint'
  downloadUrl  = "https://company.sharepoint.com/sites/BRTools/Releases/$ToolId/$Version/$zipName?download=1"
  fileName     = $zipName
  sizeBytes    = $fileInfo.Length
  sha256       = $sha256
  releaseNotes = "- Describe changes in $Version"
}

$snippet | ConvertTo-Json -Depth 4
