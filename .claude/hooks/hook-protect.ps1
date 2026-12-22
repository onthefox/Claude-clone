# .claude/hooks/hook-protect.ps1
# Blocks Stop and TaskCompleted events until all dependencies are complete.
# Exit code 2 = block the action (Claude Code docs)

$ErrorActionPreference = "Stop"

# Read project dir from environment
$projectDir = $env:CLAUDE_PROJECT_DIR
if (-not $projectDir) { $projectDir = $PWD.Path }

$depFile = Join-Path $projectDir "open_dependencies.json"
$lockFile = Join-Path $projectDir "session_context.md"
$hookEventName = $env:HOOK_EVENT_NAME

# Check if hook is active (session_context.md must exist)
if (-not (Test-Path $lockFile)) {
    $result = @{
        hookSpecificOutput = @{
            hookEventName = $hookEventName
            permissionDecision = "allow"
            permissionDecisionReason = "Hook not active - no session_context.md"
        }
    }
    $result | ConvertTo-Json -Compress
    exit 0
}

# Check if dependencies file exists
if (-not (Test-Path $depFile)) {
    $result = @{
        hookSpecificOutput = @{
            hookEventName = $hookEventName
            permissionDecision = "allow"
            permissionDecisionReason = "No dependencies file found"
        }
    }
    $result | ConvertTo-Json -Compress
    exit 0
}

# Parse JSON and check dependencies
try {
    $jsonContent = Get-Content $depFile -Raw
    $deps = $jsonContent | ConvertFrom-Json
    
    $locked = $deps.locked
    $canStop = $deps.can_stop
    
    if ($locked -and -not $canStop) {
        $pending = @($deps.dependencies | Where-Object { $_.status -eq 'pending' })
        
        if ($pending.Count -gt 0) {
            $msg = "Session locked: $($pending.Count) dependency(ies) pending. Must complete before stopping."
            $result = @{
                hookSpecificOutput = @{
                    hookEventName = $hookEventName
                    permissionDecision = "deny"
                    permissionDecisionReason = $msg
                }
            }
            $result | ConvertTo-Json -Compress
            exit 2  # BLOCK the action
        } else {
            $result = @{
                hookSpecificOutput = @{
                    hookEventName = $hookEventName
                    permissionDecision = "allow"
                    permissionDecisionReason = "All dependencies complete"
                }
            }
            $result | ConvertTo-Json -Compress
            exit 0
        }
    } else {
        $result = @{
            hookSpecificOutput = @{
                hookEventName = $hookEventName
                permissionDecision = "allow"
                permissionDecisionReason = "Session not locked"
            }
        }
        $result | ConvertTo-Json -Compress
        exit 0
    }
} catch {
    # If JSON parsing fails, allow through (don't break the session)
    $result = @{
        hookSpecificOutput = @{
            hookEventName = $hookEventName
            permissionDecision = "allow"
            permissionDecisionReason = "Failed to parse dependencies: $_"
        }
    }
    $result | ConvertTo-Json -Compress
    exit 0
}
