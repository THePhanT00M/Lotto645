"use client"

import { useEffect } from "react"
import { useTranslation } from "@/components/i18n/locale-provider"
import MyNumbers from "@/components/lotto/my-numbers"
import NumberGrid from "@/components/lotto/number-grid"
import { SlipButton, SlipCard, SlipHeader } from "@/components/lotto/slip"
import { useNumberSelector, type SelectorMode } from "@/hooks/use-number-selector"
import { PICK_COUNT } from "@/lib/lotto/constants"
import { cn } from "@/lib/utils"

const MODES: readonly SelectorMode[] = ["select", "fix", "exclude"]

interface NumberSelectorProps {
  onSelectComplete: (numbers: number[]) => void
  onReset: () => void
  /** 다른 추첨기에서 넘어온 번호. 여섯 개면 그대로 받아 칠한다. */
  drawnNumbers?: number[]
  targetDrawNo?: number
}

/** 번호를 직접 고르거나, 꼭 넣을 번호와 뺄 번호를 정한 뒤 나머지를 자동으로 채우는 수동 추첨기. */
export default function NumberSelector({ onSelectComplete, onReset, drawnNumbers, targetDrawNo }: NumberSelectorProps) {
  const { t } = useTranslation()
  const copy = t.draw.manual
  const selector = useNumberSelector({ onComplete: onSelectComplete, onReset, targetDrawNo })
  const { selected, fixed, excluded, isComplete, applyNumbers } = selector
  const remaining = PICK_COUNT - selected.length

  useEffect(() => {
    if (drawnNumbers?.length === PICK_COUNT) applyNumbers(drawnNumbers)
  }, [applyNumbers, drawnNumbers])

  return (
      <div className="space-y-4">
        <SlipCard aria-labelledby="manual-title">
          <SlipHeader
              titleId="manual-title"
              eyebrow={copy.eyebrow}
              title={t.home.tabs.manual}
              aside={
                targetDrawNo !== undefined && (
                    <span className="text-slip-muted text-[13px] font-bold tabular-nums">{t.draw.drawNo(targetDrawNo)}</span>
                )
              }
          />

          <div role="radiogroup" aria-label={copy.modeLabel} className="grid grid-cols-3 gap-1.5 px-4 pt-5 sm:gap-2 sm:px-7">
            {MODES.map((mode) => {
              const isActive = selector.mode === mode

              return (
                  <button
                      key={mode}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => selector.setMode(mode)}
                      className={cn(
                          "flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-[4px] border px-1 py-2 text-center transition-colors",
                          "focus-visible:outline-slip-ink focus-visible:outline-2 focus-visible:outline-offset-2",
                          isActive ? "border-slip-ink bg-slip-ink text-white" : "border-slip-line-2 bg-slip-card text-slip-text hover:bg-slip-soft",
                      )}
                  >
                    <span className="text-sm font-bold">{copy.modes[mode]}</span>
                    <span className={cn("text-[11px] leading-tight sm:text-xs", isActive ? "text-white/85" : "text-slip-muted")}>
                      {copy.modes[`${mode}Hint`]}
                    </span>
                  </button>
              )
            })}
          </div>

          <NumberGrid
              selected={selected}
              fixed={fixed}
              excluded={excluded}
              onToggle={selector.toggle}
              isDisabled={selector.isDisabled}
          />

          <div className="border-slip-line bg-slip-soft flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 sm:px-7">
            <dl className="flex items-center gap-4 text-[13px]">
              <Count label={copy.counts.selected} value={`${selected.length}/${PICK_COUNT}`} />
              <Count label={copy.counts.fixed} value={String(fixed.length)} />
              <Count label={copy.counts.excluded} value={String(excluded.length)} tone="ink" />
            </dl>
            <div className="flex flex-[1_1_100%] gap-2 sm:flex-none">
              <SlipButton tone="outline" size="sm" onClick={selector.reset} className="flex-1 sm:flex-none">
                {copy.reset}
              </SlipButton>
              <SlipButton size="sm" onClick={selector.autoFill} disabled={isComplete} className="flex-[2_1_auto] sm:flex-none">
                {isComplete ? copy.done : copy.autoFill(remaining)}
              </SlipButton>
            </div>
          </div>
        </SlipCard>

        <MyNumbers numbers={selected} fixed={fixed} isSaved={isComplete} />
      </div>
  )
}

function Count({ label, value, tone }: { label: string; value: string; tone?: "ink" }) {
  return (
      <div className="flex items-baseline gap-1">
        <dt className="text-slip-muted">{label}</dt>
        <dd className={cn("font-bold tabular-nums", tone === "ink" ? "text-slip-ink" : "text-slip-text")}>{value}</dd>
      </div>
  )
}
