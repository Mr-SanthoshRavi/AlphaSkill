<#
.SYNOPSIS
  Install AlphaSkill into a project-local (default) or user-global agent directory.
.DESCRIPTION
  Copies skills/alphaskill and bundled zero-dependency scripts/ into the selected
  agent skill path(s), initializes .alphaskill/ runtime folders, supports -DryRun,
  creates timestamped backups before replacing existing AlphaSkill copies, and
  optionally appends a marker-delimited bootstrap block to AGENTS.md / CLAUDE.md.
  Never auto-installs optional external tools (RTK, Headroom, REA, Craft Anything, Understand Anything).
#>
[CmdletBinding()]
param(
  [string]$TargetProject = (Get-Location).Path,
  [ValidateSet('all', 'antigravity', 'codex', 'claude-code', 'generic')]
  [string]$Agent = 'all',
  [switch]$Global,
  [switch]$Bootstrap,
  [switch]$DryRun,
  [switch]$Force
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = Split-Path -Parent $ScriptDir
$SkillSource = Join-Path $RepoRoot 'skills\alphaskill'
$ScriptsSource = Join-Path $RepoRoot 'scripts'
$AdaptersSource = Join-Path $RepoRoot 'adapters'

if (-not (Test-Path -LiteralPath (Join-Path $SkillSource 'SKILL.md'))) {
  throw "AlphaSkill source SKILL.md not found at: $SkillSource"
}

$Timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$BaseTarget = if ($Global) { $HOME } else { (Resolve-Path -LiteralPath $TargetProject).Path }
$RuntimeRoot = Join-Path $BaseTarget '.alphaskill'
$BackupRoot = Join-Path $RuntimeRoot "backups\$Timestamp"

$Destinations = New-Object System.Collections.Generic.List[hashtable]
if ($Agent -eq 'antigravity' -or $Agent -eq 'codex' -or $Agent -eq 'all') {
  if ($Global) {
    if ($Agent -eq 'antigravity' -or $Agent -eq 'all') {
      $Destinations.Add(@{ Label = 'antigravity-global'; Path = (Join-Path $HOME '.gemini\config\skills\alphaskill'); BootstrapFile = $null; Snippet = $null })
    }
    if ($Agent -eq 'codex' -or $Agent -eq 'all') {
      $Destinations.Add(@{ Label = 'codex-global'; Path = (Join-Path $HOME '.agents\skills\alphaskill'); BootstrapFile = $null; Snippet = $null })
    }
  } else {
    $Destinations.Add(@{ Label = 'agents-shared'; Path = (Join-Path $BaseTarget '.agents\skills\alphaskill'); BootstrapFile = 'AGENTS.md'; Snippet = (Join-Path $AdaptersSource 'antigravity\AGENTS.snippet.md') })
  }
}
if ($Agent -eq 'claude-code' -or $Agent -eq 'all') {
  $claudePath = if ($Global) { Join-Path $HOME '.claude\skills\alphaskill' } else { Join-Path $BaseTarget '.claude\skills\alphaskill' }
  $Destinations.Add(@{ Label = 'claude-code'; Path = $claudePath; BootstrapFile = if ($Global) { $null } else { 'CLAUDE.md' }; Snippet = (Join-Path $AdaptersSource 'claude-code\CLAUDE.snippet.md') })
}
if ($Agent -eq 'generic') {
  $Destinations.Add(@{ Label = 'generic'; Path = (Join-Path $BaseTarget '.alphaskill\skill'); BootstrapFile = $null; Snippet = (Join-Path $AdaptersSource 'generic-agent\BOOTSTRAP.snippet.md') })
}

Write-Host "AlphaSkill Installer (v1.0.0)"
Write-Host "  Mode:   $(if ($Global) { 'USER-GLOBAL' } else { 'PROJECT-LOCAL' })"
Write-Host "  Target: $BaseTarget"
Write-Host "  Agent:  $Agent"
Write-Host "  DryRun: $DryRun"

# Initialize runtime structure for project-local installs only (avoid polluting $HOME on -Global)
if (-not $Global) {
  $RuntimeDirs = @('project', 'tasks', 'references', 'backups')
  foreach ($sub in $RuntimeDirs) {
    $dir = Join-Path $RuntimeRoot $sub
    if ($DryRun) {
      Write-Host "[DRY-RUN] Ensure directory: $dir"
    } else {
      if (-not (Test-Path -LiteralPath $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
      }
    }
  }
}

foreach ($dest in $Destinations) {
  $targetSkillDir = $dest.Path
  if (Test-Path -LiteralPath $targetSkillDir) {
    $markerFile = Join-Path $targetSkillDir 'SKILL.md'
    $isExistingAlphaSkill = $false
    if (Test-Path -LiteralPath $markerFile) {
      $content = Get-Content -LiteralPath $markerFile -Raw -Encoding UTF8
      if ($content -match 'name:\s*alphaskill') { $isExistingAlphaSkill = $true }
    }
    if (-not $isExistingAlphaSkill -and -not $Force) {
      throw "Refusing to overwrite unrelated directory at $targetSkillDir. Use -Force only after reviewing."
    }
    $backupPath = Join-Path $BackupRoot $dest.Label
    if ($DryRun) {
      Write-Host "[DRY-RUN] Backup existing $($dest.Label): $targetSkillDir -> $backupPath"
      Write-Host "[DRY-RUN] Replace with AlphaSkill from $SkillSource"
    } else {
      New-Item -ItemType Directory -Path $backupPath -Force | Out-Null
      Copy-Item -LiteralPath $targetSkillDir -Destination $backupPath -Recurse -Force
      Remove-Item -LiteralPath $targetSkillDir -Recurse -Force
    }
  }

  if ($DryRun) {
    Write-Host "[DRY-RUN] Copy skill: $SkillSource -> $targetSkillDir"
    Write-Host "[DRY-RUN] Copy scripts: $ScriptsSource -> $(Join-Path $targetSkillDir 'scripts')"
  } else {
    $savedBackupCopy = if (Test-Path -LiteralPath (Join-Path $BackupRoot (Join-Path $dest.Label (Split-Path -Leaf $targetSkillDir)))) {
      Join-Path $BackupRoot (Join-Path $dest.Label (Split-Path -Leaf $targetSkillDir))
    } else { $null }
    try {
      New-Item -ItemType Directory -Path $targetSkillDir -Force | Out-Null
      Copy-Item -Path (Join-Path $SkillSource '*') -Destination $targetSkillDir -Recurse -Force
      $destScripts = Join-Path $targetSkillDir 'scripts'
      New-Item -ItemType Directory -Path $destScripts -Force | Out-Null
      Copy-Item -Path (Join-Path $ScriptsSource '*') -Destination $destScripts -Recurse -Force
      $versionInfo = @{
        name = 'alphaskill'
        version = '1.0.0'
        installedAt = (Get-Date).ToUniversalTime().ToString('o')
        agent = $dest.Label
        mode = if ($Global) { 'global' } else { 'local' }
      } | ConvertTo-Json -Depth 3
      Set-Content -LiteralPath (Join-Path $targetSkillDir '.alphaskill-install.json') -Value $versionInfo -Encoding UTF8
      Write-Host "[OK] Installed $($dest.Label) -> $targetSkillDir"
    } catch {
      if ($savedBackupCopy -and (Test-Path -LiteralPath $savedBackupCopy)) {
        if (Test-Path -LiteralPath $targetSkillDir) { Remove-Item -LiteralPath $targetSkillDir -Recurse -Force }
        New-Item -ItemType Directory -Path (Split-Path -Parent $targetSkillDir) -Force | Out-Null
        Copy-Item -LiteralPath $savedBackupCopy -Destination $targetSkillDir -Recurse -Force
        Write-Warning "Restored backup of $($dest.Label) after install failure."
      }
      throw
    }
  }

  if ($Bootstrap -and $dest.BootstrapFile -and $dest.Snippet -and (Test-Path -LiteralPath $dest.Snippet)) {
    $bootstrapPath = Join-Path $BaseTarget $dest.BootstrapFile
    $snippetText = (Get-Content -LiteralPath $dest.Snippet -Raw -Encoding UTF8).Trim()
    if ($DryRun) {
      Write-Host "[DRY-RUN] Ensure AlphaSkill marker block in: $bootstrapPath"
    } else {
      if (Test-Path -LiteralPath $bootstrapPath) {
        $existing = Get-Content -LiteralPath $bootstrapPath -Raw -Encoding UTF8
        if ($existing -match '(?s)<!-- ALPHASKILL:START -->.*?<!-- ALPHASKILL:END -->') {
          # Use MatchEvaluator so literal '$' in snippetText is never interpreted as a regex substitution.
          $evaluator = [System.Text.RegularExpressions.MatchEvaluator]{ param($m) $snippetText }
          $updated = [regex]::Replace($existing, '(?s)<!-- ALPHASKILL:START -->.*?<!-- ALPHASKILL:END -->', $evaluator)
          Set-Content -LiteralPath $bootstrapPath -Value $updated -Encoding UTF8
        } else {
          Set-Content -LiteralPath $bootstrapPath -Value ($existing.TrimEnd() + "`r`n`r`n" + $snippetText + "`r`n") -Encoding UTF8
        }
      } else {
        Set-Content -LiteralPath $bootstrapPath -Value ($snippetText + "`r`n") -Encoding UTF8
      }
      Write-Host "[OK] Updated bootstrap markers in $bootstrapPath"
    }
  }
}

if (-not $DryRun -and -not $Global) {
  $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
  $verifyScript = Join-Path $ScriptsSource 'installation\verify-install.mjs'
  if ($nodeCmd -and (Test-Path -LiteralPath $verifyScript)) {
    & $nodeCmd.Source $verifyScript --target $BaseTarget --agent $Agent
    if ($LASTEXITCODE -ne 0) {
      throw "Installation validation failed (exit $LASTEXITCODE)."
    }
  }
}

Write-Host "AlphaSkill install complete. Optional external tools (Understand Anything, REA, Craft Anything, RTK, Headroom) were NOT automatically installed."
