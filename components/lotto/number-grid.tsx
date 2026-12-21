"use client"

import { Lock } from "lucide-react"
import { useTranslation } from "@/components/i18n/locale-provider"
import { ALL_NUMBERS } from "@/lib/lotto/constants"
import { cn } from "@/lib/utils"

/** 제외한 칸에 긋는 빗금 */
const HATCH = {
  backgroundImage: "repeating-linear-gradient(135deg, transparent 0 5px, var(--slip-line-2) 5px 6px)",
}

interface NumberGridProps {
  selected: readonly number[]
  fixed: readonly number[]
  excluded: readonly number[]
  onToggle: (number: number) => void
  isDisabled: (number: number) => boolean
}

/**
 * 1~45 마킹 용지. 실제 용지처럼 한 줄에 7칸씩 놓는다.
 * 고른 칸은 먹색으로 칠하고, 고정한 칸에는 태그를, 제외한 칸에는 빗금을 긋는다.
 */
export default function NumberGrid({ selected, fixed, excluded, onToggle, isDisabled }: NumberGridProps) {
  const { t } = useTranslation()
  const copy = t.draw.manual

  return (
      <div
          role="group"
          aria-label={copy.grid}
          className="grid grid-cols-7 gap-x-1.5 gap-y-4 px-4 py-6 sm:gap-x-3 sm:gap-y-5 sm:px-7 sm:py-7"
      >
        {ALL_NUMBERS.map((number) => {
          const isFixed = fixed.includes(number)
          const isExcluded = excluded.includes(number)
          const isMarked = selected.includes(number)
          const disabled = isDisabled(number)
          const state = isFixed ? copy.states.fixed : isExcluded ? copy.states.excluded : isMarked ? copy.states.selected : null

          return (
              <button
                  key={number}
                  type="button"
                  onClick={() => onToggle(number)}
                  disabled={disabled}
                  aria-pressed={isMarked || isExcluded}
                  aria-label={state ? `${copy.cell(number)}, ${state}` : copy.cell(number)}
                  style={isExcluded ? HATCH : undefined}
                  className={cn(
                      "relative flex h-10 items-center justify-center rounded-[3px] border text-[15px] font-semibold tabular-nums transition-colors sm:h-11",
                      "focus-visible:outline-slip-ink focus-visible:outline-2 focus-visible:outline-offset-2",
                      isMarked && "border-slip-mark bg-slip-mark text-slip-mark-text",
                      isFixed && "outline-slip-ink outline-2 outline-offset-2",
                      isExcluded && "border-slip-line-2 text-slip-faint line-through",
                      !isMarked && !isExcluded && "border-slip-ink/45 text-slip-ink hover:bg-slip-ink-soft",
                      disabled && !isMarked && !isExcluded && "cursor-not-allowed opacity-35 hover:bg-transparent",
                      disabled && (isMarked || isExcluded) && "cursor-default",
                  )}
              >
                {number}
                {isFixed && (
                    <span
                        aria-hidden
                        className="bg-slip-ink absolute -top-2.5 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-[2px] px-1 text-[10px] leading-4 font-bold whitespace-nowrap text-white no-underline"
                    >
                      <Lock className="h-2.5 w-2.5" strokeWidth={3} />
                      {copy.fixedTag}
                    </span>
                )}
              </button>
          )
        })}
      </div>
  )
}
