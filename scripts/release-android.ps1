[CmdletBinding(SupportsShouldProcess)]
param(
    [Parameter(Mandatory)]
    [ValidateSet('Update', 'Build')]
    [string]$Action,

    [string]$Message
)

$ErrorActionPreference = 'Stop'
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    $branch = git branch --show-current
    if ($LASTEXITCODE -ne 0 -or $branch -ne 'alsalam') {
        throw 'This release script only runs on the alsalam branch.'
    }

    $pendingChanges = git status --porcelain
    if ($LASTEXITCODE -ne 0 -or $pendingChanges) {
        throw 'Commit the release changes before publishing from this branch.'
    }

    if ($Action -eq 'Update' -and [string]::IsNullOrWhiteSpace($Message)) {
        throw 'Provide a release message with -Message.'
    }

    if (!$PSCmdlet.ShouldProcess('Jeel Al-Salam Android (preview)', $Action)) {
        return
    }

    if ($Action -eq 'Update') {
        eas update --channel preview --environment preview --platform android --message $Message
    } else {
        eas build --profile preview --platform android
    }

    if ($LASTEXITCODE -ne 0) {
        throw "EAS $Action failed (exit code $LASTEXITCODE)."
    }
} finally {
    Pop-Location
}
