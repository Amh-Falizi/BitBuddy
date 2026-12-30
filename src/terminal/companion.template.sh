#!/usr/bin/env bash
# Made with BitBuddy. Copyright (c) 2026 Amh-Falizi. MIT License: https://github.com/Amh-Falizi/BitBuddy
# BitBuddy for Bash (3.2 or later) and Zsh. Load it with: source BitBuddy.sh
if [ -z "${BASH_VERSION:-}${ZSH_VERSION:-}" ]; then
  echo 'BitBuddy needs Bash or Zsh.'
  return 1 2>/dev/null || exit 1
fi
case $- in
  *i*) ;;
  *)
    # Scripts and file copies also read startup files, so stay silent unless run by mistake.
    if [ "${BASH_SOURCE:-}" = "$0" ] || [ "${ZSH_EVAL_CONTEXT:-}" = toplevel ]; then
      echo 'Load BitBuddy into your own shell with: source BitBuddy.sh'
    fi
    return 0 2>/dev/null || exit 0 ;;
esac
if [ -n "${BITBUDDY_VERSION:-}" ]; then
  buddy stop
fi
if type buddy >/dev/null 2>&1; then
  echo 'BitBuddy was not started: something else here is already called "buddy".'
  return 1
fi

BITBUDDY_VERSION=1
BITBUDDY_ID='@ID@'
BITBUDDY_NAME=@NAME@
BITBUDDY_NAME_WIDTH=@NAMEWIDTH@
BITBUDDY_POSES=(@POSES@)
# What the buddy says. Each reaction has its own run of lines, listed as a start and a count.
BITBUDDY_MESSAGES=(
@MESSAGES@
)
BITBUDDY_SAYS=(@SAYS@)
BITBUDDY_CHOICES=(@CHOICES@)
BITBUDDY_SAID=(-1 -1 -1 -1 -1 -1 -1 -1 -1)
BITBUDDY_SAYING=''
BITBUDDY_DICE=$$
BITBUDDY_RGB='@RGB@'
# Each track lists its steps as a start and a count. A step has a delay, the picture to show, and how
# far left and up to show it. SIDE and LIFT are the free columns and rows that a track moves in.
BITBUDDY_TRACKS=(@TRACKS@)
BITBUDDY_FIRST=(@FIRST@)
BITBUDDY_COUNT=(@COUNT@)
BITBUDDY_WIDTH=(@WIDTH@)
BITBUDDY_ROWS=(@ROWS@)
BITBUDDY_DELAYS=(@DELAYS@)
BITBUDDY_SHOWN=(@SHOWN@)
BITBUDDY_LEFT=(@LEFT@)
BITBUDDY_UP=(@UP@)
BITBUDDY_SIDE=(@SIDE@)
BITBUDDY_LIFT=(@LIFT@)
BITBUDDY_FRAMES=(
@FRAMES@
)
# Swaps full color for the nearest of 256 colors, for terminals such as older macOS Terminal.
BITBUDDY_PALETTE='@PALETTE@'
# Progress already imported into the app: ledger, XP, then totals.
BITBUDDY_IMPORTED=(@IMPORTED@)
# Totals: @KEYS@
BITBUDDY_COUNTS=(0 0 0 0 0 0 0)
BITBUDDY_UNSAVED_COUNTS=(0 0 0 0 0 0 0)
BITBUDDY_BASE_COUNTS=(@BASECOUNTS@)
BITBUDDY_BADGES=(@BADGES@)
BITBUDDY_BADGE_KEYS=(@BADGEKEYS@)
BITBUDDY_BADGE_GOALS=(@BADGEGOALS@)
BITBUDDY_BADGE_EARNED=(@BADGEEARNED@)
BITBUDDY_BASE_XP=@BASEXP@
BITBUDDY_ENERGY=@ENERGY@
BITBUDDY_JOY=@JOY@
BITBUDDY_UPDATED=@UPDATED@
BITBUDDY_ACTIVE=@ACTIVE@
BITBUDDY_STEPS=0
BITBUDDY_EARNED=0
BITBUDDY_UNSAVED_STEPS=0
BITBUDDY_UNSAVED_XP=0
BITBUDDY_PREVIOUS=0
BITBUDDY_LEDGER=''
BITBUDDY_FOLDER="$HOME/.bitbuddy"
BITBUDDY_FILE="$BITBUDDY_FOLDER/$BITBUDDY_ID.txt"
BITBUDDY_COUNTS_FILE="$BITBUDDY_FOLDER/$BITBUDDY_ID.counts.txt"
BITBUDDY_SOURCE=''
BITBUDDY_STREAK=0
BITBUDDY_REACTION=0
BITBUDDY_STARTED=''
BITBUDDY_GREETED=''
BITBUDDY_TESTS_FAILED=''
BITBUDDY_CARE=''
BITBUDDY_NEW_BADGES=''
BITBUDDY_REACHED=''
BITBUDDY_RESULT=''
BITBUDDY_NOW=0
BITBUDDY_EXIT=0
BITBUDDY_PIPEFAIL=0
BITBUDDY_LINE=''
BITBUDDY_LAST=''
BITBUDDY_WORD=''
BITBUDDY_RAN=''
BITBUDDY_BEGAN=0
BITBUDDY_MARK=''
BITBUDDY_PS0=''
# The buddy on screen: its rows, the window's width, and the last line and history number before it.
BITBUDDY_ABOVE=0
BITBUDDY_ACROSS=0
BITBUDDY_AT=0
BITBUDDY_READ=0
BITBUDDY_COUNTED=''
BITBUDDY_COLORS=''
BITBUDDY_TINT=''
BITBUDDY_LINES=()
BITBUDDY_CONVERTED=''

# The "emulate" lines make Zsh behave like Bash inside a function. The user's own options stay as they are.
# Seconds since 1970.
_bitbuddy_now() {
  if [ -n "${EPOCHSECONDS:-}" ]; then
    BITBUDDY_NOW=$EPOCHSECONDS
  elif [ -n "${BASH_VERSION:-}" ] && [ "${BASH_VERSINFO[0]}" -ge 5 ]; then
    printf -v BITBUDDY_NOW '%(%s)T' -1
  else
    BITBUDDY_NOW=$(command date +%s)
  fi
}

