#!/usr/bin/env bash
# Made with BitBuddy. Copyright (c) 2026 Amh-Falizi. MIT License: https://github.com/Amh-Falizi/BitBuddy
# A BitBuddy animation. Play it with: bash buddy.sh
[ -n "${ZSH_VERSION:-}" ] && emulate ksh # count lists from 0, like Bash
name=@NAME@
lines=(@LINES@)
order=(@ORDER@)
delays=(@DELAYS@)
frames=(
@FRAMES@
)
# Swaps full color for the nearest of 256 colors, for terminals such as older macOS Terminal.
palette='@PALETTE@'

full=''
case ${COLORTERM:-} in truecolor|24bit) full=1 ;; esac
case ${TERM_PROGRAM:-} in iTerm.app|vscode|WezTerm|ghostty|WarpTerminal|Hyper) full=1 ;; esac
case ${TERM:-} in *-direct|xterm-kitty|xterm-ghostty|alacritty) full=1 ;; esac
[ -n "${WT_SESSION:-}" ] && full=1
if [ -z "$full" ]; then
  for ((i = 0; i < ${#frames[@]}; i++)); do
    frames[i]=$(printf '%s\n' "${frames[i]}" | LC_ALL=C sed "$palette")
  done
fi

# Use a separate screen, and always put the terminal back afterward.
trap "printf '\\e[0m\\e[?25h\\e[?1049l'" EXIT
trap 'exit 0' INT TERM HUP
printf '\e[?1049h\e[?25l'
beat=0
while true; do
  for ((step = 0; step < ${#order[@]}; step++)); do
    printf '\e[H%s\n\e[2K%s' "${frames[${order[step]}]}" "$name > ${lines[beat / 16 % ${#lines[@]}]}"
    sleep "${delays[step]}"
    beat=$((beat + 1))
  done
done
