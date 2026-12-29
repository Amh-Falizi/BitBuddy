# Runs exported buddies in PowerShell, with a temporary home folder and profile.
#   node tests/export.js buddies
#   powershell -NoProfile -File tests/powershell.ps1 buddies
param([Parameter(Mandatory)][string]$Buddies, [string]$SharedHome)
$ErrorActionPreference = 'Stop'
$Buddies = (Resolve-Path -LiteralPath $Buddies).ProviderPath
$id = '11111111-2222-3333-4444-555555555555'
$esc = [string][char]27
$made = New-Object Collections.Generic.List[string]
function global:prompt { 'PS> ' }
$plainPrompt = "$function:prompt"

# Point the home folder and profile at a temporary folder, so the real ones are never touched.
function Use-Home {
    param([string]$Path)
    if (!$Path) {
        $Path = Join-Path ([IO.Path]::GetTempPath()) ('bitbuddy-test-' + [Guid]::NewGuid().ToString('N'))
        [void][IO.Directory]::CreateDirectory($Path)
        $made.Add($Path)
    }
    Set-Variable -Name HOME -Value $Path -Scope Global -Force
    $global:PROFILE = Join-Path $Path 'profile.ps1'
}
function Start-Buddy {
    param([string]$Name = 'cat')
    if (Test-Path Function:Stop-BitBuddy) { Stop-BitBuddy }
    . (Join-Path $Buddies "$Name.ps1") 6>$null
    [void](Show-Prompt)
}
function Add-Command {
    param([string]$Line = 'x', [string]$Status = 'Completed', [int]$Seconds = 0)
    $now = Get-Date
    Add-History -InputObject ([pscustomobject]@{ CommandLine = $Line; ExecutionStatus = $Status; StartExecutionTime = $now.AddSeconds(-$Seconds); EndExecutionTime = $now })
}
function Show-Prompt {
    param([switch]$Failed)
    if ($Failed) { Write-Error 'expected' -ErrorAction SilentlyContinue }
    (prompt 6>&1 | ForEach-Object {
        if ($_ -is [Management.Automation.InformationRecord]) { "$($_.MessageData)" + $(if (!$_.MessageData.NoNewLine) { "`n" }) } else { "$_" }
    }) -join ''
}
# What the buddy says, from its bubble or from the one-line version that small windows get.
function Read-Line {
    param([string]$Output)
    $text = $Output -replace "$esc\[[0-9;]*[A-Za-z]", ''
    Assert ($text -match 'Lv\.') "the buddy is missing: $text"
    $side = [string][char]0x2502
    $said = @($text -split "`r?`n" | Where-Object { $_ -match "$side(.*?)($side|$([char]0x251C))" } | ForEach-Object { $matches[1].Trim() }) -join ' '
    if (!$said -and $text -match ' > (.*?)  \[Lv\.') { $said = $matches[1] }
    $said
}
function Get-Speech { param([switch]$Failed) (Read-Line (Show-Prompt -Failed:$Failed)) -replace ' ?Achievements?:.*', '' }
function Assert { param([bool]$Ok, [string]$Message) if (!$Ok) { throw $Message } }
function Get-Steps { [int]([IO.File]::ReadAllText((Join-Path $HOME ".bitbuddy/$id.txt")).Split(':')[3]) }

# One of several windows that share a home folder.
if ($SharedHome) {
    Use-Home $SharedHome
    Start-Buddy
    foreach ($i in 1..25) { Add-Command; [void](Show-Prompt) }
    for ($i = 0; $i -lt 20 -and $global:BitBuddySessionV3.UnsavedSteps -gt 0; $i++) { [void](Show-Prompt) }
    exit 0
}