# Read the shared progress file. The most recently active side decides energy and joy.
_bitbuddy_load() {
  [ -n "${ZSH_VERSION:-}" ] && emulate -L ksh
  local IFS=: line='' valid=1 i value
  local -a part
  [ -f "$BITBUDDY_FILE" ] || return 0
  { read -r line < "$BITBUDDY_FILE"; } 2>/dev/null
  line=${line%$'\r'}
  case $line in
    *[!A-Za-z0-9:-]*) valid='' ;;
    "BB8:$BITBUDDY_ID:"*) part=($line) ;;
    *) valid='' ;;
  esac
  if [ -n "$valid" ]; then
    [ "${#part[@]}" -eq 9 ] && [ "${#part[2]}" -eq 32 ] || valid=''
    case ${part[2]} in *[!a-f0-9]*) valid='' ;; esac
    for ((i = 3; i < 9; i++)); do
      case ${part[i]:-} in ''|*[!0-9]*|????????????????*) valid='' ;; esac
    done
  fi
  if [ -z "$valid" ]; then
    command mv -f "$BITBUDDY_FILE" "$BITBUDDY_FILE.damaged" 2>/dev/null
    BITBUDDY_UNSAVED_STEPS=$BITBUDDY_STEPS
    BITBUDDY_UNSAVED_XP=$BITBUDDY_EARNED
    return 0
  fi
  BITBUDDY_LEDGER=${part[2]}
  BITBUDDY_STEPS=$((10#${part[3]} + BITBUDDY_UNSAVED_STEPS))
  BITBUDDY_EARNED=$((10#${part[4]} + BITBUDDY_UNSAVED_XP))
  if [ $((10#${part[8]})) -ge "$BITBUDDY_ACTIVE" ]; then
    BITBUDDY_ENERGY=$((10#${part[5]}))
    BITBUDDY_JOY=$((10#${part[6]}))
    [ "$BITBUDDY_ENERGY" -gt 100 ] && BITBUDDY_ENERGY=100
    [ "$BITBUDDY_JOY" -gt 100 ] && BITBUDDY_JOY=100
    BITBUDDY_UPDATED=$((10#${part[7]}))
    BITBUDDY_ACTIVE=$((10#${part[8]}))
  fi
  # Totals live in their own file, shared with the PowerShell companion.
  [ -f "$BITBUDDY_COUNTS_FILE" ] || return 0
  line=''
  { read -r line < "$BITBUDDY_COUNTS_FILE"; } 2>/dev/null
  line=${line%$'\r'}
  case $line in
    *[!a-f0-9:]*) return 0 ;;
    "$BITBUDDY_LEDGER:"*) part=($line) ;;
    *) return 0 ;;
  esac
  [ "${#part[@]}" -eq 8 ] || return 0
  for ((i = 1; i < 8; i++)); do
    case ${part[i]} in ''|*[!0-9]*|????????????????*) return 0 ;; esac
  done
  for ((i = 0; i < 7; i++)); do
    value=$((10#${part[i + 1]}))
    if [ "$i" -eq @STREAK@ ]; then
      [ "${BITBUDDY_UNSAVED_COUNTS[i]}" -gt "$value" ] && value=${BITBUDDY_UNSAVED_COUNTS[i]}
      BITBUDDY_COUNTS[i]=$value
    else
      BITBUDDY_COUNTS[i]=$((value + BITBUDDY_UNSAVED_COUNTS[i]))
    fi
  done
  return 0
}

# One short-lived file keeps two windows from saving at the same moment. The shell makes it itself,
# because some versions of mkdir can tell two windows that each of them made the same folder.
_bitbuddy_claim() {
  (set -o noclobber; : > "$BITBUDDY_FILE.lock") 2>/dev/null
}

# Older BitBuddy versions use a folder as the lock.
_bitbuddy_release() {
  command rm -f "$BITBUDDY_FILE.lock" 2>/dev/null || command rmdir "$BITBUDDY_FILE.lock" 2>/dev/null
}

_bitbuddy_lock() {
  local tries=0
  [ -d "$BITBUDDY_FOLDER" ] || command mkdir -p "$BITBUDDY_FOLDER" 2>/dev/null || return 1
  while ! _bitbuddy_claim; do
    tries=$((tries + 1))
    if [ "$tries" -ge 5 ]; then
      # A window that closed while saving can leave its lock behind.
      [ -n "$(command find "$BITBUDDY_FILE.lock" -prune -mmin +1 2>/dev/null)" ] || return 1
      _bitbuddy_release
      _bitbuddy_claim
      return
    fi
    command sleep 0.05
  done
}

_bitbuddy_save() {
  [ -n "${ZSH_VERSION:-}" ] && emulate -L ksh
  local IFS=: draft="$BITBUDDY_FILE.new"
  { printf '%s' "BB8:$BITBUDDY_ID:$BITBUDDY_LEDGER:$BITBUDDY_STEPS:$BITBUDDY_EARNED:$BITBUDDY_ENERGY:$BITBUDDY_JOY:$BITBUDDY_UPDATED:$BITBUDDY_ACTIVE" >| "$draft"; } 2>/dev/null || return 0
  { printf '%s' "$BITBUDDY_LEDGER:${BITBUDDY_COUNTS[*]}" >| "$BITBUDDY_COUNTS_FILE"; } 2>/dev/null || return 0
  command mv -f "$draft" "$BITBUDDY_FILE" 2>/dev/null || return 0
  BITBUDDY_UNSAVED_STEPS=0
  BITBUDDY_UNSAVED_XP=0
  BITBUDDY_UNSAVED_COUNTS=(0 0 0 0 0 0 0)
}

# List the achievements reached so far, counting progress already imported into the app once.
_bitbuddy_reached() {
  [ -n "${ZSH_VERSION:-}" ] && emulate -L ksh
  local IFS=' ' i key total entry
  local -a old
  old=(x 0 0 0 0 0 0 0 0)
  for entry in "${BITBUDDY_IMPORTED[@]}"; do
    case $entry in "$BITBUDDY_LEDGER "*) old=($entry) ;; esac
  done
  BITBUDDY_REACHED='|'
  for ((i = 0; i < ${#BITBUDDY_BADGES[@]}; i++)); do
    key=${BITBUDDY_BADGE_KEYS[i]}
    if [ "$key" -eq @STREAK@ ]; then
      total=${BITBUDDY_COUNTS[key]}
      [ "${BITBUDDY_BASE_COUNTS[key]}" -gt "$total" ] && total=${BITBUDDY_BASE_COUNTS[key]}
    else
      total=$((BITBUDDY_BASE_COUNTS[key] + BITBUDDY_COUNTS[key] - old[key + 2]))
    fi
    if [ "${BITBUDDY_BADGE_EARNED[i]}" -eq 1 ] || [ "$total" -ge "${BITBUDDY_BADGE_GOALS[i]}" ]; then
      BITBUDDY_REACHED="$BITBUDDY_REACHED${BITBUDDY_BADGES[i]}|"
    fi
  done
}

# Load, rest, apply one change and save. Takes steps, XP, energy, joy, care, then seven totals.
_bitbuddy_change() {
  [ -n "${ZSH_VERSION:-}" ] && emulate -L ksh
  local steps=$1 reward=$2 energy=$3 joy=$4 care=$5 locked='' now periods floor i before
  local -a add
  shift 5
  add=("$@")
  BITBUDDY_RESULT=ok
  BITBUDDY_NEW_BADGES=''
  if [ "$steps" -gt 0 ] || [ "$BITBUDDY_UNSAVED_STEPS" -gt 0 ]; then
    _bitbuddy_lock && locked=1
  fi
  _bitbuddy_load
  _bitbuddy_now
  now=$((BITBUDDY_NOW * 1000))
  periods=$(((now - BITBUDDY_UPDATED) / 600000))
  if [ "$periods" -gt 0 ]; then
    floor=$BITBUDDY_JOY
    [ "$floor" -gt 20 ] && floor=20
    BITBUDDY_ENERGY=$((BITBUDDY_ENERGY + 5 * periods))
    [ "$BITBUDDY_ENERGY" -gt 100 ] && BITBUDDY_ENERGY=100
    BITBUDDY_JOY=$((BITBUDDY_JOY - periods))
    [ "$BITBUDDY_JOY" -lt "$floor" ] && BITBUDDY_JOY=$floor
    BITBUDDY_UPDATED=$((BITBUDDY_UPDATED + periods * 600000))
  fi
  energy=$((BITBUDDY_ENERGY + energy))
  joy=$((BITBUDDY_JOY + joy))
  [ -n "$care" ] && [ "$energy" -lt 0 ] && BITBUDDY_RESULT=tired
  [ "$energy" -lt 0 ] && energy=0
  [ "$energy" -gt 100 ] && energy=100
  [ "$joy" -lt 0 ] && joy=0
  [ "$joy" -gt 100 ] && joy=100
  if [ -n "$care" ] && [ "$BITBUDDY_RESULT" = ok ] && [ "$energy" -eq "$BITBUDDY_ENERGY" ] && [ "$joy" -eq "$BITBUDDY_JOY" ]; then
    BITBUDDY_RESULT=full
  fi
  if [ "$steps" -gt 0 ] && [ "$BITBUDDY_RESULT" = ok ]; then
    BITBUDDY_PREVIOUS=$BITBUDDY_ACTIVE
    BITBUDDY_ENERGY=$energy
    BITBUDDY_JOY=$joy
    BITBUDDY_ACTIVE=$now
    BITBUDDY_STEPS=$((BITBUDDY_STEPS + steps))
    BITBUDDY_EARNED=$((BITBUDDY_EARNED + reward))
    BITBUDDY_UNSAVED_STEPS=$((BITBUDDY_UNSAVED_STEPS + steps))
    BITBUDDY_UNSAVED_XP=$((BITBUDDY_UNSAVED_XP + reward))
    if [ "${#add[@]}" -eq 7 ]; then
      _bitbuddy_reached
      before=$BITBUDDY_REACHED
      for ((i = 0; i < 7; i++)); do
        if [ "$i" -eq @STREAK@ ]; then
          [ "${add[i]}" -gt "${BITBUDDY_COUNTS[i]}" ] && BITBUDDY_COUNTS[i]=${add[i]}
          [ "${add[i]}" -gt "${BITBUDDY_UNSAVED_COUNTS[i]}" ] && BITBUDDY_UNSAVED_COUNTS[i]=${add[i]}
        else
          BITBUDDY_COUNTS[i]=$((BITBUDDY_COUNTS[i] + add[i]))
          BITBUDDY_UNSAVED_COUNTS[i]=$((BITBUDDY_UNSAVED_COUNTS[i] + add[i]))
        fi
      done
      _bitbuddy_reached
      _bitbuddy_compare "$before"
    fi
  fi
  if [ -n "$locked" ]; then
    [ "$BITBUDDY_UNSAVED_STEPS" -gt 0 ] && _bitbuddy_save
    _bitbuddy_release
  fi
  return 0
}

# Describe the achievements that were not in the earlier list.
_bitbuddy_compare() {
  [ -n "${ZSH_VERSION:-}" ] && emulate -L ksh
  local badge names='' total=0
  for badge in "${BITBUDDY_BADGES[@]}"; do
    case $BITBUDDY_REACHED in *"|$badge|"*) ;; *) continue ;; esac
    case $1 in *"|$badge|"*) continue ;; esac
    names="${names:+$names, }$badge"
    total=$((total + @BADGEXP@))
  done
  [ -n "$names" ] && BITBUDDY_NEW_BADGES=" Achievement: $names! +$total XP when you import."
  return 0
}

# Name the kind of command that ran: commit, passed, failed or nothing.
# Quoted text, comments and function definitions do not count.
_bitbuddy_classify() {
  case $1 in
    *commit*|*test*|*jest*|*mocha*|*rspec*|*phpunit*|*tox*) ;;
    *) return 0 ;;
  esac
  [ "${#1}" -gt 4000 ] && return 0
  printf '%s\n' "$1" | LC_ALL=C command awk -v ok="$2" -v pipefail="$BITBUDDY_PIPEFAIL" '
    # Skip to the end of $( ... ), minding quotes and nesting.
    function skip(at,  depth, c) {
      depth = 1
      while (at <= size && depth) {
        c = substr(text, at, 1)
        if (c == "\\") at++
        else if (c == squote) { at++; while (at <= size && substr(text, at, 1) != squote) at++ }
        else if (c == "\"") at = quoted(at + 1) - 1
        else if (c == "(") depth++
        else if (c == ")") depth--
        at++
      }
      return at
    }
    # Read to the closing double quote and return the place after it.
    function quoted(at,  c) {
      while (at <= size) {
        c = substr(text, at, 1)
        if (c == "\"") return at + 1
        if (c == "\\") { at++; piece = piece substr(text, at, 1) }
        else if (c == "$" && substr(text, at + 1, 1) == "(") { at = skip(at + 2); continue }
        else piece = piece c
        at++
      }
      return at
    }
    function endword() {
      if (inword) {
        if (drop) drop = 0
        else {
          gsub(/[ \t\n]/, "_", word)
          if (count == 0 && word ~ /^([A-Za-z_][A-Za-z0-9_]*=.*|time|command|env|sudo|nohup|then|do|else|[{])$/) word = ""
          else if (count == 0 && word == "function") exit
          else {
            if (count == 0) {
              if (word == "!") negated = 1
              sub(/^.*\//, "", word); sub(/[.](exe|cmd|bat|ps1)$/, "", word)
            }
            line = line (count++ ? " " : "") word
          }
        }
      }
      word = ""; inword = 0
    }
    function endcommand(joined) {
      endword(); drop = 0
      if (count) { commands[++total] = line; after[total] = joined; if (joined == "||") either = 1; used = 1 }
      else if (total && joined == "||") either = 1
      line = ""; count = 0
    }
    # A new statement forgets the last one, whose result is no longer known.
    function endstatement(lost) {
      endcommand(";")
      if (used) { closed = 1; used = 0 }
      if (lost) { first = total + 1; closed = either = negated = 0 }
    }
    function begin() {
      if (closed) { first = total + 1; closed = either = negated = 0 }
    }
    { text = text (NR > 1 ? "\n" : "") $0 }
    END {
      squote = sprintf("%c", 39); size = length(text); first = 1
      for (i = 1; i <= size; ) {
        c = substr(text, i, 1); two = substr(text, i, 2)
        if (c == "\\") {
          begin()
          if (substr(text, i + 1, 1) != "\n") { word = word substr(text, i + 1, 1); inword = 1 }
          i += 2
        } else if (c == squote) {
          begin(); inword = 1; i++
          while (i <= size && (c = substr(text, i, 1)) != squote) { word = word c; i++ }
          i++
        } else if (c == "\"") {
          begin(); inword = 1; piece = ""; i = quoted(i + 1); word = word piece
        } else if (two == "$(") { begin(); inword = 1; i = skip(i + 2) }
        else if (c == "`") {
          begin(); inword = 1; i++
          while (i <= size && substr(text, i, 1) != "`") i++
          i++
        } else if (c == "#" && !inword) { while (i <= size && substr(text, i, 1) != "\n") i++ }
        else if (c == " " || c == "\t") { endword(); i++ }
        else if (c == "\n") {
          endstatement(0); i++
          if (heredoc) break
        }
        else if (two == "()") exit
        else if (two == "&&" || two == "||") { endcommand(two); i += 2 }
        else if (two == "|&") { endcommand("|"); i += 2 }
        else if (c == "|") { endcommand("|"); i++ }
        else if (c == "<" || c == ">" || two == "&>") {
          if (word ~ /^[0-9]+$/) { word = ""; inword = 0 }
          endword()
          if (two == "<<" && substr(text, i, 3) != "<<<") heredoc = 1
          while (i <= size && substr(text, i, 1) ~ /[<>&|]/) i++
          drop = 1
        }
        else if (c == "&") { endstatement(1); i++ }
        else if (c == ";") { endstatement(0); i++ }
        else if (c == "(" || c == ")") { endcommand("&&"); i++ }
        else { begin(); word = word c; inword = 1; i++ }
      }
      endcommand(";")
      skipped = " (--help|-h|--version|--dry-run)( |$)"
      if (ok) for (i = 1; i <= total; i++)
        if (commands[i] ~ /^git (-[^ ]+ ([^- ][^ ]* )?)*commit( |$)/ && commands[i] !~ skipped) { print "commit"; exit }
      if (either || negated) exit
      runner = "^((uv|poetry|pipenv) run |npx |pnpx |bunx )?"
      for (i = first; i <= total; i++) {
        text = commands[i]
        if (text ~ skipped) continue
        if (text !~ (runner "(pytest|py[.]test|jest|vitest|mocha|ctest|rspec|phpunit|tox)( |$)") && \
            text !~ (runner "(python[0-9.]*|py)( -[0-9.]+)? -m (pytest|unittest)( |$)") && \
            text !~ /^(npm|pnpm|yarn|bun) (t|test|(run|run-script) test[^ ]*)( |$)/ && \
            text !~ /^(dotnet|cargo|go|deno|swift|flutter|mix|make) test( |$)/ && \
            text !~ /^cargo nextest run( |$)/ && \
            text !~ /^(gradle|gradlew|mvn|mvnw) (.* )?test( |$)/ && \
            text !~ /^node (.* )?--test( |$)/) continue
        # Without pipefail, a pipe hides how its earlier commands ended.
        if (after[i] == "|" && !pipefail) continue
        if (ok) { print "passed"; exit }
        # Only pipes may follow, or a later command could be the one that failed.
        for (last = i; last < total && after[last] == "|"; last++) { }
        if (last == total) { print "failed"; exit }
      }
    }'
}

# Remember how the last command ended before anything else runs.
_bitbuddy_before() {
  # Bash keeps the last word of the command that just ran in $_ until the next statement.
  BITBUDDY_EXIT=$? BITBUDDY_WORD=$_
  BITBUDDY_PIPEFAIL=0
  [[ -o pipefail ]] && BITBUDDY_PIPEFAIL=1
  # Nothing ran, as after an empty line or Ctrl+C. An exit code of 2 can be a typing mistake with a
  # message below it, so the old buddy stays then.
  if [ -n "${BASH_VERSION:-}" ]; then
    local at=${BASH_LINENO[${#BASH_LINENO[@]} - 1]}
    if [ "$BITBUDDY_ABOVE" -gt 0 ] && [ -z "$BITBUDDY_RAN" ] && [ "$BITBUDDY_EXIT" -ne 2 ]; then
      case ${PROMPT_COMMAND:-} in _bitbuddy_before*|__vsc_prompt_cmd*) _bitbuddy_enter "$at" 2>/dev/null ;; esac
    fi
    # The later hooks count from here, as Bash adds the lines of the hooks themselves.
    BITBUDDY_AT=$at
  fi
  return "$BITBUDDY_EXIT"
}

# Only one buddy stays on screen: the old one goes when a command is entered. The script cannot see
# the screen, so it counts the rows since the buddy, and leaves it alone when the count is not certain.
# Count the rows of one line. Takes the line, then how much wider it could be.
_bitbuddy_rows() {
  local least=${#1} most other=${1//[ -~]/} tabs=${1//[!$'\t']/}
  most=$((least + ${#other} + ${#tabs} * 7 + $2))
  [ $((least / columns)) -eq $((most / columns)) ] || return 1
  # Terminals differ when a line ends exactly at the edge.
  [ "$least" -gt 0 ] && [ $((least % columns)) -eq 0 ] && return 1
  BITBUDDY_RESULT=$((least / columns + 1))
}

# Remove the buddy. Takes the prompt and the typed text, as shown. When only the number of lines is
# known, that comes third, and the text must be short enough for none of them to wrap. In Zsh the
# name "prompt" is the user's own prompt, so it is not used for a variable.
_bitbuddy_clear() {
  [ -n "${ZSH_VERSION:-}" ] && emulate -L ksh
  local IFS=$' \t\n' shown=$1 text=$2 count=${3:-} columns=$BITBUDDY_ACROSS rows=0 extra=0 start rest bell end up back=$'\eM'
  [ "$BITBUDDY_ABOVE" -gt 0 ] && [ "$columns" = "${COLUMNS:-0}" ] || return 0
  shown=${shown//$'\r'/}
  # Colors and window titles take no room.
  while :; do
    case $shown in *$'\001'*$'\002'*) ;; *) break ;; esac
    start=${shown%%$'\001'*}
    rest=${shown#*$'\001'}
    shown=$start${rest#*$'\002'}
  done
  while :; do
    case $shown in *$'\e'*) ;; *) break ;; esac
    start=${shown%%$'\e'*}
    rest=${shown#*$'\e'}
    case $rest in
      '['*)
        rest=${rest#?}
        rest=${rest#"${rest%%[A-Za-z@~]*}"}
        rest=${rest#?} ;;
      ']'*)
        bell=${rest%%$'\a'*}
        end=${rest%%$'\e'*}
        if [ "${#bell}" -le "${#end}" ]; then rest=${rest#"$bell"}; rest=${rest#?}
        else rest=${rest#"$end"}; rest=${rest#??}
        fi ;;
      *) rest=${rest#?} ;;
    esac
    shown=$start$rest
  done
  [ -n "$count" ] && text=${text//$'\n'/ }
  text=$shown$text
  while :; do
    case $text in *$'\n'*) ;; *) break ;; esac
    _bitbuddy_rows "${text%%$'\n'*}" "$extra" || return 0
    rows=$((rows + BITBUDDY_RESULT))
    text=${text#*$'\n'}
    # From the second typed line on, the shell shows a prompt of its own, such as "for>".
    case $shown in *$'\n'*) shown=${shown#*$'\n'} ;; *) extra=20 ;; esac
  done
  [ "${count:-1}" -gt 1 ] && extra=20
  _bitbuddy_rows "$text" "$extra" || return 0
  if [ -n "$count" ]; then
    [ "$BITBUDDY_RESULT" -eq 1 ] || return 0
    BITBUDDY_RESULT=$count
  fi
  rows=$((rows + BITBUDDY_RESULT))
  [ $((rows + BITBUDDY_ABOVE)) -lt "${LINES:-0}" ] || return 0
  # Going up this way adds empty rows at the top of a window that was cleared with Ctrl+L, so those
  # are removed instead of the command.
  printf -v up '%*s' $((rows + BITBUDDY_ABOVE)) ''
  printf '%s\e[%dM\e[%dB\r' "${up// /$back}" "$BITBUDDY_ABOVE" "$rows"
  return 0
}

# Bash: find what was typed. Takes the number of the last line that Bash read.
_bitbuddy_enter() {
  local entry number shown='' count=$(($1 - BITBUDDY_AT))
  [ "$BITBUDDY_ABOVE" -gt 0 ] && [ -z "$BITBUDDY_RAN" ] && [ "$count" -gt 0 ] || return 0
  entry=$(HISTTIMEFORMAT='' builtin history 1)
  entry=${entry#"${entry%%[![:space:]]*}"}
  number=${entry%%[!0-9]*}
  entry=${entry#"$number"}
  entry=${entry#??}
  eval 'shown=${PS1@P}'
  # Bash joins the lines of a longer command, and leaves some commands out of the history.
  [ "$count" -eq 1 ] && [ "$number" != "$BITBUDDY_COUNTED" ] && count=''
  _bitbuddy_clear "$shown" "$entry" "$count"
}

# Zsh: the same when nothing ran. This hook comes before all others, as they may print something. An
# exit code of 1 can be a typing mistake with a message below it.
_bitbuddy_first() {
  local code=$? shown=''
  [ "$BITBUDDY_ABOVE" -gt 0 ] && [ -z "$BITBUDDY_RAN" ] && [ "$code" -ne 1 ] && [ "$HISTCMD" = "$BITBUDDY_COUNTED" ] || return 0
  typeset -f precmd >/dev/null && return 0
  eval 'shown=${(%%)PS1}'
  _bitbuddy_clear "$shown" '' 2>/dev/null
}

# Whether nothing else prints between the buddy and the prompt.
_bitbuddy_certain() {
  local name after=''
  [ -n "${COLUMNS:-}" ] && [ -n "${LINES:-}" ] || return 1
  if [ -n "${ZSH_VERSION:-}" ]; then
    eval '[ "${#jobstates[@]}" -eq 0 ]' || return 1
    for name in "${precmd_functions[@]}"; do
      case $name in
        _bitbuddy_precmd) after=1 ;;
        # VS Code adds silent ones.
        __vsc_*) ;;
        *) [ -z "$after" ] || return 1 ;;
      esac
    done
    return 0
  fi
  [ -n "$BITBUDDY_PS0" ] || return 1
  case ${PS0:-} in *"$BITBUDDY_PS0"*) ;; *) return 1 ;; esac
  case ${PROMPT_COMMAND[${#PROMPT_COMMAND[@]} - 1]} in *'_bitbuddy_prompt && :'|__vsc_prompt_cmd*) ;; *) return 1 ;; esac
  [ -z "$(jobs -p)" ]
}

# Zsh hands over the command line just before running it.
_bitbuddy_preexec() {
  local shown=''
  if [ -n "$1" ] && [ "$BITBUDDY_ABOVE" -gt 0 ]; then
    eval 'shown=${(%%)PS1}'
    _bitbuddy_clear "$shown" "${1%$'\n'}" 2>/dev/null
  fi
  BITBUDDY_RAN=1
  BITBUDDY_LINE=${3:-$1}
  BITBUDDY_BEGAN=$SECONDS
}

# Zsh keeps the exit code for other hooks itself. After 'set -e' it would stop at a failure here.
_bitbuddy_precmd() {
  _bitbuddy_before || :
  _bitbuddy_prompt || :
}

# Bash: find the last command in the history. Sets the start time where PS0 is not available.
_bitbuddy_history() {
  local entry number stamp line word=${BITBUDDY_WORD:-/}
  entry=$(HISTTIMEFORMAT='%s ' builtin history 1 2>/dev/null)
  entry=${entry#"${entry%%[![:space:]]*}"}
  number=${entry%%[[:space:]]*}
  BITBUDDY_COUNTED=${number%%[!0-9]*}
  entry=${entry#"$number"}
  entry=${entry#"${entry%%[![:space:]]*}"}
  stamp=${entry%%[[:space:]]*}
  BITBUDDY_LINE=${entry#"$stamp"}
  BITBUDDY_LINE=${BITBUDDY_LINE# }
  if [ -z "$BITBUDDY_PS0" ] && [ -n "$number" ] && [ "$number:$stamp:$BITBUDDY_LINE" != "$BITBUDDY_LAST" ]; then
    BITBUDDY_RAN=1
    _bitbuddy_now
    BITBUDDY_BEGAN=$SECONDS
    case $stamp in ''|*[!0-9]*) ;; *) BITBUDDY_BEGAN=$((SECONDS - BITBUDDY_NOW + stamp)) ;; esac
  fi
  entry="$number:$stamp:$BITBUDDY_LINE"
  if [ "$entry" = "$BITBUDDY_LAST" ]; then
    # Nothing new in the history. With HISTCONTROL, Bash leaves out repeats and commands that start
    # with a space. Only a repeat ends with the same word as the last saved command.
    line=${BITBUDDY_LINE%"${BITBUDDY_LINE##*[![:space:]]}"}
    case " $line" in
      *" $word"|*" '$word'"|*" \"$word\"") ;;
      *) BITBUDDY_LINE='' ;;
    esac
  fi
  BITBUDDY_LAST=$entry
}

# Milliseconds from a running clock, or nothing where the shell has none.
_bitbuddy_clock() {
  local value=''
  if [ -n "${ZSH_VERSION:-}" ]; then
    local -i exact=0
    [ -n "${EPOCHREALTIME:-}" ] && (( exact = EPOCHREALTIME * 1000 )) && value=$exact
  elif [ -n "${EPOCHREALTIME:-}" ]; then
    value=${EPOCHREALTIME//[!0-9]/}
    value=${value%???}
  fi
  BITBUDDY_RESULT=$value
}

# Convert a track once for terminals limited to 256 colors.
_bitbuddy_convert() {
  [ -n "${ZSH_VERSION:-}" ] && emulate -L ksh
  local i at from=${BITBUDDY_FIRST[$1]}
  for ((i = from; i < from + BITBUDDY_COUNT[$1]; i++)); do
    at=${BITBUDDY_SHOWN[i]}
    case $BITBUDDY_CONVERTED in *"|$at|"*) continue ;; esac
    BITBUDDY_FRAMES[at]=$(printf '%s\n' "${BITBUDDY_FRAMES[at]}" | LC_ALL=C command sed "$BITBUDDY_PALETTE")
    BITBUDDY_CONVERTED="$BITBUDDY_CONVERTED|$at|"
  done
}

# Choose what to say, never the same line twice in a row. After the first one, most plain successes
# pass quietly. The shell's own RANDOM is left alone.
_bitbuddy_pick() {
  [ -n "${ZSH_VERSION:-}" ] && emulate -L ksh
  local kind=$BITBUDDY_REACTION count last pick
  count=${BITBUDDY_CHOICES[kind]}
  last=${BITBUDDY_SAID[kind]}
  BITBUDDY_DICE=$((((BITBUDDY_DICE + BITBUDDY_NOW) * 1103515245 + 12345) & 2147483647))
  BITBUDDY_SAYING=''
  if [ "$kind" -eq 1 ] && [ "$last" -ge 0 ] && [ -z "$BITBUDDY_NEW_BADGES" ] && [ $(((BITBUDDY_DICE >> 8) % 3)) -ne 0 ]; then
    return 0
  fi
  BITBUDDY_DICE=$(((BITBUDDY_DICE * 1103515245 + 12345) & 2147483647))
  if [ "$last" -ge 0 ] && [ "$count" -gt 1 ]; then
    pick=$(((BITBUDDY_DICE >> 8) % (count - 1)))
    [ "$pick" -ge "$last" ] && pick=$((pick + 1))
  else
    pick=$(((BITBUDDY_DICE >> 8) % count))
  fi
  BITBUDDY_SAID[kind]=$pick
  BITBUDDY_SAYING=${BITBUDDY_MESSAGES[BITBUDDY_SAYS[kind] + pick]}
}

# Split a message into lines of at most $2 letters.
_bitbuddy_wrap() {
  [ -n "${ZSH_VERSION:-}" ] && emulate -L ksh
  local rest=$1 line='' word
  BITBUDDY_LINES=()
  while [ -n "$rest" ]; do
    word=${rest%% *}
    case $rest in *' '*) rest=${rest#* } ;; *) rest='' ;; esac
    [ -n "$word" ] || continue
    if [ -n "$line" ] && [ $((${#line} + ${#word} + 1)) -gt "$2" ]; then
      BITBUDDY_LINES+=("$line")
      line=$word
    else
      line="${line:+$line }$word"
    fi
  done
  BITBUDDY_LINES+=("$line")
}

# Draw the buddy at the right edge with a speech bubble beside it. Takes the track, whether to
# animate, the message, and a long and a short status line. Without a message there is no bubble.
# Fails if it does not fit.
_bitbuddy_play() {
  [ -n "${ZSH_VERSION:-}" ] && emulate -L ksh
  local track=$1 moving=$2 info=$4 columns=${COLUMNS:-0} lines=${LINES:-0} rows count from i size
  local room total edge wide=0 bar text up='' at start='' deadline=0 wait frame tall plain=$'\e[0m'
  local before after blank x y row
  if [ "$columns" -le 0 ] || [ "$lines" -le 0 ]; then
    size=$(command stty size 2>/dev/null)
    lines=${size%% *}
    columns=${size##* }
  fi
  rows=${BITBUDDY_ROWS[track]}
  count=${BITBUDDY_COUNT[track]}
  from=${BITBUDDY_FIRST[track]}
  # The last column stays free, so no terminal wraps the art.
  edge=$((${columns:-0} - BITBUDDY_WIDTH[track] - 2))
  room=$((edge - 5))
  [ "$room" -ge 16 ] || return 1
  [ "$room" -gt 40 ] && room=40
  _bitbuddy_wrap "$3" "$room"
  tall=0
  [ -n "$3" ] && tall=$((${#BITBUDDY_LINES[@]} + 2))
  total=$((tall + 1))
  [ "$rows" -gt "$total" ] && total=$rows
  [ "${lines:-0}" -gt $((total + 1)) ] || return 1
  for text in "${BITBUDDY_LINES[@]}"; do
    [ "${#text}" -gt "$wide" ] && wide=${#text}
  done
  size=$((${#info} - ${#BITBUDDY_NAME} + BITBUDDY_NAME_WIDTH))
  if [ "$size" -ge "$edge" ]; then
    info=$5
    size=$((${#info} - ${#BITBUDDY_NAME} + BITBUDDY_NAME_WIDTH))
    [ "$size" -lt "$edge" ] || return 1
  fi
  [ "$BITBUDDY_COLORS" = 256 ] && _bitbuddy_convert "$track"
  printf -v bar '%*s' $((wide + 2)) ''
  bar=${bar// /─}
  at=$'\e['"$((edge - wide - 4))G"
  for ((i = tall + 1; i < total; i++)); do printf '\n'; done
  # Names next to box characters need braces: Bash on a Mac reads the character as part of the name.
  [ "$tall" -gt 0 ] && printf '%s\n' "$at${BITBUDDY_TINT}╭${bar}╮$plain"
  size=$((edge - size))
  for ((i = 0; i < tall - 2; i++)); do
    text=${BITBUDDY_LINES[i]}
    printf '%s%s│%s %s%*s %s' "$at" "$BITBUDDY_TINT" "$plain" "$text" $((wide - ${#text})) '' "$BITBUDDY_TINT"
    # The tail points at the buddy from the last line.
    if [ $((i + 1)) -eq "${#BITBUDDY_LINES[@]}" ]; then printf '├─%s\n' "$plain"; else printf '│%s\n' "$plain"; fi
  done
  [ "$tall" -gt 0 ] && printf '%s\n' "$at${BITBUDDY_TINT}╰${bar}╯$plain"
  printf '\e[%dG\e[2m%s\e[0m\r' "$size" "$info"
  # The buddy stands on the same line as the status.
  [ "$rows" -gt 1 ] && up=$'\e['"$((rows - 1))A"
  at=$'\e['"$((edge + 2))G"
  printf -v blank '%*s' "${BITBUDDY_WIDTH[track]}" ''
  if [ -n "$moving" ]; then
    _bitbuddy_clock
    start=$BITBUDDY_RESULT
  else
    from=$((from + count - 1))
    count=1
  fi
  # Spaces around the picture move it and clear where it was.
  # The pauses run inside one $( ), so the prompt itself starts fewer programs. Zsh reads a comment in
  # there as a command, so it holds none.
  { wait=$(
    for ((i = 0; i < count; i++)); do
      wait=${BITBUDDY_DELAYS[from + i]}
      deadline=$((deadline + wait))
      if [ $((i + 1)) -lt "$count" ] && [ -n "$start" ]; then
        _bitbuddy_clock
        wait=$((deadline - BITBUDDY_RESULT + start))
        [ "$wait" -gt 0 ] || continue
      fi
      frame=${BITBUDDY_FRAMES[BITBUDDY_SHOWN[from + i]]}
      x=${BITBUDDY_LEFT[from + i]}
      y=${BITBUDDY_UP[from + i]}
      printf -v before '%*s' $((BITBUDDY_SIDE[track] - x)) ''
      printf -v after '%*s' "$x" ''
      frame=$before${frame//$'\n'/$after$'\n'$at$before}$after
      for ((row = y; row < BITBUDDY_LIFT[track]; row++)); do frame=$blank$'\n'$at$frame; done
      for ((row = 0; row < y; row++)); do frame=$frame$'\n'$at$blank; done
      printf '%s' "$up$at$frame"
      [ $((i + 1)) -lt "$count" ] && command sleep "$(printf '%d.%03d' $((wait / 1000)) $((wait % 1000)))"
    done >&3
  ) || :; } 3>&1
  printf '\n'
  BITBUDDY_ABOVE=$total
}

# On a Mac, its old Bash sometimes prints "child setpgid: Operation not permitted" while it starts a
# program, before that program's own 2>/dev/null counts. Hiding errors around everything stops that.
_bitbuddy_prompt() { _bitbuddy_show 2>/dev/null; }

_bitbuddy_show() {
  [ -n "${ZSH_VERSION:-}" ] && emulate -L ksh
  local IFS=$' \t\n'
  local care=$BITBUDDY_CARE fresh='' kind='' commit=0 passed=0 fixed=0 took=0 now began message pose track mood xp entry info brief text away=1800
  BITBUDDY_CARE=''
  [ -n "${BASH_VERSION:-}" ] && _bitbuddy_history
  # 146 and 148 mean a command was paused with Ctrl+Z, not that it finished.
  if [ -n "$BITBUDDY_RAN" ] && [ -n "$BITBUDDY_STARTED" ] && [ -z "$care" ]; then
    case $BITBUDDY_EXIT in 146|148) ;; *) fresh=1 ;; esac
  fi
  if [ -n "$fresh" ]; then
    took=$((SECONDS - BITBUDDY_BEGAN))
    if [ "$BITBUDDY_EXIT" -ne 0 ]; then
      kind=$(_bitbuddy_classify "$BITBUDDY_LINE" 0)
      _bitbuddy_change 1 0 -1 -2 ''
      BITBUDDY_STREAK=0
      BITBUDDY_REACTION=2
      if [ "$kind" = failed ]; then
        BITBUDDY_TESTS_FAILED=1
        BITBUDDY_REACTION=7
      fi
    else
      kind=$(_bitbuddy_classify "$BITBUDDY_LINE" 1)
      BITBUDDY_STREAK=$((BITBUDDY_STREAK + 1))
      if [ "$kind" = passed ] && [ -n "$BITBUDDY_TESTS_FAILED" ]; then
        fixed=1
        BITBUDDY_TESTS_FAILED=''
      fi
      [ "$kind" = commit ] && commit=1
      [ "$kind" = passed ] && passed=1
      _bitbuddy_change 1 3 -1 1 '' 0 0 0 "$commit" "$passed" "$fixed" "$BITBUDDY_STREAK"
      BITBUDDY_REACTION=1
      began=$((BITBUDDY_NOW - took))
      if [ "$kind" = commit ]; then
        BITBUDDY_REACTION=5
      elif [ "$kind" = passed ]; then
        BITBUDDY_REACTION=6
      elif [ -z "$BITBUDDY_GREETED" ] && [ "$BITBUDDY_PREVIOUS" -gt 0 ] && [ $((began - BITBUDDY_PREVIOUS / 1000)) -ge "$away" ]; then
        BITBUDDY_REACTION=8
      elif [ "$took" -ge 5 ]; then
        BITBUDDY_REACTION=3
      elif [ $((BITBUDDY_STREAK % 3)) -eq 0 ]; then
        BITBUDDY_REACTION=4
      fi
    fi
    BITBUDDY_GREETED=''
  else
    _bitbuddy_change 0 0 0 0 ''
    if [ -z "$BITBUDDY_STARTED" ] && [ "$BITBUDDY_ACTIVE" -gt 0 ] && [ $((BITBUDDY_NOW - BITBUDDY_ACTIVE / 1000)) -ge "$away" ]; then
      BITBUDDY_REACTION=8
      BITBUDDY_GREETED=1
    fi
  fi
  if [ -n "$fresh" ] || [ -z "$BITBUDDY_STARTED" ]; then _bitbuddy_pick; fi
  BITBUDDY_STARTED=1
  BITBUDDY_RAN=''
  xp=$((BITBUDDY_BASE_XP + BITBUDDY_EARNED))
  for entry in "${BITBUDDY_IMPORTED[@]}"; do
    case $entry in
      "$BITBUDDY_LEDGER "*)
        entry=${entry#* }
        xp=$((xp - ${entry%% *})) ;;
    esac
  done
  pose=${BITBUDDY_POSES[BITBUDDY_REACTION]}
  message=$BITBUDDY_SAYING
  track=${BITBUDDY_TRACKS[BITBUDDY_REACTION]}
  if [ -n "$care" ]; then
    pose=${BITBUDDY_POSES[0]}
    message=$care
    track=${BITBUDDY_TRACKS[0]}
  fi
  [ -n "$fresh" ] && message=$message$BITBUDDY_NEW_BADGES
  mood=Content
  if [ "$BITBUDDY_ENERGY" -lt 20 ]; then mood=Exhausted
  elif [ "$BITBUDDY_ENERGY" -lt 40 ]; then mood=Sleepy
  elif [ "$BITBUDDY_JOY" -lt 40 ]; then mood=Lonely
  elif [ "$BITBUDDY_JOY" -ge 90 ] && [ "$BITBUDDY_ENERGY" -ge 65 ]; then mood=Thrilled
  elif [ "$BITBUDDY_JOY" -ge 75 ]; then mood=Happy
  elif [ "$BITBUDDY_ENERGY" -ge 85 ]; then mood=Playful
  fi
  brief="$BITBUDDY_NAME  Lv.$((1 + xp / 100)) $mood"
  info="$brief  Energy $BITBUDDY_ENERGY  Joy $BITBUDDY_JOY  $((xp % 100))/100 XP"
  [ "$BITBUDDY_UNSAVED_STEPS" -gt 0 ] && info="$info  (not saved yet)"
  # The prompt waits for a move, so a buddy with nothing to say stands still.
  if [ -z "$BITBUDDY_COLORS" ] || ! _bitbuddy_play "$track" "${message:+$fresh}" "$message" "$info" "$brief"; then
    # Narrow windows and terminals without color get a small plain pose instead.
    info=${info#"$BITBUDDY_NAME  "}
    entry=''
    [ -n "$BITBUDDY_COLORS" ] && entry=$'\e[0m'
    text="$pose  $BITBUDDY_NAME${message:+ > $message}  [$info]"
    printf '%s\n' "$BITBUDDY_TINT$text$entry"
    BITBUDDY_ABOVE=0
    [ -n "$BITBUDDY_COLORS" ] && [ $((${#text} - ${#BITBUDDY_NAME} + BITBUDDY_NAME_WIDTH)) -lt "${COLUMNS:-0}" ] && BITBUDDY_ABOVE=1
  fi
  _bitbuddy_certain || BITBUDDY_ABOVE=0
  BITBUDDY_ACROSS=${COLUMNS:-0}
  [ -n "${ZSH_VERSION:-}" ] && BITBUDDY_COUNTED=$HISTCMD
  return "$BITBUDDY_EXIT"
}

# The startup file for this shell.
_bitbuddy_startup() {
  local name
  if [ -n "${ZSH_VERSION:-}" ]; then
    BITBUDDY_RESULT="${ZDOTDIR:-$HOME}/.zshrc"
    return
  fi
  BITBUDDY_RESULT="$HOME/.bashrc"
  case ${OSTYPE:-} in
    darwin*)
      # New macOS windows read only the first of these.
      BITBUDDY_RESULT="$HOME/.bash_profile"
      for name in .bash_profile .bash_login .profile; do
        if [ -f "$HOME/$name" ]; then
          BITBUDDY_RESULT="$HOME/$name"
          return
        fi
      done ;;
  esac
}

# Add or remove the marked block in a startup file. Everything else stays exactly as it was.
_bitbuddy_edit() {
  [ -n "${ZSH_VERSION:-}" ] && emulate -L ksh
  local LC_ALL=C file=$2 text='' rest draft="$BITBUDDY_FOLDER/startup.new"
  local first=$'\n# >>> BitBuddy >>>' last=$'# <<< BitBuddy <<<\n'
  if [ -f "$file" ]; then
    text=$(command cat "$file" && printf x) || return 2
    text=${text%x}
  fi
  if [ "$1" = add ]; then
    case $text in *"$first"*) return 1 ;; esac
    text="$text$first"$'\nif [ -n "${BASH_VERSION:-}${ZSH_VERSION:-}" ] && [ -f "$HOME/.bitbuddy/BitBuddy.sh" ]; then . "$HOME/.bitbuddy/BitBuddy.sh"; fi\n'"$last"
  else
    case $text in *"$first"*"$last"*) ;; *) return 1 ;; esac
    rest=${text#*"$first"}
    text=${text%%"$first"*}${rest#*"$last"}
  fi
  if [ -z "$text" ] && [ ! -L "$file" ]; then
    command rm -f "$file"
    return
  fi
  # Write a full copy first. Then fill the file in place, which keeps links and permissions.
  { printf '%s' "$text" >| "$draft"; } 2>/dev/null || return 2
  { command cat "$draft" >| "$file"; } 2>/dev/null || return 2
  command rm -f "$draft"
}

_bitbuddy_install() {
  [ -n "${ZSH_VERSION:-}" ] && emulate -L ksh
  local target="$BITBUDDY_FOLDER/BitBuddy.sh" shell=Bash result
  [ -n "${ZSH_VERSION:-}" ] && shell=Zsh
  if [ ! -f "$BITBUDDY_SOURCE" ]; then
    BITBUDDY_CARE='Not installed. My file has moved, so download it again and load it first.'
    return
  fi
  command mkdir -p "$BITBUDDY_FOLDER"
  if [ ! "$BITBUDDY_SOURCE" -ef "$target" ]; then
    if ! command cp -f "$BITBUDDY_SOURCE" "$target"; then
      BITBUDDY_CARE='Not installed. I could not save my file in your home folder.'
      return
    fi
  fi
  _bitbuddy_startup
  _bitbuddy_edit add "$BITBUDDY_RESULT"
  result=$?
  case $result in
    0) BITBUDDY_CARE="Installed. I will be here in every new $shell window." ;;
    1) BITBUDDY_CARE="Updated. New $shell windows will use this version." ;;
    *) BITBUDDY_CARE="Not installed. I could not change $BITBUDDY_RESULT." ;;
  esac
}

_bitbuddy_uninstall() {
  [ -n "${ZSH_VERSION:-}" ] && emulate -L ksh
  local file removed='' result
  for file in "${ZDOTDIR:-$HOME}/.zshrc" "$HOME/.bashrc" "$HOME/.bash_profile" "$HOME/.bash_login" "$HOME/.profile"; do
    [ -f "$file" ] || continue
    _bitbuddy_edit remove "$file"
    result=$?
    [ "$result" -eq 0 ] && removed=1
    if [ "$result" -eq 2 ]; then
      BITBUDDY_CARE="Not uninstalled. I could not change $file."
      return
    fi
  done
  command rm -f "$BITBUDDY_FOLDER/BitBuddy.sh"
  BITBUDDY_CARE='I was not installed.'
  [ -n "$removed" ] && BITBUDDY_CARE='Uninstalled. Your progress is still saved.'
}

# From Bash 5.1, PROMPT_COMMAND can be a list. Older versions only run its first entry.
_bitbuddy_listed() {
  [ "${BASH_VERSINFO[0]}" -gt 5 ] || { [ "${BASH_VERSINFO[0]}" -eq 5 ] && [ "${BASH_VERSINFO[1]}" -ge 1 ]; } || return 1
  case $(declare -p PROMPT_COMMAND 2>/dev/null) in 'declare -a'*) return 0 ;; esac
  return 1
}

_bitbuddy_stop() {
  local name
  if [ -n "${ZSH_VERSION:-}" ]; then
    eval 'precmd_functions=("${(@)precmd_functions:#_bitbuddy_precmd}"); precmd_functions=("${(@)precmd_functions:#_bitbuddy_first}"); preexec_functions=("${(@)preexec_functions:#_bitbuddy_preexec}")'
  else
    [ -n "$BITBUDDY_PS0" ] && PS0=${PS0//"$BITBUDDY_PS0"/}
    if _bitbuddy_listed; then
      local -a kept
      kept=()
      for name in "${PROMPT_COMMAND[@]}"; do
        case $name in '_bitbuddy_before && :'|'_bitbuddy_prompt && :') ;; *) kept+=("$name") ;; esac
      done
      PROMPT_COMMAND=(${kept[@]+"${kept[@]}"})
    else
      PROMPT_COMMAND=${PROMPT_COMMAND//"_bitbuddy_before && :"$'\n'/}
      PROMPT_COMMAND=${PROMPT_COMMAND//$'\n'"_bitbuddy_prompt && :"/}
      [ "$PROMPT_COMMAND" = '_bitbuddy_prompt && :' ] && unset PROMPT_COMMAND
    fi
  fi
  for name in now load claim release lock save reached change compare classify before rows clear enter first certain preexec precmd history clock convert pick wrap play prompt show startup edit install uninstall listed care start; do
    unset -f "_bitbuddy_$name"
  done
  for name in VERSION ID NAME NAME_WIDTH POSES MESSAGES SAYS CHOICES SAID SAYING DICE RGB TRACKS FIRST COUNT WIDTH ROWS DELAYS SHOWN LEFT UP SIDE LIFT FRAMES PALETTE IMPORTED COUNTS UNSAVED_COUNTS BASE_COUNTS \
    BADGES BADGE_KEYS BADGE_GOALS BADGE_EARNED BASE_XP ENERGY JOY UPDATED ACTIVE STEPS EARNED UNSAVED_STEPS UNSAVED_XP PREVIOUS LEDGER FOLDER FILE \
    COUNTS_FILE SOURCE STREAK REACTION STARTED GREETED TESTS_FAILED CARE NEW_BADGES REACHED RESULT NOW EXIT PIPEFAIL LINE LAST WORD RAN BEGAN MARK PS0 ABOVE ACROSS AT READ COUNTED COLORS TINT LINES CONVERTED; do
    unset "BITBUDDY_$name"
  done
  unset -f buddy _bitbuddy_stop
}

# Nothing in here may close the window after 'set -e'.
buddy() { _bitbuddy_care "$@" 2>/dev/null || :; }

_bitbuddy_care() {
  local IFS=:
  case ${1:-} in
    feed) _bitbuddy_change 1 8 25 4 1 1 0 0 0 0 0 0; BITBUDDY_CARE='Yum! +8 XP' ;;
    pet) _bitbuddy_change 1 5 0 15 1 0 1 0 0 0 0 0; BITBUDDY_CARE='More of that, please! <3 +5 XP' ;;
    play) _bitbuddy_change 1 15 -20 20 1 0 0 1 0 0 0 0; BITBUDDY_CARE='Again, again! +15 XP' ;;
    progress)
      _bitbuddy_change 0 0 0 0 ''
      printf '%s\n' "BB9:$BITBUDDY_ID:$BITBUDDY_LEDGER:$BITBUDDY_STEPS:$BITBUDDY_EARNED:$BITBUDDY_ENERGY:$BITBUDDY_JOY:$BITBUDDY_UPDATED:$BITBUDDY_ACTIVE:${BITBUDDY_COUNTS[*]}"
      BITBUDDY_CARE='Paste this code into Import XP in BitBuddy.'
      return ;;
    install) _bitbuddy_install; return ;;
    uninstall) _bitbuddy_uninstall; return ;;
    stop) _bitbuddy_stop; return ;;
    *)
      printf '%s\n' 'buddy feed, pet or play   Look after your buddy' \
        'buddy progress            Show the code for Import XP in the app' \
        'buddy install             Start with every new terminal window' \
        'buddy uninstall           Stop starting with new windows' \
        'buddy stop                Leave this window'
      BITBUDDY_CARE='What shall we do?'
      return ;;
  esac
  case $BITBUDDY_RESULT in
    tired) BITBUDDY_CARE='Feed me to play again.' ;;
    full) BITBUDDY_CARE='All topped up!' ;;
  esac
  BITBUDDY_CARE=$BITBUDDY_CARE$BITBUDDY_NEW_BADGES
}

_bitbuddy_start() {
  BITBUDDY_SOURCE=$1
  case $BITBUDDY_SOURCE in /*) ;; *) BITBUDDY_SOURCE="$PWD/$BITBUDDY_SOURCE" ;; esac
  BITBUDDY_LEDGER=$(command od -An -N16 -tx1 /dev/urandom | command tr -d ' \n')
  # Pick full color, 256 colors, or plain text.
  case ${TERM:-dumb} in
    dumb|linux) ;;
    *)
      BITBUDDY_COLORS=256
      case ${COLORTERM:-} in truecolor|24bit) BITBUDDY_COLORS=full ;; esac
      case ${TERM_PROGRAM:-} in iTerm.app|vscode|WezTerm|ghostty|WarpTerminal|Hyper) BITBUDDY_COLORS=full ;; esac
      case $TERM in *-direct|xterm-kitty|xterm-ghostty|alacritty) BITBUDDY_COLORS=full ;; esac
      [ -n "${WT_SESSION:-}" ] && BITBUDDY_COLORS=full
      BITBUDDY_TINT=$'\e[38;2;'"${BITBUDDY_RGB}m"
      [ "$BITBUDDY_COLORS" = 256 ] && BITBUDDY_TINT=$(printf '%s\n' "$BITBUDDY_TINT" | LC_ALL=C command sed "$BITBUDDY_PALETTE") ;;
  esac
  if [ -n "${ZSH_VERSION:-}" ]; then
    zmodload zsh/datetime 2>/dev/null
    precmd_functions=(_bitbuddy_first "${precmd_functions[@]}" _bitbuddy_precmd)
    preexec_functions+=(_bitbuddy_preexec)
  else
    # Bash 4.4 added PS0, which is read just before each command runs.
    if [ "${BASH_VERSINFO[0]}" -gt 4 ] || { [ "${BASH_VERSINFO[0]}" -eq 4 ] && [ "${BASH_VERSINFO[1]}" -ge 4 ]; }; then
      if shopt -q promptvars; then
        BITBUDDY_PS0='${BITBUDDY_MARK:$((BITBUDDY_READ=LINENO,0)):0}$(_bitbuddy_enter "$BITBUDDY_READ" 2>/dev/null)${BITBUDDY_MARK:$((BITBUDDY_BEGAN=SECONDS,BITBUDDY_RAN=1,0)):0}'
        PS0="${PS0:-}$BITBUDDY_PS0"
      fi
    fi
    # After 'set -e', Bash closes the window when anything fails, unless && or || follows it. With
    # '&& :' other prompt tools still see how the last command ended.
    if _bitbuddy_listed; then
      PROMPT_COMMAND=('_bitbuddy_before && :' "${PROMPT_COMMAND[@]}" '_bitbuddy_prompt && :')
    else
      PROMPT_COMMAND="_bitbuddy_before && :"$'\n'${PROMPT_COMMAND:+$PROMPT_COMMAND$'\n'}"_bitbuddy_prompt && :"
    fi
  fi
  # Stay quiet when started from a startup file.
  if [ "$BITBUDDY_SOURCE" != "$BITBUDDY_FOLDER/BitBuddy.sh" ]; then
    echo 'BitBuddy is here. Try: buddy feed, buddy pet or buddy play. Type buddy to see everything.'
  fi
}
if [ -n "${ZSH_VERSION:-}" ]; then
  eval '_bitbuddy_start "${(%):-%x}" 2>/dev/null || :'
else
  _bitbuddy_start "${BASH_SOURCE[0]}" 2>/dev/null || :
fi
