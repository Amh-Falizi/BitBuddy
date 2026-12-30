& {
    # Made with BitBuddy. Copyright (c) 2026 Amh-Falizi. MIT License: https://github.com/Amh-Falizi/BitBuddy
    $data = @('${strings.join("','")}') | ForEach-Object {
        [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($_))
    }
    if ((Test-Path Variable:global:BitBuddySessionV3) -and $global:BitBuddySessionV3 -is [hashtable] -and @(3, 4) -contains $global:BitBuddySessionV3['BitBuddyVersion']) {
        Stop-BitBuddy
    }
    if ((Test-Path Function:Stop-BitBuddy) -or (Test-Path Function:Invoke-BuddyCare) -or (Test-Path Function:Get-BuddyProgress) -or (Test-Path Function:Install-BitBuddy) -or (Test-Path Function:Uninstall-BitBuddy) -or (Test-Path Variable:global:BitBuddySessionV3)) {
        throw 'A BitBuddy session name is already in use.'
    }
    $tracks = @{}
${promptTracks(encoded)}
    $global:BitBuddySessionV3 = @{
        Tracks = $tracks
        BitBuddyVersion = 4
        Original = $function:prompt
        Name = $data[0]
        NameWidth = ${textWidth(name)}
        Poses = $data[1..9]
        # Each reaction has its own run of messages, listed as a start and a count.
        Messages = $data[10..($data.Count - 1)]
        Says = @(${lineStarts(messages).join(',')})
        Choices = @(${messages.map(lines=>lines.length).join(',')})
        Said = @(-1) * ${messages.length}
        Saying = ''
        Dice = New-Object Random
        Streak = 0
        LastId = $null
        Reaction = 0
        Started = $false
        BuddyId = '${progressId}'
        Source = $MyInvocation.MyCommand.ScriptBlock.ToString()
        Folder = Join-Path $HOME '.bitbuddy'
        File = Join-Path (Join-Path $HOME '.bitbuddy') '${progressId}.txt'
        Lock = New-Object Threading.Mutex($false, 'BitBuddy-${progressId}')
        Ledger = [Guid]::NewGuid().ToString('N')
        Imported = @{ ${imported} }
        BaseXP = ${Number(progress.xp)}
        Steps = [long]0
        Earned = [long]0
        UnsavedSteps = [long]0
        UnsavedXP = [long]0
        Energy = ${Number(progress.energy)}
        Happiness = ${Number(progress.happiness)}
        Updated = [long]${Number(progress.updated)}
        Active = [long]${Number(progress.cared)||0}
        CareMessage = ''
        Previous = [long]0
        Greeted = $false
        TestsFailed = $false
        # Totals: ${countKeys.join(', ')}
        CountsFile = Join-Path (Join-Path $HOME '.bitbuddy') '${progressId}.counts.txt'
        Counts = [long[]]@(${countKeys.map(()=>0).join(',')})
        UnsavedCounts = [long[]]@(${countKeys.map(()=>0).join(',')})
        BaseCounts = [long[]]@(${validCounts(progress.counts).join(',')})
        ImportedCounts = @{ ${importedCounts} }
        NewBadges = @()
        Badges = @(
            ${terminalBadges}
        )
    }

    # Read the shared progress file. The most recently active side decides energy and joy.
    $global:BitBuddySessionV3.Load = {
        $buddy = $global:BitBuddySessionV3
        if (![IO.File]::Exists($buddy.File)) { return }
        $line = [IO.File]::ReadAllText($buddy.File).Trim()
        if ($line -cnotmatch ('^BB8:' + $buddy.BuddyId + ':[a-f0-9]{32}(:[0-9]{1,15}){6}$')) {
            [IO.File]::Copy($buddy.File, $buddy.File + '.damaged', $true)
            [IO.File]::Delete($buddy.File)
            $buddy.UnsavedSteps = $buddy.Steps
            $buddy.UnsavedXP = $buddy.Earned
            return
        }
        $part = $line.Split(':')
        $buddy.Ledger = $part[2]
        $buddy.Steps = [long]$part[3] + $buddy.UnsavedSteps
        $buddy.Earned = [long]$part[4] + $buddy.UnsavedXP
        # Totals live in their own file, so older BitBuddy scripts can still read the main one.
        if ([IO.File]::Exists($buddy.CountsFile)) {
            $line = [IO.File]::ReadAllText($buddy.CountsFile).Trim()
            if ($line -cmatch ('^' + $buddy.Ledger + '(:[0-9]{1,15}){${countKeys.length}}$')) {
                $saved = $line.Split(':')
                for ($i = 0; $i -lt $buddy.Counts.Length; $i++) {
                    $value = [long]$saved[$i + 1]
                    $buddy.Counts[$i] = if ($i -eq ${countKeys.indexOf('streak')}) { [Math]::Max($value, $buddy.UnsavedCounts[$i]) } else { $value + $buddy.UnsavedCounts[$i] }
                }
            }
        }
        if ([long]$part[8] -ge $buddy.Active) {
            $buddy.Energy = [Math]::Min(100, [int]$part[5])
            $buddy.Happiness = [Math]::Min(100, [int]$part[6])
            $buddy.Updated = [long]$part[7]
            $buddy.Active = [long]$part[8]
        }
    }

    $global:BitBuddySessionV3.Code = {
        $buddy = $global:BitBuddySessionV3
        'BB8', $buddy.BuddyId, $buddy.Ledger, $buddy.Steps, $buddy.Earned, $buddy.Energy, $buddy.Happiness, $buddy.Updated, $buddy.Active -join ':'
    }

    # List the achievements reached so far, counting progress already imported into the app once.
    $global:BitBuddySessionV3.Reached = {
        $buddy = $global:BitBuddySessionV3
        $imported = $buddy.ImportedCounts[$buddy.Ledger]
        foreach ($badge in $buddy.Badges) {
            $key = $badge.Key
            $total = $buddy.BaseCounts[$key] + $buddy.Counts[$key]
            if ($imported) { $total -= $imported[$key] }
            if ($key -eq ${countKeys.indexOf('streak')}) { $total = [Math]::Max($buddy.BaseCounts[$key], $buddy.Counts[$key]) }
            if ($badge.Earned -or $total -ge $badge.Goal) { $badge.Name }
        }
    }

    # Load, rest, apply one change and save, while other PowerShell windows wait their turn.
    $global:BitBuddySessionV3.Change = {
        param([int]$Steps, [int]$Reward, [int]$EnergyChange, [int]$JoyChange, [bool]$Care, [long[]]$Add)
        $buddy = $global:BitBuddySessionV3
        $locked = $false
        $result = 'ok'
        $buddy.NewBadges = @()
        try {
            try { $locked = $buddy.Lock.WaitOne(250) } catch [Threading.AbandonedMutexException] { $locked = $true }
            if ($locked) { try { & $buddy.Load } catch { } }
            $now = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
            $periods = [long][Math]::Floor(($now - $buddy.Updated) / 600000)
            if ($periods -gt 0) {
                $buddy.Energy = [int][Math]::Min(100, $buddy.Energy + 5 * $periods)
                $buddy.Happiness = [int][Math]::Max([Math]::Min(20, $buddy.Happiness), $buddy.Happiness - $periods)
                $buddy.Updated += $periods * 600000
            }
            if ($Care -and $buddy.Energy + $EnergyChange -lt 0) { return 'tired' }
            $nextEnergy = [Math]::Max(0, [Math]::Min(100, $buddy.Energy + $EnergyChange))
            $nextJoy = [Math]::Max(0, [Math]::Min(100, $buddy.Happiness + $JoyChange))
            if ($Care -and $nextEnergy -eq $buddy.Energy -and $nextJoy -eq $buddy.Happiness) { return 'full' }
            if ($Steps -gt 0) {
                $buddy.Previous = $buddy.Active
                $buddy.Energy = $nextEnergy
                $buddy.Happiness = $nextJoy
                $buddy.Active = $now
                $buddy.Steps += $Steps
                $buddy.Earned += $Reward
                $buddy.UnsavedSteps += $Steps
                $buddy.UnsavedXP += $Reward
                if ($Add) {
                    $before = @(& $buddy.Reached)
                    for ($i = 0; $i -lt $buddy.Counts.Length; $i++) {
                        if ($i -eq ${countKeys.indexOf('streak')}) {
                            $buddy.Counts[$i] = [Math]::Max($buddy.Counts[$i], $Add[$i])
                            $buddy.UnsavedCounts[$i] = [Math]::Max($buddy.UnsavedCounts[$i], $Add[$i])
                        } else {
                            $buddy.Counts[$i] += $Add[$i]
                            $buddy.UnsavedCounts[$i] += $Add[$i]
                        }
                    }
                    $buddy.NewBadges = @(& $buddy.Reached | Where-Object { $before -notcontains $_ })
                }
            }
            if ($locked -and $buddy.UnsavedSteps -gt 0) {
                try {
                    [void][IO.Directory]::CreateDirectory($buddy.Folder)
                    $draft = $buddy.File + '.new'
                    [IO.File]::WriteAllText($draft, (& $buddy.Code))
                    [IO.File]::WriteAllText($buddy.CountsFile, ((@($buddy.Ledger) + $buddy.Counts) -join ':'))
                    if ([IO.File]::Exists($buddy.File)) {
                        [IO.File]::Replace($draft, $buddy.File, [NullString]::Value)
                    } else {
                        [IO.File]::Move($draft, $buddy.File)
                    }
                    $buddy.UnsavedSteps = [long]0
                    $buddy.UnsavedXP = [long]0
                    [Array]::Clear($buddy.UnsavedCounts, 0, $buddy.UnsavedCounts.Length)
                } catch { }
            }
            $result
        } finally {
            if ($locked) { $buddy.Lock.ReleaseMutex() }
        }
    }

    # Name the kind of command that ran. Quoted text and function definitions do not count.
    $global:BitBuddySessionV3.Classify = {
        param([string]$Line, [bool]$Passed)
        if (!$Line -or $Line.Length -gt 4000) { return '' }
        $problems = $null
        $tokens = $null
        $tree = [Management.Automation.Language.Parser]::ParseInput($Line, [ref]$tokens, [ref]$problems)
        if (!$tree.EndBlock -or $tree.EndBlock.Statements.Count -eq 0) { return '' }
        $describe = {
            param($Branch)
            foreach ($command in $Branch.FindAll({ param($node) $node -is [Management.Automation.Language.CommandAst] }, $false)) {
                $name = $command.GetCommandName()
                if (!$name) { continue }
                $words = @([IO.Path]::GetFileName($name) -replace '[.](exe|cmd|bat|ps1)$', '')
                $command.CommandElements | Select-Object -Skip 1 | ForEach-Object { $words += $_.Extent.Text.Trim([char[]](34, 39)) -replace '[ ]', '_' }
                $words -join ' '
            }
        }
        $skip = ' (--help|-h|--version|--dry-run)( |$)'
        if ($Passed) {
            foreach ($text in @(& $describe $tree)) {
                if ($text -match '^git (-[^ ]+ ([^- ][^ ]* )?)*?commit( |$)' -and $text -notmatch $skip) { return 'commit' }
            }
        }
        # Only the last statement's result is known, so earlier test runs are ignored.
        $final = $tree.EndBlock.Statements[$tree.EndBlock.Statements.Count - 1]
        if ($final.Extent.Text.Contains('||')) { return '' }
        $commands = @(& $describe $final)
        $runner = '^((uv|poetry|pipenv) run |npx |pnpx |bunx )?'
        $tests = @(
            ($runner + '(pytest|py[.]test|jest|vitest|mocha|ctest|rspec|phpunit|tox)( |$)'),
            ($runner + '(python[0-9.]*|py)( -[0-9.]+)? -m (pytest|unittest)( |$)'),
            '^(npm|pnpm|yarn|bun) (t|test|(run|run-script) test[^ ]*)( |$)',
            '^(dotnet|cargo|go|deno|swift|flutter|mix|make) test( |$)',
            '^cargo nextest run( |$)',
            '^(gradle|gradlew|mvn|mvnw) (.* )?test( |$)',
            '^node (.* )?--test( |$)'
        ) -join '|'
        for ($i = 0; $i -lt $commands.Count; $i++) {
            if ($commands[$i] -notmatch $tests -or $commands[$i] -match $skip) { continue }
            if ($Passed) { return 'passed' }
            if ($i -eq $commands.Count - 1) { return 'failed' }
        }
        ''
    }

    function global:Stop-BitBuddy {
        $function:global:prompt = $global:BitBuddySessionV3.Original
        $typing = $global:BitBuddySessionV3.Typing
        if ($typing -and "$function:PSConsoleHostReadLine" -ceq "$($typing.New)") { $function:global:PSConsoleHostReadLine = $typing.Old }
        $global:BitBuddySessionV3.Lock.Dispose()
        Remove-Variable -Name BitBuddySessionV3 -Scope Global
        Remove-Item Function:Invoke-BuddyCare, Function:Get-BuddyProgress, Function:Install-BitBuddy, Function:Uninstall-BitBuddy
        Remove-Item Function:Stop-BitBuddy
    }

    $global:BitBuddySessionV3.BadgeText = {
        $names = $global:BitBuddySessionV3.NewBadges
        if ($names) { ' Achievement: ' + ($names -join ', ') + '! +' + (${badgeXP} * $names.Count) + ' XP when you import.' }
    }

    function global:Get-BuddyProgress {
        $buddy = $global:BitBuddySessionV3
        [void](& $buddy.Change 0 0 0 0 $false)
        $buddy.CareMessage = 'Paste this code into Import XP in BitBuddy.'
        ((& $buddy.Code) -replace '^BB8', 'BB9') + ':' + ($buddy.Counts -join ':')
    }

    function global:Invoke-BuddyCare {
        param([Parameter(Mandatory)][ValidateSet('Feed','Pet','Play')][string]$Action)
        $buddy = $global:BitBuddySessionV3
        switch ($Action) {
            'Feed' { $energy = 25; $joy = 4; $reward = 8; $reply = 'Yum!' }
            'Pet'  { $energy = 0; $joy = 15; $reward = 5; $reply = 'More of that, please! <3' }
            'Play' { $energy = -20; $joy = 20; $reward = 15; $reply = 'Again, again!' }
        }
        $add = [long[]]@(${countKeys.map(()=>0).join(',')})
        $add[@('Feed', 'Pet', 'Play').IndexOf([Globalization.CultureInfo]::InvariantCulture.TextInfo.ToTitleCase($Action.ToLowerInvariant()))] = 1
        $buddy.CareMessage = switch (& $buddy.Change 1 $reward $energy $joy $true $add) {
            'tired' { 'Feed me to play again.' }
            'full' { 'All topped up!' }
            default { "$reply +$reward XP" }
        }
        $buddy.CareMessage += & $buddy.BadgeText
    }

    # Handle the profile as raw bytes so its own text and encoding never change.
    $global:BitBuddySessionV3.EditProfile = {
        param([bool]$Add)
        $raw = [Text.Encoding]::GetEncoding(28591)
        $path = [string]$PROFILE
        $text = ''
        if ([IO.File]::Exists($path)) { $text = $raw.GetString([IO.File]::ReadAllBytes($path)) }
        $encoding = [Text.Encoding]::ASCII
        if ($text.StartsWith($raw.GetString([byte[]](255, 254)), 'Ordinal')) { $encoding = [Text.Encoding]::Unicode }
        if ($text.StartsWith($raw.GetString([byte[]](254, 255)), 'Ordinal')) { $encoding = [Text.Encoding]::BigEndianUnicode }
        $newLine = [string][char]13 + [char]10
        $first = $raw.GetString($encoding.GetBytes($newLine + '# >>> BitBuddy >>>'))
        $last = $raw.GetString($encoding.GetBytes('# <<< BitBuddy <<<' + $newLine))
        $start = $text.IndexOf($first, [StringComparison]::Ordinal)
        $end = -1
        if ($start -ge 0) { $end = $text.IndexOf($last, $start, [StringComparison]::Ordinal) }
        if ($Add) {
            if ($start -ge 0) { return $false }
            $body = $newLine + '$bitBuddy = Join-Path $HOME ''.bitbuddy/BitBuddy.ps1''; if (Test-Path -LiteralPath $bitBuddy) { . $bitBuddy }' + $newLine
            $text += $first + $raw.GetString($encoding.GetBytes($body)) + $last
            [void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($path))
        } else {
            if ($end -lt 0) { return $false }
            $text = $text.Remove($start, $end + $last.Length - $start)
        }
        if ($text) { [IO.File]::WriteAllBytes($path, $raw.GetBytes($text)) } else { [IO.File]::Delete($path) }
        $true
    }

    function global:Install-BitBuddy {
        $buddy = $global:BitBuddySessionV3
        # New windows ignore this window's own policy, so check the lasting ones.
        $policy = Get-ExecutionPolicy -List | Where-Object { $_.Scope -ne 'Process' -and $_.ExecutionPolicy -ne 'Undefined' } | Select-Object -First 1 -ExpandProperty ExecutionPolicy
        if (!$policy) { $policy = 'Restricted' }
        if (@('Restricted', 'AllSigned') -contains [string]$policy -and $env:OS -eq 'Windows_NT') {
            $buddy.CareMessage = "Not installed. Your PowerShell policy ($policy) stops profile scripts from running."
            return
        }
        [void][IO.Directory]::CreateDirectory($buddy.Folder)
        [IO.File]::WriteAllText((Join-Path $buddy.Folder 'BitBuddy.ps1'), '& {' + $buddy.Source + '}')
        if (& $buddy.EditProfile $true) {
            $buddy.CareMessage = 'Installed. I will be here in every new PowerShell window.'
        } else {
            $buddy.CareMessage = 'Updated. New PowerShell windows will use this version.'
        }
    }

    function global:Uninstall-BitBuddy {
        $buddy = $global:BitBuddySessionV3
        $removed = & $buddy.EditProfile $false
        [IO.File]::Delete((Join-Path $buddy.Folder 'BitBuddy.ps1'))
        $buddy.CareMessage = if ($removed) { 'Uninstalled. Your progress is still saved.' } else { 'I was not installed in this profile.' }
    }

    # Choose what to say, never the same line twice in a row. After the first one, most plain successes
    # pass quietly.
    $global:BitBuddySessionV3.Pick = {
        $buddy = $global:BitBuddySessionV3
        $kind = $buddy.Reaction
        $last = $buddy.Said[$kind]
        $buddy.Saying = ''
        if ($kind -eq 1 -and $last -ge 0 -and !$buddy.NewBadges -and $buddy.Dice.Next(3) -ne 0) { return }
        if ($last -ge 0 -and $buddy.Choices[$kind] -gt 1) {
            $pick = $buddy.Dice.Next($buddy.Choices[$kind] - 1)
            if ($pick -ge $last) { $pick++ }
        } else {
            $pick = $buddy.Dice.Next($buddy.Choices[$kind])
        }
        $buddy.Said[$kind] = $pick
        $buddy.Saying = $buddy.Messages[$buddy.Says[$kind] + $pick]
    }

    # Only one buddy stays on screen: the old one goes when a line is entered. Looks for it on the
    # screen, and changes nothing if it is not there, as after clearing or resizing the window.
    $global:BitBuddySessionV3.Clear = {
        $buddy = $global:BitBuddySessionV3
        $rows = $buddy.Above
        $buddy.Above = 0
        $raw = $Host.UI.RawUI
        $width = $raw.BufferSize.Width
        if (!$rows -or $buddy.Across -ne $width) { return }
        $cursor = $raw.CursorPosition.Y
        for ($y = $cursor - 1; $y -ge $raw.WindowPosition.Y + $rows - 1; $y--) {
            $cells = $raw.GetBufferContents((New-Object Management.Automation.Host.Rectangle 0, $y, ($width - 1), $y))
            if (!(-join $(foreach ($cell in $cells) { $cell.Character })).Contains($buddy.Mark)) { continue }
            $below = $cursor - $y - 1
            $esc = [string][char]27
            $down = if ($below) { "$esc[" + $below + 'B' } else { '' }
            Write-Host -NoNewline ("$esc[" + ($below + $rows) + "A$esc[" + $rows + 'M' + $down + [char]13)
            return
        }
    }

    # PowerShell calls this function to read each line.
    $global:BitBuddySessionV3.Watch = {
        $old = $function:PSConsoleHostReadLine
        if (!$old) { return }
        $new = {
            $line = & $old
            if ($global:BitBuddySessionV3) { try { & $global:BitBuddySessionV3.Clear } catch { } }
            $line
        }.GetNewClosure()
        $global:BitBuddySessionV3.Typing = @{ Old = $old; New = $new }
        $function:global:PSConsoleHostReadLine = $new
    }

    # Draw the buddy at the right edge with a speech bubble beside it. Without a message there is no
    # bubble. Returns false if it does not fit.
    $global:BitBuddySessionV3.Play = {
        param($Track, [bool]$Moving, [string]$Text, [string]$Info, [string]$Brief)
        $buddy = $global:BitBuddySessionV3
        $size = $Host.UI.RawUI.WindowSize
        # The last column stays free, so no terminal wraps the art.
        $edge = $size.Width - $Track.Width - 2
        $room = [Math]::Min(40, $edge - 5)
        if ($room -lt 16) { return $false }
        $lines = New-Object Collections.Generic.List[string]
        $line = ''
        foreach ($word in $Text.Split([char[]]@(' '), [StringSplitOptions]::RemoveEmptyEntries)) {
            if ($line -and $line.Length + $word.Length + 1 -gt $room) { $lines.Add($line); $line = $word }
            elseif ($line) { $line += ' ' + $word }
            else { $line = $word }
        }
        $lines.Add($line)
        $tall = if ($Text) { $lines.Count + 2 } else { 0 }
        $total = [Math]::Max($Track.Rows, $tall + 1)
        if ($size.Height -le $total + 1) { return $false }
        $extra = $buddy.NameWidth - $buddy.Name.Length
        if ($Info.Length + $extra -ge $edge) { $Info = $Brief }
        if ($Info.Length + $extra -ge $edge) { return $false }
        $esc = [string][char]27
        $newLine = [string][char]13 + [char]10
        $plain = "$esc[0m"
        $tint = "$esc[38;2;${rgb}m"
        # Box characters by number, so the script works in any file encoding.
        $side = [string][char]0x2502
        $wide = ($lines | Measure-Object -Property Length -Maximum).Maximum
        $bar = [string][char]0x2500 * ($wide + 2)
        $at = "$esc[" + ($edge - $wide - 4) + 'G' + $tint
        $bubble = $newLine * ($total - $tall - 1)
        if ($Text) { $bubble += $at + [char]0x256D + $bar + [char]0x256E + $plain + $newLine }
        for ($i = 0; $i -lt $tall - 2; $i++) {
            # The tail points at the buddy from the last line.
            $end = if ($i -eq $lines.Count - 1) { [string][char]0x251C + [char]0x2500 } else { $side }
            $bubble += $at + $side + $plain + ' ' + $lines[$i].PadRight($wide) + ' ' + $tint + $end + $plain + $newLine
        }
        if ($Text) { $bubble += $at + [char]0x2570 + $bar + [char]0x256F + $plain + $newLine }
        $bubble += "$esc[" + ($edge - $Info.Length - $extra) + "G$esc[2m" + $Info + $plain + [char]13
        Write-Host -NoNewline $bubble
        # The buddy stands on the same line as the status.
        $at = "$esc[" + ($edge + 2) + 'G'
        $up = if ($Track.Rows -gt 1) { "$esc[" + ($Track.Rows - 1) + 'A' } else { '' }
        $clock = [Diagnostics.Stopwatch]::StartNew()
        $deadline = 0
        for ($i = 0; $i -lt $Track.Frames.Count; $i++) {
            $final = $i -eq ($Track.Frames.Count - 1)
            $deadline += $Track.Delays[$i]
            if (!$final -and (!$Moving -or $clock.ElapsedMilliseconds -ge $deadline)) { continue }
            # Spaces around the picture move it and clear where it was.
            $before = ' ' * ($Track.Side - $Track.Left[$i])
            $after = ' ' * $Track.Left[$i]
            $blank = ' ' * $Track.Width
            $picture = ($blank + $newLine + $at) * ($Track.Lift - $Track.Up[$i])
            $picture += $before + $Track.Frames[$i].Replace($newLine, $after + $newLine + $at + $before) + $after
            $picture += ($newLine + $at + $blank) * $Track.Up[$i]
            Write-Host -NoNewline ($up + $at + $picture)
            if (!$final) {
                $wait = [int]($deadline - $clock.ElapsedMilliseconds)
                if ($wait -gt 0) { Start-Sleep -Milliseconds $wait }
            }
        }
        Write-Host ''
        $buddy.Above = $total
        $buddy.Mark = $Info.Substring($buddy.Name.Length)
        $true
    }

    function global:prompt {
        $succeeded = $?
        $buddy = $global:BitBuddySessionV3
        $normalPrompt = & $buddy.Original
        $last = Get-History -Count 1
        $careMessage = $buddy.CareMessage
        $buddy.CareMessage = ''
        if (!$buddy.Typing) { & $buddy.Watch }
        $buddy.Above = 0
        $buddy.Across = $Host.UI.RawUI.BufferSize.Width
        $newCommand = !$careMessage -and $buddy.Started -and $null -ne $last -and $last.Id -ne $buddy.LastId
        $away = 30 * 60000
        if ($newCommand) {
            $kind = ''
            if ($last.ExecutionStatus -eq 'Completed') { try { $kind = & $buddy.Classify $last.CommandLine $succeeded } catch { } }
            if (!$succeeded -or $last.ExecutionStatus -ne 'Completed') {
                if ($kind -eq 'failed') { $buddy.TestsFailed = $true }
                [void](& $buddy.Change 1 0 -1 -2 $false)
                $buddy.Streak = 0
                $buddy.Reaction = 2
                if ($kind -eq 'failed') { $buddy.Reaction = 7 }
            } else {
                $buddy.Streak++
                $fixed = $kind -eq 'passed' -and $buddy.TestsFailed
                if ($fixed) { $buddy.TestsFailed = $false }
                [void](& $buddy.Change 1 3 -1 1 $false @(0, 0, 0, [int]($kind -eq 'commit'), [int]($kind -eq 'passed'), [int]$fixed, $buddy.Streak))
                $buddy.Reaction = 1
                $started = ([DateTimeOffset]$last.StartExecutionTime).ToUnixTimeMilliseconds()
                if ($kind -eq 'commit') {
                    $buddy.Reaction = 5
                } elseif ($kind -eq 'passed') {
                    $buddy.Reaction = 6
                } elseif (!$buddy.Greeted -and $buddy.Previous -gt 0 -and $started - $buddy.Previous -ge $away) {
                    $buddy.Reaction = 8
                } elseif (($last.EndExecutionTime - $last.StartExecutionTime).TotalSeconds -ge 5) {
                    $buddy.Reaction = 3
                } elseif ($buddy.Streak % 3 -eq 0) {
                    $buddy.Reaction = 4
                }
            }
            $buddy.Greeted = $false
        } else {
            [void](& $buddy.Change 0 0 0 0 $false)
            $now = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
            if (!$buddy.Started -and $buddy.Active -gt 0 -and $now - $buddy.Active -ge $away) {
                $buddy.Reaction = 8
                $buddy.Greeted = $true
            }
        }
        $xp = $buddy.BaseXP + $buddy.Earned - [long]$buddy.Imported[$buddy.Ledger]
        if ($null -ne $last) { $buddy.LastId = $last.Id }
        if ($newCommand -or !$buddy.Started) { & $buddy.Pick }
        $buddy.Started = $true
        $pose = $buddy.Poses[$buddy.Reaction]
        $message = $buddy.Saying
        $track = $buddy.Tracks[$buddy.Reaction]
        if ($careMessage) {
            $message = $careMessage
            $pose = $buddy.Poses[0]
            $track = $buddy.Tracks[0]
        }
        if ($newCommand) { $message += & $buddy.BadgeText }
        $mood = if ($buddy.Energy -lt 20) { 'Exhausted' }
            elseif ($buddy.Energy -lt 40) { 'Sleepy' }
            elseif ($buddy.Happiness -lt 40) { 'Lonely' }
            elseif ($buddy.Happiness -ge 90 -and $buddy.Energy -ge 65) { 'Thrilled' }
            elseif ($buddy.Happiness -ge 75) { 'Happy' }
            elseif ($buddy.Energy -ge 85) { 'Playful' }
            else { 'Content' }
        $level = 1 + [Math]::Floor($xp / 100)
        $brief = $buddy.Name + "  Lv.$level $mood"
        $info = "  Energy $($buddy.Energy)  Joy $($buddy.Happiness)  $($xp % 100)/100 XP"
        if ($buddy.UnsavedSteps -gt 0) { $info += '  (not saved yet)' }
        # The prompt waits for a move, so a buddy with nothing to say stands still.
        $moving = $newCommand -and $message
        if ($Host.UI.SupportsVirtualTerminal -and (& $buddy.Play $track $moving $message ($brief + $info) $brief)) { return $normalPrompt }
        # Narrow windows and terminals without color get a small plain pose instead.
        $line = $pose + '  ' + $buddy.Name
        if ($message) { $line += ' > ' + $message }
        $line += '  [' + $brief.Substring($buddy.Name.Length + 2) + $info + ']'
        if ($Host.UI.SupportsVirtualTerminal) {
            if ($line.Length + $buddy.NameWidth - $buddy.Name.Length -lt $buddy.Across) {
                $buddy.Above = 1
                $buddy.Mark = '  [' + $brief.Substring($buddy.Name.Length + 2) + $info + ']'
            }
            $esc = [char]27
            $line = "$esc[38;2;${rgb}m" + $line + "$esc[0m"
        }
        Write-Host $line
        $normalPrompt
    }
    # Stay quiet when started from the profile.
    if ($PSCommandPath -ne (Join-Path $global:BitBuddySessionV3.Folder 'BitBuddy.ps1')) {
        Write-Host 'BitBuddy is here. Invoke-BuddyCare Feed, Pet or Play. Install-BitBuddy to keep me in new windows. Get-BuddyProgress to export. Stop-BitBuddy to stop.'
    }
}
