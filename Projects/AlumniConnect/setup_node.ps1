$nodeDir = "c:\Users\revanya\OneDrive\Desktop\AluminiConnect\.node"
if (!(Test-Path $nodeDir)) {
    Write-Host "Creating local .node folder..."
    New-Item -ItemType Directory -Force -Path $nodeDir
}

if (!(Test-Path "$nodeDir\node.exe")) {
    Write-Host "Downloading portable Node.js v20.11.1..."
    $zipPath = "$nodeDir\node.zip"
    Invoke-WebRequest -Uri "https://nodejs.org/dist/v20.11.1/node-v20.11.1-win-x64.zip" -OutFile $zipPath

    Write-Host "Extracting Node.js archive..."
    Expand-Archive -Path $zipPath -DestinationPath $nodeDir

    Write-Host "Moving files to root .node directory..."
    Get-ChildItem -Path "$nodeDir\node-v20.11.1-win-x64\*" | Move-Item -Destination $nodeDir -Force

    Write-Host "Cleaning up temp files..."
    Remove-Item -Path $zipPath -Force
    Remove-Item -Path "$nodeDir\node-v20.11.1-win-x64" -Recurse -Force
    Write-Host "Node.js successfully configured locally!"
} else {
    Write-Host "Node.js is already configured locally in .node folder."
}
