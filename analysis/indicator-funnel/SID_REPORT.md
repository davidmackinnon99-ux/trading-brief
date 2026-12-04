# SID Indicator Test v1.0

Run 2026-12-04 19:26. 2503 SID trades (1044 long / 1459 short), 118 skipped (no price data / <210 bars history).

## A) Indicator state at the SID signal — WITH vs AGAINST the trade

Recorded SID returns (trades_all.csv). p = chance a random split of the same trades shows a gap this big;
p < 0.05 = unlikely to be luck.

| Side  | Indicator state at SID signal | N with | WR with | Avg with | N against | WR against | Avg against | p (chance) |
| ----- | ----------------------------- | ------ | ------- | -------- | --------- | ---------- | ----------- | ---------- |
| long  | EMA 200 (price vs EMA200)     | 253    | 75.1    | +0.29    | 791       | 74.6       | +1.30       | 0.041      |
| long  | EMA 9/21 (9 vs 21)            | 1      | 100.0   | +0.94    | 1043      | 74.7       | +1.06       | —          |
| long  | NW kernel (rising vs falling) | 3      | 100.0   | +5.96    | 1041      | 74.6       | +1.04       | —          |
| long  | Donchian 20 (price vs mid)    | 75     | 64.0    | -0.39    | 969       | 75.5       | +1.17       | 0.061      |
| short | EMA 200 (price vs EMA200)     | 99     | 63.6    | -1.18    | 1360      | 62.6       | -0.56       | 0.495      |
| short | EMA 9/21 (9 vs 21)            | 2      | 50.0    | -0.41    | 1457      | 62.7       | -0.60       | —          |
| short | NW kernel (rising vs falling) | 8      | 75.0    | +1.09    | 1451      | 62.6       | -0.61       | —          |
| short | Donchian 20 (price vs mid)    | 72     | 68.1    | -3.70    | 1387      | 62.4       | -0.44       | 0.035      |

## B1) Exits, no stop — matches the recorded SID history (RSI-50 exit date matches 86% of trades)

| Side  | Exit   | Trades | Win% | Avg%  | PF   | Bars | Stopped% |
| ----- | ------ | ------ | ---- | ----- | ---- | ---- | -------- |
| long  | RSI50  | 1044   | 73.5 | +1.96 | 2.20 | 16.7 | 0.0      |
| long  | MACD0  | 1044   | 62.8 | +4.98 | 2.63 | 63.9 | 0.0      |
| long  | EMA921 | 1044   | 61.4 | +4.31 | 2.49 | 51.1 | 0.0      |
| long  | KERN   | 1044   | 54.4 | +1.63 | 1.81 | 21.4 | 0.0      |
| long  | DONCH  | 1044   | 39.8 | +2.08 | 1.69 | 24.8 | 0.0      |
| short | RSI50  | 1459   | 57.9 | -0.76 | 0.71 | 20.5 | 0.0      |
| short | MACD0  | 1459   | 41.7 | -3.04 | 0.47 | 61.8 | 0.0      |
| short | EMA921 | 1459   | 41.3 | -2.36 | 0.51 | 50.0 | 0.0      |
| short | KERN   | 1459   | 40.6 | -1.20 | 0.56 | 21.1 | 0.0      |
| short | DONCH  | 1459   | 23.7 | -1.30 | 0.55 | 17.1 | 0.0      |

Paired: each exit minus RSI-50 on the same trade (bootstrap 95% interval).

| Side  | Exit vs RSI50 | Avg diff % | 95% low | 95% high | Better on % |
| ----- | ------------- | ---------- | ------- | -------- | ----------- |
| long  | MACD0         | +3.02      | +1.84   | +4.20    | 44.7        |
| long  | EMA921        | +2.35      | +1.27   | +3.60    | 41.6        |
| long  | KERN          | -0.33      | -0.79   | +0.16    | 30.1        |
| long  | DONCH         | +0.12      | -0.85   | +1.27    | 32.2        |
| short | MACD0         | -2.28      | -2.97   | -1.63    | 29.0        |
| short | EMA921        | -1.61      | -2.22   | -1.06    | 27.8        |
| short | KERN          | -0.44      | -0.88   | +0.07    | 27.7        |
| short | DONCH         | -0.55      | -1.08   | +0.04    | 33.3        |

## B2) Exits WITH the swing-stop proxy (sensitivity check)

| Side  | Exit   | Trades | Win% | Avg%  | PF   | Bars | Stopped% |
| ----- | ------ | ------ | ---- | ----- | ---- | ---- | -------- |
| long  | RSI50  | 1044   | 54.2 | +0.88 | 1.40 | 9.4  | 44.1     |
| long  | MACD0  | 1044   | 38.1 | +2.32 | 1.78 | 29.6 | 55.1     |
| long  | EMA921 | 1044   | 40.0 | +2.17 | 1.78 | 25.1 | 51.7     |
| long  | KERN   | 1044   | 44.0 | +0.83 | 1.39 | 13.2 | 38.5     |
| long  | DONCH  | 1044   | 35.0 | +1.89 | 1.68 | 21.9 | 45.3     |
| short | RSI50  | 1459   | 36.5 | -0.58 | 0.72 | 7.5  | 62.2     |
| short | MACD0  | 1459   | 21.5 | -1.27 | 0.52 | 16.3 | 73.5     |
| short | EMA921 | 1459   | 23.2 | -1.16 | 0.54 | 14.2 | 70.0     |
| short | KERN   | 1459   | 29.1 | -0.84 | 0.57 | 8.6  | 55.9     |
| short | DONCH  | 1459   | 19.5 | -1.08 | 0.57 | 13.7 | 63.1     |

Paired: each exit minus RSI-50 on the same trade (bootstrap 95% interval).

| Side  | Exit vs RSI50 | Avg diff % | 95% low | 95% high | Better on % |
| ----- | ------------- | ---------- | ------- | -------- | ----------- |
| long  | MACD0         | +1.43      | +0.50   | +2.54    | 21.9        |
| long  | EMA921        | +1.28      | +0.38   | +2.41    | 21.6        |
| long  | KERN          | -0.05      | -0.42   | +0.37    | 20.6        |
| long  | DONCH         | +1.01      | +0.10   | +2.08    | 23.9        |
| short | MACD0         | -0.69      | -0.96   | -0.39    | 8.9         |
| short | EMA921        | -0.58      | -0.86   | -0.31    | 9.3         |
| short | KERN          | -0.26      | -0.49   | -0.02    | 13.8        |
| short | DONCH         | -0.50      | -0.78   | -0.23    | 15.4        |
