$ErrorActionPreference = "Stop"
$git = "d:\insightai-business-analyst\mingit\cmd\git.exe"

Write-Host "Initializing local Git repository..."
if (-not (Test-Path "d:\insightai-business-analyst\.git")) {
    & $git init
} else {
    Write-Host "Git repository already initialized."
}

Write-Host "Adding remote origin..."
# Check if remote already exists, if so update it, otherwise add it
$remotes = & $git remote
if ($remotes -contains "origin") {
    & $git remote set-url origin https://github.com/bandlasaipranav07/INSIGHT-AI.git
} else {
    & $git remote add origin https://github.com/bandlasaipranav07/INSIGHT-AI.git
}

Write-Host "Switching/setting branch to main..."
& $git branch -M main

Write-Host "Staging all files..."
& $git add .

Write-Host "Committing changes..."
# We will check if there is anything to commit first
$status = & $git status --porcelain
if ([string]::IsNullOrWhiteSpace($status)) {
    Write-Host "No changes to commit."
} else {
    # Set default name/email in local git if global is not active (though we verified global is set)
    & $git config --local user.name "bandlasaipranav07"
    & $git config --local user.email "bandlasaipranav@gmail.com"
    & $git commit -m "Sync workspace files to remote repository"
    Write-Host "Committed successfully."
}

Write-Host "Pushing to remote origin (main branch)..."
# Using -u to set upstream
& $git push -u origin main -f

Write-Host "Sync process complete! Local files are now synced to remote repository."
