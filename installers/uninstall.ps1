<#
.SYNOPSIS
  Safely uninstall AlphaSkill without removing unrelated user files.
#>
[CmdletBinding()]
param(
  [string]$TargetProject = (Get-Location).Path,
  [ValidateSet('all', 'antigravity', 'codex', 'claude-code', 'generic')]
  [string]$Agent = 'all',
  [switch]$Global,
  [switch]$RemoveRuntimeData,
  [switch]$DryRun
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$BaseTarget = if ($Global) { $HOME } else { (Resolve-Path -LiteralPath $TargetProject).Path }
$Targets = New-Object System.Collections.Generic.List[string]

if ($Agent -eq 'antigravity' -or $Agent -eq 'codex' -or $Agent -eq 'all') {
  if ($Global) {
    if ($Agent -eq 'antigravity' -or $Agent -eq 'all') { $Targets.Add((Join-Path $HOME '.gemini\config\skills\alphaskill')) }
    if ($Agent -eq 'codex' -or $Agent -eq 'all') { $Targets.Add((Join-Path $HOME '.agents\skills\alphaskill')) }
  } else {
    $Targets.Add((Join-Path $BaseTarget '.agents\skills\alphaskill'))
  }
}
if ($Agent -eq 'claude-code' -or $Agent -eq 'all') {
  $Targets.Add($(if ($Global) { Join-Path $HOME '.claude\skills\alphaskill' } else { Join-Path $BaseTarget '.claude\skills\alphaskill' }))
}
if ($Agent -eq 'generic') {
  $Targets.Add((Join-Path $BaseTarget '.alphaskill\skill'))
}

Write-Host "AlphaSkill Uninstaller (DryRun: $DryRun)"
foreach ($dir in $Targets) {
  if (Test-Path -LiteralPath $dir) {
    $manifest = Join-Path $dir 'SKILL.md'
    $isVerifiedAlphaSkill = $false
    if (Test-Path -LiteralPath $manifest) {
      $text = Get-Content -LiteralPath $manifest -Raw -Encoding UTF8
      if ($text -match 'name:\s*alphaskill') { $isVerifiedAlphaSkill = $true }
    }
    if (-not $isVerifiedAlphaSkill) {
      Write-Warning "Skipping $dir (missing SKILL.md or does not identify as alphaskill)."
      continue
    }
    if ($DryRun) {
      Write-Host "[DRY-RUN] Remove: $dir"
    } else {
      Remove-Item -LiteralPath $dir -Recurse -Force
      Write-Host "[OK] Removed: $dir"
    }
  } else {
    Write-Host "[SKIP] Not present: $dir"
  }
}

# Remove AlphaSkill marker blocks only (never delete user content in AGENTS.md / CLAUDE.md)
if (-not $Global) {
  foreach ($fileName in @('AGENTS.md', 'CLAUDE.md')) {
    $p = Join-Path $BaseTarget $fileName
    if (Test-Path -LiteralPath $p) {
      $existing = Get-Content -LiteralPath $p -Raw -Encoding UTF8
      if ($existing -match '(?s)<!-- ALPHASKILL:START -->.*?<!-- ALPHASKILL:END -->') {
        if ($DryRun) {
          Write-Host "[DRY-RUN] Strip AlphaSkill marker block from $p"
        } else {
          $cleaned = [regex]::Replace($existing, '(?s)\r?\n*<!-- ALPHASKILL:START -->.*?<!-- ALPHASKILL:END -->\r?\n*', "`r`n").Trim()
          if ($cleaned -eq '') {
            Remove-Item -LiteralPath $p -Force
          } else {
            Set-Content -LiteralPath $p -Value ($cleaned + "`r`n") -Encoding UTF8
          }
          Write-Host "[OK] Removed AlphaSkill marker block from $p"
        }
      }
    }
  }
}

if ($RemoveRuntimeData -and -not $Global) {
  $rt = Join-Path $BaseTarget '.alphaskill'
  if (Test-Path -LiteralPath $rt) {
    if ($DryRun) {
      Write-Host "[DRY-RUN] Remove runtime directory: $rt"
    } else {
      Remove-Item -LiteralPath $rt -Recurse -Force
      Write-Host "[OK] Removed runtime directory: $rt"
    }
  }
} else {
  Write-Host "Runtime data (.alphaskill/) preserved. Pass -RemoveRuntimeData to delete it."
}
