"use client"

import { useTranslation } from "@/components/i18n/locale-provider"
import { ALL_NUMBERS } from "@/lib/lotto/constants"
import { MAX_SET_SIZE, type Recommendation } from "@/lib/lotto/engine"
import { cn } from "@/lib/utils"

const gameName = (index: number) => String.fromCharCode(65 + index)

interface LottoSlipProps {
  recommendations: readonly Recommendation[]
  selected: number
  onSelect: (index: number) => void
}

/** 실제 용지처럼 A~E 다섯 자리를 고정해 두고, 받은 게임만큼 칠한다. 게임을 누르면 아래 설명이 바뀐다. */
export default function LottoSlip({ recommendations, selected, onSelect }: LottoSlipProps) {
  const { t } = useTranslation()
  const copy = t.analysis.recommendation

  return (
      <ol
          aria-label={copy.games}
          className="grid snap-x scroll-px-4 grid-cols-[repeat(5,132px)] gap-2 overflow-x-auto px-4 py-4 sm:grid-cols-5 sm:overflow-visible sm:px-7"
      >
        {Array.from({ length: MAX_SET_SIZE }, (_, index) => {
          const item = recommendations[index]

          if (!item) {
            return (
                <li key={index} aria-hidden className="border-slip-line-2 flex min-h-[150px] snap-start items-start rounded-[4px] border border-dashed p-2">
                  <span className="text-slip-faint text-xs font-bold">{gameName(index)}</span>
                </li>
            )
          }

          const isSelected = index === selected
          const marked = new Set(item.numbers)
          const sorted = [...item.numbers].sort((a, b) => a - b)

          return (
              <li key={sorted.join()} className="snap-start">
                <button
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={copy.ticket(gameName(index), sorted.join(", "))}
                    onClick={() => onSelect(index)}
                    className={cn(
                        "bg-slip-card flex w-full flex-col gap-2 rounded-[4px] border p-2 text-left transition-colors",
                        "focus-visible:outline-slip-ink focus-visible:outline-2 focus-visible:outline-offset-2",
                        isSelected ? "border-slip-ink outline-slip-ink outline-1" : "border-slip-ink-line hover:border-slip-ink/60",
                    )}
                >
                  <span className="flex items-center justify-between gap-1">
                    <span
                        data-sk-tone
                        className={cn(
                            "flex h-5 w-5 items-center justify-center rounded-[2px] text-xs font-bold",
                            isSelected ? "bg-slip-ink text-white" : "bg-slip-ink-soft text-slip-ink",
                        )}
                    >
                      <sk-t>{gameName(index)}</sk-t>
                    </span>
                    {item.popularityPercentile !== null && (
                        <span className="text-slip-muted truncate text-[10px]">
                          <sk-t>{copy.crowdValue(Math.round(item.popularityPercentile * 100))}</sk-t>
                        </span>
                    )}
                  </span>
                  <span aria-hidden className="grid grid-cols-7 gap-0.5">
                    {ALL_NUMBERS.map((number) => (
                        <span
                            key={number}
                            data-sk-tone={marked.has(number) || undefined}
                            className={cn(
                                "flex aspect-[4/5] items-center justify-center rounded-[1px] text-[8px] leading-none tabular-nums",
                                marked.has(number) ? "bg-slip-mark text-slip-mark-text font-bold" : "border-slip-ink-line text-slip-ink/70 border",
                            )}
                        >
                          <sk-t data-sk-digits>{number}</sk-t>
                        </span>
                    ))}
                  </span>
                  <span className="flex justify-between px-0.5 text-[11px] font-bold tabular-nums">
                    {sorted.map((number) => (
                        <sk-t key={number} data-sk-digits>{String(number).padStart(2, "0")}</sk-t>
                    ))}
                  </span>
                </button>
              </li>
          )
        })}
      </ol>
  )
}
