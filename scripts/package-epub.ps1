$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$buildDir = Join-Path $root "dist\epub-build"
$epubPath = Join-Path $root "dist\Security-Lab-Showcase.epub"

if (-not (Test-Path $buildDir)) {
  throw "EPUB build folder not found: $buildDir"
}

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

if (Test-Path $epubPath) {
  Remove-Item -LiteralPath $epubPath -Force
}

$fileStream = [System.IO.File]::Open($epubPath, [System.IO.FileMode]::CreateNew)
try {
  $archive = New-Object System.IO.Compression.ZipArchive($fileStream, [System.IO.Compression.ZipArchiveMode]::Create, $false)
  try {
    $mimetypeSource = Join-Path $buildDir "mimetype"
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
      $archive,
      $mimetypeSource,
      "mimetype",
      [System.IO.Compression.CompressionLevel]::NoCompression
    ) | Out-Null

    Get-ChildItem -Path $buildDir -Recurse -File | Where-Object { $_.FullName -ne $mimetypeSource } | ForEach-Object {
      $relativePath = $_.FullName.Substring($buildDir.Length + 1).Replace("\", "/")
      [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
        $archive,
        $_.FullName,
        $relativePath,
        [System.IO.Compression.CompressionLevel]::Optimal
      ) | Out-Null
    }
  }
  finally {
    $archive.Dispose()
  }
}
finally {
  $fileStream.Dispose()
}

Write-Output "Created EPUB: $epubPath"
