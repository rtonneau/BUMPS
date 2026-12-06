# PostToolUse hook (Edit|Write|MultiEdit): runs rustfmt on the .rs file Claude just edited,
# so formatting never needs its own turn. Reads the hook JSON on stdin. Never fails the
# tool call: a file that doesn't parse yet is left alone.

$ErrorActionPreference = 'SilentlyContinue'
$hook = [Console]::In.ReadToEnd() | ConvertFrom-Json
$file = $hook.tool_input.file_path
if ($file -and $file.EndsWith('.rs') -and (Test-Path $file)) {
    & rustfmt --edition __EDITION__ $file *> $null
}
exit 0
