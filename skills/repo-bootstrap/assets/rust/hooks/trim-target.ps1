# SessionStart hook: keeps target/ under a size budget. It runs at session start, so it
# never lands in the middle of a build. Budget: $env:TARGET_LIMIT_MB, default __LIMIT_MB__.
#
# Gentlest first, stopping as soon as target/ is under the budget:
#   1. cargo sweep --installed   artifacts of toolchains no longer installed
#   2. cargo sweep --time 14     artifacts unused for 14 days
#   3. cargo sweep --maxsize     oldest artifacts, down to 80% of the budget
#   4. cargo clean               last resort, only when target/ is inside this repo: a shared
#                                target-dir also holds other projects' builds
# Steps 1-3 need cargo-sweep (`cargo install cargo-sweep`). Always exits 0: a failed trim
# must not block the session. What it prints is shown to Claude.

$ErrorActionPreference = 'SilentlyContinue'
$root = if ($env:CLAUDE_PROJECT_DIR) { $env:CLAUDE_PROJECT_DIR } else { Split-Path (Split-Path $PSScriptRoot) }
Set-Location $root
# Ask cargo: CARGO_TARGET_DIR or `build.target-dir` can put target/ somewhere else.
$target = (cargo metadata --no-deps --offline --format-version 1 2>$null | ConvertFrom-Json).target_directory
if (-not $target) { $target = Join-Path $root 'target' }
if (-not (Test-Path $target)) { exit 0 }
$target = [IO.Path]::GetFullPath($target)
$repo = [IO.Path]::GetFullPath($root).TrimEnd('\', '/') + [IO.Path]::DirectorySeparatorChar
$shared = -not $target.StartsWith($repo, [StringComparison]::OrdinalIgnoreCase)

$limitMb = __LIMIT_MB__
if ($env:TARGET_LIMIT_MB -match '^\d+$') { $limitMb = [int]$env:TARGET_LIMIT_MB }

# Sum of file sizes. Cargo hard-links some outputs, so this can count a file twice and
# overstate the size a little; that errs on the side of trimming.
function Get-TargetMb {
    $sum = (Get-ChildItem $target -Recurse -File -Force | Measure-Object Length -Sum).Sum
    [int][math]::Round($sum / 1MB)
}

$before = Get-TargetMb
if ($before -le $limitMb) { exit 0 }

$size = $before
$steps = @()
if (Get-Command cargo-sweep -ErrorAction SilentlyContinue) {
    foreach ($a in @(@('--installed'), @('--time', '14'), @('--maxsize', "$([int]($limitMb * 0.8))MB"))) {
        if ($size -le $limitMb) { break }
        & cargo sweep @a $root *> $null
        $size = Get-TargetMb
        $steps += "cargo sweep $($a -join ' ')"
    }
}
if ($size -gt $limitMb -and -not $shared) {
    & cargo clean *> $null
    $size = if (Test-Path $target) { Get-TargetMb } else { 0 }
    $steps += 'cargo clean'
}

if (-not $steps) {
    "$target is shared and holds $before MB, over the $limitMb MB budget, but cargo-sweep is not installed: nothing trimmed. Run: cargo install cargo-sweep"
    exit 0
}
"$target was $before MB, over the $limitMb MB budget: ran $($steps -join ', then '); now $size MB. The next build may take longer."
exit 0