$lines = [IO.File]::ReadAllText((Join-Path $Buddies 'lines.json'), [Text.Encoding]::UTF8) | ConvertFrom-Json
$tests = [ordered]@{
    'scripts parse' = {
        foreach ($file in Get-ChildItem $Buddies -Filter *.ps1) {
            $problems = $null; $tokens = $null
            [void][Management.Automation.Language.Parser]::ParseFile($file.FullName, [ref]$tokens, [ref]$problems)
            Assert (!$problems) "$($file.Name): $problems"
        }
    }
    'every buddy draws' = {
        foreach ($file in Get-ChildItem $Buddies -Filter all-*.ps1) {
            Start-Buddy $file.BaseName
            Add-Command -Status Failed
            Assert ([bool](Get-Speech)) "$($file.Name) said nothing about an error"
        }
    }
    'reactions' = {
        Start-Buddy
        foreach ($case in @(2, 'x', 'Failed', 0), @(3, 'x', 'Completed', 9), @(5, 'git commit -m "a b"', 'Completed', 0), @(6, 'pytest', 'Completed', 0), @(7, 'pytest', 'Completed', 0)) {
            $kind, $line, $status, $seconds = $case
            $last = $null
            foreach ($i in 1..5) {
                Add-Command $line $status $seconds
                $said = Get-Speech -Failed:($kind -eq 7)
                Assert ($lines[$kind] -ccontains $said) "reaction ${kind}: '$said'"
                Assert ($said -cne $last) "reaction ${kind}: said '$said' twice in a row"
                $last = $said
            }
        }
    }
    'quiet successes' = {
        Start-Buddy
        Add-Command -Status Failed
        [void](Show-Prompt)
        $spoke = 0
        foreach ($i in 1..90) {
            Add-Command
            $shown = Show-Prompt
            $said = (Read-Line $shown) -replace ' ?Achievements?:.*', ''
            # Each step of a move goes back up to the top of the buddy.
            Assert ($said -or [regex]::Matches($shown, "$esc\[\d+A").Count -le 1) 'the prompt waited for a quiet buddy'
            if ($i % 3 -eq 0) { Assert ($lines[4] -ccontains $said) "streak: '$said'" }
            else {
                Assert (!$said -or $lines[1] -ccontains $said) "success: '$said'"
                Assert ($i -ne 1 -or $said) 'the first success should get a line'
                if ($said) { $spoke++ }
            }
            Assert ((Get-Speech) -ceq $said) 'pressing Enter changed the line'
        }
        Assert ($spoke -ge 5 -and $spoke -le 42) "spoke $spoke times in 60"
    }
    'names are only text' = {
        Start-Buddy 'name'
        Add-Command -Status Failed
        Assert ((Show-Prompt).Contains('$(touch BAD)`''"\;&')) 'the name changed'
    }
    'care and progress' = {
        Start-Buddy
        foreach ($case in @('Feed', 'Yum! +8 XP'), @('Pet', 'More of that, please! <3 +5 XP'), @('Play', 'Again, again! +15 XP')) {
            Invoke-BuddyCare $case[0]
            $said = Get-Speech
            Assert ($said -ceq $case[1]) "$($case[0]): '$said'"
        }
        $code = (Get-BuddyProgress).Split(':')
        Assert ($code.Count -eq 16 -and $code[0] -eq 'BB9' -and $code[1] -eq $id) "$code"
        Assert (($code[3..4 + 9..11] -join ' ') -eq '3 28 1 1 1') "$code"
    }
    'windows share progress' = {
        $shell = (Get-Process -Id $PID).Path
        $arguments = '-NoProfile -ExecutionPolicy Bypass -File "{0}" "{1}" -SharedHome "{2}"' -f $PSCommandPath, $Buddies, $HOME
        $windows = foreach ($i in 1..4) {
            $start = New-Object Diagnostics.ProcessStartInfo $shell, $arguments
            $start.UseShellExecute = $false
            $window = [Diagnostics.Process]::Start($start)
            [void]$window.Handle
            $window
        }
        foreach ($window in $windows) {
            if (!$window.WaitForExit(180000)) { $window.Kill(); throw 'a window did not finish' }
            Assert ($window.ExitCode -eq 0) 'a window failed'
        }
        Assert ((Get-Steps) -eq 100) "counted $(Get-Steps) of 100 commands"
    }
    'damaged progress' = {
        Start-Buddy
        Add-Command; [void](Show-Prompt)
        $file = Join-Path $HOME ".bitbuddy/$id.txt"
        [IO.File]::WriteAllText($file, 'BB8:garbage')
        Add-Command; [void](Show-Prompt)
        Assert ((Get-Steps) -eq 2) "counted $(Get-Steps) of 2 commands"
        Assert ([IO.File]::ReadAllText("$file.damaged") -eq 'BB8:garbage') 'no copy of the damaged file'
    }
    'install and uninstall' = {
        Assert ([IO.Path]::GetFileName((Split-Path $PROFILE)).StartsWith('bitbuddy-test-')) 'this is a real profile'
        $utf8 = [Text.Encoding]::UTF8.GetBytes("# hi`n`$a = '" + [char]0xE9 + "'`n")
        $utf16 = [byte[]](255, 254) + [Text.Encoding]::Unicode.GetBytes("`$a = 1`r`n")
        foreach ($bytes in $null, $utf8, $utf16) {
            [IO.File]::Delete($PROFILE)
            if ($bytes) { [IO.File]::WriteAllBytes($PROFILE, $bytes) }
            Start-Buddy
            Install-BitBuddy
            $said = Get-Speech
            if ($said -like 'Not installed. Your PowerShell policy*') { return 'skipped: this computer blocks profile scripts' }
            Assert ($said -like 'Installed.*') $said
            Install-BitBuddy
            Assert ((Get-Speech) -like 'Updated.*') 'installed twice'
            Stop-BitBuddy
            . $PROFILE
            Assert (Test-Path Function:Stop-BitBuddy) 'the profile did not start the buddy'
            [void](Show-Prompt)
            Uninstall-BitBuddy
            Assert ((Get-Speech) -like 'Uninstalled.*') 'not uninstalled'
            $left = if ([IO.File]::Exists($PROFILE)) { [Convert]::ToBase64String([IO.File]::ReadAllBytes($PROFILE)) }
            $before = if ($bytes) { [Convert]::ToBase64String($bytes) }
            Assert ($left -ceq $before) 'the profile changed'
            Assert (![IO.File]::Exists((Join-Path $HOME '.bitbuddy/BitBuddy.ps1'))) 'the script was left behind'
            # The README's way to delete the progress as well.
            Stop-BitBuddy
            Assert ([IO.Path]::GetFileName($HOME).StartsWith('bitbuddy-test-')) 'this is a real home folder'
            Remove-Item "$HOME/.bitbuddy" -Recurse
            Assert (![IO.Directory]::Exists((Join-Path $HOME '.bitbuddy'))) 'the progress was left behind'
        }
    }
    'stopping leaves nothing behind' = {
        Start-Buddy
        Stop-BitBuddy
        Assert ("$function:prompt" -ceq $plainPrompt) 'the prompt was not restored'
        Assert (!(Test-Path Variable:global:BitBuddySessionV3)) 'a variable was left behind'
        $left = Get-Command -CommandType Function | Where-Object { $_.Name -match 'BitBuddy|BuddyCare|BuddyProgress' }
        Assert (!$left) "left behind: $left"
    }
}

"PowerShell $($PSVersionTable.PSVersion)"
$realHome = $HOME; $realProfile = $PROFILE
$failed = 0
foreach ($name in $tests.Keys) {
    $clock = [Diagnostics.Stopwatch]::StartNew()
    try {
        Use-Home
        $note = & $tests[$name]
        'ok    {0} ({1:0.0}s) {2}' -f $name, $clock.Elapsed.TotalSeconds, $note
    } catch {
        $failed++
        "FAIL  $name`n$_`n$($_.ScriptStackTrace)"
    }
    if (Test-Path Function:Stop-BitBuddy) { Stop-BitBuddy }
}
Set-Variable -Name HOME -Value $realHome -Scope Global -Force
$global:PROFILE = $realProfile
foreach ($path in $made) { Remove-Item -LiteralPath $path -Recurse -Force -ErrorAction SilentlyContinue }
"$($tests.Count - $failed) passed, $failed failed"
exit [int]($failed -gt 0)
