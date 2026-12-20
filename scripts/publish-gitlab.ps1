<#
.SYNOPSIS
  Uploads a versioned zip archive to GitLab Generic Package Registry and prints
  the resulting external downloadUrl, sizeBytes, and SHA-256 hash.

.EXAMPLE
  .\scripts\publish-gitlab.ps1 `
    -ZipPath ".\release\my-tool-1.0.0.zip" `
    -ToolId "my-tool" `
    -Version "1.0.0" `
    -GitLabUrl "https://gitlab.company.example" `
    -ProjectId "123" `
    -Token $env:GITLAB_TOKEN
#>
param(
  [Parameter(Mandatory = $true)]
  [string]$ZipPath,

  [Parameter(Mandatory = $true)]
  [ValidatePattern('^[a-z0-9]+(?:-[a-z0-9]+)*$')]
  [string]$ToolId,

  [Parameter(Mandatory = $true)]
  [ValidatePattern('^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?$')]
  [string]$Version,

  [Parameter(Mandatory = $true)]
  [string]$GitLabUrl,

  [Parameter(Mandatory = $true)]
  [string]$ProjectId,

  [Parameter(Mandatory = $true)]
  [string]$Token,

  [switch]$UseJobToken
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$file = Get-Item -LiteralPath $ZipPath
$fileName = $file.Name
$sha256 = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash.ToLowerInvariant()

$baseUrl = $GitLabUrl.TrimEnd('/')
$encodedProject = [System.Uri]::EscapeDataString($ProjectId)
$uploadUrl = "$baseUrl/api/v4/projects/$encodedProject/packages/generic/$ToolId/$Version/$fileName"

$headerName = if ($UseJobToken) { 'JOB-TOKEN' } else { 'PRIVATE-TOKEN' }
$headers = @{ $headerName = $Token }

Write-Host "Uploading '$fileName' ($([math]::Round($file.Length / 1MB, 2)) MB) to GitLab..." -ForegroundColor Cyan
Write-Host "  Target: $uploadUrl"

Invoke-RestMethod -Method Put -Uri $uploadUrl -Headers $headers -InFile $file.FullName -ContentType 'application/octet-stream' | Out-Null

Write-Host ""
Write-Host "Upload complete!" -ForegroundColor Green
[ordered]@{
  version     = $Version
  releaseDate = (Get-Date -Format 'yyyy-MM-dd')
  storageType = 'gitlab'
  downloadUrl = $uploadUrl
  fileName    = $fileName
  sizeBytes   = $file.Length
  sha256      = $sha256
} | ConvertTo-Json -Depth 4
