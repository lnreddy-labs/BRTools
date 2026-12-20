<#
.SYNOPSIS
  Uploads a zip archive of any size (including 1 GB+) to a SharePoint Document Library
  using Microsoft Graph API resumable upload sessions (chunked upload).

.NOTES
  Requires an Entra ID App Registration with Sites.Selected permission granted
  Write access to the target SharePoint site.

.EXAMPLE
  .\scripts\publish-sharepoint.ps1 `
    -ZipPath ".\release\my-tool-1.0.0.zip" `
    -ToolId "my-tool" `
    -Version "1.0.0" `
    -TenantId "<tenant-id>" `
    -ClientId "<client-id>" `
    -ClientSecret $env:SP_CLIENT_SECRET `
    -SiteId "<site-id>" `
    -DriveId "<drive-id>"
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
  [string]$TenantId,

  [Parameter(Mandatory = $true)]
  [string]$ClientId,

  [Parameter(Mandatory = $true)]
  [string]$ClientSecret,

  [Parameter(Mandatory = $true)]
  [string]$SiteId,

  [Parameter(Mandatory = $true)]
  [string]$DriveId,

  [string]$RootFolder = 'Releases',

  # Must be a multiple of 320 KiB (Graph requirement). 5 MiB default.
  [int]$ChunkSizeBytes = 5242880
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if ($ChunkSizeBytes % 327680 -ne 0) {
  throw 'ChunkSizeBytes must be a multiple of 327680 bytes (320 KiB).'
}

$file = Get-Item -LiteralPath $ZipPath
$fileName = $file.Name
$totalSize = $file.Length
$sha256 = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash.ToLowerInvariant()

Write-Host 'Requesting Microsoft Graph access token...' -ForegroundColor Cyan
$tokenResp = Invoke-RestMethod -Method Post `
  -Uri "https://login.microsoftonline.com/$TenantId/oauth2/v2.0/token" `
  -ContentType 'application/x-www-form-urlencoded' `
  -Body @{
    client_id     = $ClientId
    client_secret = $ClientSecret
    scope         = 'https://graph.microsoft.com/.default'
    grant_type    = 'client_credentials'
  }
$accessToken = $tokenResp.access_token

$remotePath = "$($RootFolder.Trim('/'))/$ToolId/$Version/$fileName"
$sessionUrl = "https://graph.microsoft.com/v1.0/sites/$SiteId/drives/$DriveId/root:/$remotePath`:/createUploadSession"

Write-Host "Creating resumable upload session for '$remotePath'..." -ForegroundColor Cyan
$sessionBody = @{
  item = @{
    '@microsoft.graph.conflictBehavior' = 'fail'
    name                                = $fileName
  }
} | ConvertTo-Json -Depth 4

$sessionResp = Invoke-RestMethod -Method Post `
  -Uri $sessionUrl `
  -Headers @{ Authorization = "Bearer $accessToken" } `
  -ContentType 'application/json' `
  -Body $sessionBody

$uploadUrl = $sessionResp.uploadUrl

$stream = [System.IO.File]::OpenRead($file.FullName)
$buffer = New-Object byte[] $ChunkSizeBytes
$offset = 0L
$driveItem = $null

try {
  while ($offset -lt $totalSize) {
    $bytesRead = $stream.Read($buffer, 0, $buffer.Length)
    if ($bytesRead -le 0) { break }

    $chunkEnd = $offset + $bytesRead - 1
    $contentRange = "bytes $offset-$chunkEnd/$totalSize"

    if ($bytesRead -eq $buffer.Length) {
      $chunk = $buffer
    } else {
      $chunk = New-Object byte[] $bytesRead
      [Array]::Copy($buffer, 0, $chunk, 0, $bytesRead)
    }

    $pct = [math]::Round((($chunkEnd + 1) / $totalSize) * 100, 1)
    Write-Host "  Uploading $contentRange ($pct%)..."

    $driveItem = Invoke-RestMethod -Method Put `
      -Uri $uploadUrl `
      -Headers @{ 'Content-Range' = $contentRange } `
      -ContentType 'application/octet-stream' `
      -Body $chunk

    $offset += $bytesRead
  }
} finally {
  $stream.Dispose()
}

$webUrl = $driveItem.webUrl
$directUrl = if ($webUrl -match '\?') { "$webUrl&download=1" } else { "$webUrl?download=1" }

Write-Host ""
Write-Host 'Upload complete!' -ForegroundColor Green
[ordered]@{
  version     = $Version
  releaseDate = (Get-Date -Format 'yyyy-MM-dd')
  storageType = 'sharepoint'
  downloadUrl = $directUrl
  fileName    = $fileName
  sizeBytes   = $totalSize
  sha256      = $sha256
} | ConvertTo-Json -Depth 4
