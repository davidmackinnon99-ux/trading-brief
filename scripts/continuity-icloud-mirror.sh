#!/bin/zsh
# Mirror the continuity docs from the repo to ~/Trading Indicators/continuity (synced by Google Drive).
# Run by launchd (com.davidmackinnon.continuity-icloud-mirror, every 15 min) - NOT by a git hook,
# (iCloud dropped 29 Nov 2026: Bitdefender Safe Files was blocking the writes.)
SRC="$HOME/tradingview-mcp-jackson"
DEST="$HOME/Trading Indicators/continuity"   # Google Drive syncs ~/Trading Indicators (29 Nov 2026); iCloud dropped - Bitdefender Safe Files blocks zsh writes there
LOG="$HOME/Library/Logs/continuity-icloud-mirror.log"
ts() { date '+%Y-%m-%d %H:%M:%S'; }
mkdir -p "$DEST"
result=0
for f in SID_Project_Continuity.md LORP_Project_Continuity.md STRATEGIES.md; do
  [ -f "$SRC/$f" ] || continue
  # skip if unchanged
  if [ -f "$DEST/$f" ] && cmp -s "$SRC/$f" "$DEST/$f" 2>/dev/null; then continue; fi
  tmp="$DEST/$f.tmp.$$"
  if ! cat "$SRC/$f" > "$tmp" 2>>"$LOG"; then
    result=1
    echo "$(ts) FAILED reading $f" >> "$LOG"
    rm -f "$tmp"
    continue
  fi
  if [[ "$f" == SID_Project_Continuity.md ]]; then
    # Validate the exact snapshot being published. Protect all prior IDs too.
    old="$DEST/$f"
    [[ -f "$old" ]] || old=/dev/null
    if ! awk -F'|' '
      BEGIN { for(i=1;i<=12;i++) required[sprintf("A%02d",i)]=1 }
      FNR==1 { active=0 }
      /^## / { active=($0=="## SID action register")
               if(active && FILENAME==ARGV[2]) headings++ }
      active && $2 ~ /^[[:space:]]*A[0-9]+[[:space:]]*$/ {
        gsub(/[[:space:]]/,"",$2)
        required[$2]=1
        if(FILENAME==ARGV[2]) seen[$2]++
      }
      END { if(headings!=1) exit 1
            for(id in required) if(seen[id]!=1) exit 1 }
    ' "$old" "$tmp"; then
      echo "$(ts) BLOCKED $f - check missing or duplicate SID actions in $SRC/$f" >> "$LOG"
      rm -f "$tmp"
      result=1
      continue
    fi
    # Keep a private, content-addressed recovery copy of each distinct register.
    archive="$HOME/Library/Application Support/SID/action-history"
    if ! (set -eo pipefail
      umask 077
      mkdir -p "$archive" || exit 1
      for doc in "$old" "$tmp"; do
        sed -n '/^## SID action register$/,/^## /p' "$doc" > "$archive/.$$.tmp" || exit 1
        if [[ -s "$archive/.$$.tmp" ]]; then
          digest=$(shasum -a 256 < "$archive/.$$.tmp" | cut -d " " -f 1) || exit 1
          mv -n "$archive/.$$.tmp" "$archive/$digest.md" || exit 1
        fi
        rm -f "$archive/.$$.tmp" || exit 1
      done
    ) 2>>"$LOG"; then
      echo "$(ts) BLOCKED $f - SID action backup failed" >> "$LOG"
      rm -f "$tmp"
      result=1
      continue
    fi
  fi
  if mv -f "$tmp" "$DEST/$f" 2>>"$LOG"; then
    echo "$(ts) copied $f" >> "$LOG"
  else
    rm -f "$tmp" 2>/dev/null
    result=1
    echo "$(ts) FAILED $f" >> "$LOG"
  fi
done
exit "$result"
