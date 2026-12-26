<#
.SYNOPSIS
  Update an existing AlphaSkill installation while preserving .alphaskill/ project/tasks data and creating a backup.
#>
[CmdletBinding()]
param(
  [string]$TargetProject = (Get-Location).Path,
  [ValidateSet('all', 'antigravity', 'codex', 'claude-code', 'generic')]
  [string]$Agent = 'all',
  [switch]$Global,
  [switch]$Bootstrap,
  [switch]$DryRun
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$InstallScript = Join-Path $ScriptDir 'install.ps1'

Write-Host "AlphaSkill Update (preserves .alphaskill/project and .alphaskill/tasks; creates timestamped backup)"
$params = @{
  TargetProject = $TargetProject
  Agent = $Agent
}
if ($Global) { $params.Global = $true }
if ($Bootstrap) { $params.Bootstrap = $true }
if ($DryRun) { $params.DryRun = $true }

& $InstallScript @params
