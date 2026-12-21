"use client"

import { AlertTriangle } from "lucide-react"
import { useMemo, useState } from "react"
import { useTranslation } from "@/components/i18n/locale-provider"
import { Ball } from "@/components/lotto/ball"
import { SlipCard, SlipHeader } from "@/components/lotto/slip"
import { useWinningDraws } from "@/hooks/use-winning-draws"
import { findMultiples, MULTIPLE_SIZES, type MultipleNumber, type MultipleSize } from "@/lib/lotto/analytics"
import { PICK_COUNT } from "@/lib/lotto/constants"
import { cn } from "@/lib/utils"

/** 처음에 보여 주는 조합 카드 수. 나머지는 더 보기로 편다. */
const PREVIEW_COUNT = 6

interface AnalysisPanelProps {
  /** 지금 탭에서 정한 번호. 여섯 개가 아니면 안내만 보인다. */
  numbers: readonly number[]
}

/** 세 추첨기가 함께 쓰는 분석. 고른 번호의 부분 조합이 지난 당첨번호에 몇 번 나왔는지 보여 준다. */
export default function AnalysisPanel({ numbers }: AnalysisPanelProps) {
  const { t } = useTranslation()
  const copy = t.analysis
  const { draws, isLoading } = useWinningDraws()
  const isReady = numbers.length === PICK_COUNT

  return (
      <SlipCard aria-labelledby="pattern-title">
        <SlipHeader titleId="pattern-title" size="md" title={copy.patternTitle} description={copy.comboHint} />

        <div className="px-4 py-5 sm:px-7">
          {!isReady ? (
              <p className="border-slip-line-2 text-slip-muted rounded-[4px] border border-dashed px-4 py-8 text-center text-[13px]">
                {copy.empty}
              </p>
          ) : isLoading ? (
              <div role="status" aria-label={copy.loading} aria-busy>
                <div className="is-sk" aria-hidden inert>
                  <PatternBody multiples={findMultiples([...numbers], [])} />
                </div>
              </div>
          ) : (
              <PatternBody key={numbers.join("-")} multiples={findMultiples([...numbers], draws)} />
          )}

          <div className="bg-slip-note text-slip-note-text mt-4 flex items-start gap-2.5 rounded-[4px] px-4 py-3 text-xs leading-relaxed">
            <AlertTriangle className="text-slip-note-icon mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <div>
              <p className="font-bold">{copy.noticeTitle}</p>
              <p>{copy.noticeReference(draws.length)}</p>
              <p>{copy.noticeRandom}</p>
            </div>
          </div>
        </div>
      </SlipCard>
  )
}

/** 크기별 요약 칸이 곧 탭이다. 누른 크기의 조합 카드를 아래에 깐다. 자리표시도 이 함수를 쓴다. */
function PatternBody({ multiples }: { multiples: readonly MultipleNumber[] }) {
  const { t } = useTranslation()
  const copy = t.analysis
  const [size, setSize] = useState<MultipleSize>(5)
  const [isExpanded, setIsExpanded] = useState(false)

  const hitCounts = useMemo(
      () => MULTIPLE_SIZES.map((each) => multiples.filter((item) => item.size === each && item.count > 0).length),
      [multiples],
  )
  const filtered = useMemo(() => multiples.filter((item) => item.size === size), [multiples, size])
  const visible = isExpanded ? filtered : filtered.slice(0, PREVIEW_COUNT)
  const hidden = filtered.length - PREVIEW_COUNT

  return (
      <>
        <div role="tablist" aria-label={copy.sizeLabel} className="border-slip-line bg-slip-line grid grid-cols-2 gap-px overflow-hidden rounded-[4px] border sm:grid-cols-4">
          {MULTIPLE_SIZES.map((each, index) => {
            const isActive = size === each

            return (
                <button
                    key={each}
                    type="button"
                    role="tab"
                    id={`pattern-tab-${each}`}
                    aria-selected={isActive}
                    aria-controls="pattern-panel"
                    onClick={() => {
                      setSize(each)
                      setIsExpanded(false)
                    }}
                    className={cn(
                        "flex flex-col items-start gap-0.5 px-3 py-3 text-left transition-colors sm:px-4",
                        "focus-visible:outline-slip-ink focus-visible:outline-2 focus-visible:-outline-offset-2",
                        isActive ? "bg-slip-ink-soft shadow-[inset_0_-2px_0_var(--slip-ink)]" : "bg-slip-card hover:bg-slip-soft",
                    )}
                >
                  <span className={cn("text-xs font-bold", isActive ? "text-slip-ink" : "text-slip-muted")}><sk-t>{copy.sizeTab(each)}</sk-t></span>
                  <span className="text-2xl leading-tight font-bold tabular-nums"><sk-t>{copy.hitValue(hitCounts[index])}</sk-t></span>
                  <span className="text-slip-muted text-xs"><sk-t>{copy.hitLabel}</sk-t></span>
                </button>
            )
          })}
        </div>

        <div role="tabpanel" id="pattern-panel" aria-labelledby={`pattern-tab-${size}`} className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {visible.map((item) => (
              <ComboCard key={item.numbers.join("-")} item={item} />
          ))}
        </div>

        {hidden > 0 && (
            <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() => setIsExpanded((value) => !value)}
                className="border-slip-line-2 text-slip-text-2 hover:bg-slip-soft mt-2 h-10 w-full rounded-[4px] border text-[13px] font-bold transition-colors"
            >
              <sk-t>{isExpanded ? copy.less : copy.more(hidden)}</sk-t>
            </button>
        )}
      </>
  )
}

/** 조합 하나와, 함께 나온 회차 목록. */
function ComboCard({ item }: { item: MultipleNumber }) {
  const { t } = useTranslation()
  const copy = t.analysis
  const hasHit = item.count > 0

  return (
      <div className={cn("rounded-[4px] border p-2.5 sm:p-3", hasHit ? "border-slip-ink-line bg-slip-ink-soft" : "border-slip-line")}>
        <div className="flex flex-wrap justify-center gap-[3px] sm:gap-1">
          {item.numbers.map((number) => (
              <Ball key={number} number={number} size="mini" />
          ))}
        </div>
        <p className={cn("mt-2 text-center text-xs", hasHit ? "text-slip-ink font-bold" : "text-slip-muted")}>
          <sk-t>{hasHit ? copy.together(item.count) : copy.neverTogether}</sk-t>
        </p>
        {hasHit && (
            <ul className="bg-slip-card border-slip-ink-line mt-2 max-h-[7.25rem] overflow-y-auto rounded-[3px] border px-2.5 text-xs tabular-nums [scrollbar-width:thin]">
              {item.appearances.map((appearance) => (
                  <li key={appearance.drawNo} className="border-slip-line flex items-center justify-between gap-2 border-t py-1.5 first:border-t-0">
                    <span className="font-bold"><sk-t>{copy.appearedDraw(appearance.drawNo)}</sk-t></span>
                    <span className="text-slip-muted"><sk-t>{appearance.date}</sk-t></span>
                  </li>
              ))}
            </ul>
        )}
      </div>
  )
}
