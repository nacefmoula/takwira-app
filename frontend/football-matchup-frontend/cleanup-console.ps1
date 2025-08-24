# PowerShell script to remove console.log statements from TypeScript files
# Keeps console.error, console.warn for error handling

$sourceDir = "src"
$files = Get-ChildItem -Path $sourceDir -Recurse -Filter "*.ts" -Exclude "logger.service.ts","main.ts"

Write-Host "🧹 Cleaning console.log statements from TypeScript files..."
Write-Host "📁 Found $($files.Count) TypeScript files to process"

$totalRemoved = 0

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $originalCount = ([regex]::Matches($content, "console\.log")).Count

    if ($originalCount -gt 0) {
        # Remove console.log statements but keep console.error, console.warn, console.info
        $newContent = $content -replace "console\.log\([^\)]*\);\s*", ""
        $newContent = $newContent -replace "console\.log\([^\)]*\)\s*", ""

        $newCount = ([regex]::Matches($newContent, "console\.log")).Count
        $removed = $originalCount - $newCount

        if ($removed -gt 0) {
            Set-Content $file.FullName $newContent
            Write-Host "✅ $($file.Name): Removed $removed console.log statements"
            $totalRemoved += $removed
        }
    }
}

Write-Host ""
Write-Host "🎉 Cleanup complete! Removed $totalRemoved console.log statements total"
Write-Host "⚠️ Kept console.error and console.warn for proper error handling"
