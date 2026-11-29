#!/bin/zsh
# Mirror the continuity docs from the repo to ~/Trading Indicators/continuity (synced by Google Drive).
# Run by launchd (com.davidmackinnon.continuity-icloud-mirror, every 15 min) - NOT by a git hook,
# (iCloud dropped 29 Nov 2026: Bitdefender Safe Files was blocking the writes.)
SRC="$HOME/tradingview-mcp-jackson"
DEST="$HOME/Trading Indicators/continuity"   # Google Drive syncs ~/Trading Indicators (29 Nov 2026); iCloud dropped - Bitdefender Safe Files blocks zsh writes there
LOG="$HOME/Library/Logs/continuity-icloud-mirror.log"
ts() { date '+%Y-%m-%d %H:%M:%S'; }
mkdir -p "$DEST"
for f in SID_Project_Continuity.md LORP_Project_Continuity.md STRATEGIES.md; do
  [ -f "$SRC/$f" ] || continue
  # skip if unchanged
  if [ -f "$DEST/$f" ] && cmp -s "$SRC/$f" "$DEST/$f" 2>/dev/null; then continue; fi
  # make sure an evicted (optimised-storage) copy is downloaded before overwriting
  [ -f "$DEST/$f" ] && true
  if cat "$SRC/$f" > "$DEST/$f.tmp" 2>>"$LOG" && mv -f "$DEST/$f.tmp" "$DEST/$f" 2>>"$LOG"; then
    echo "$(ts) copied $f" >> "$LOG"
  else
    rm -f "$DEST/$f.tmp" 2>/dev/null
    echo "$(ts) FAILED $f" >> "$LOG"
  fi
done
exit 0
