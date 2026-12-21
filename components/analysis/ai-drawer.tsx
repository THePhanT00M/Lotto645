"use client"

import { ArrowRight, Minus, Plus, Sparkles } from "lucide-react"
import { useState } from "react"
import RecommendationCard from "@/components/analysis/recommendation-card"
import { useTranslation } from "@/components/i18n/locale-provider"
import { SlipButton, SlipCard, SlipHeader } from "@/components/lotto/slip"
import { useDrawPrizes } from "@/hooks/use-draw-prizes"
import { useRecommendationEngine } from "@/hooks/use-recommendation-engine"
import { useWinningDraws } from "@/hooks/use-winning-draws"
import { MAX_SET_SIZE, type EngineStats, type Recommendation } from "@/lib/lotto/engine"
import { fetchAvoidInfo, recordPick } from "@/lib/lotto/pick-log"
import { cn } from "@/lib/utils"

/** 스켈레톤이 화면에 그려질 틈을 주는 최소 지연 */
const GENERATE_DELAY_MS = 30

const gameName = (index: number) => String.fromCharCode(65 + index)

interface AiDrawerProps {
  /** 지금 자세히 보고 있는 게임의 번호. 아래 공통 분석이 이 번호를 본다. */
  onNumbersChange: (numbers: number[]) => void
  /** 고른 게임을 수동 추첨기로 넘긴다. */
  onHandoff: (numbers: number[]) => void
  targetDrawNo?: number
}

/** 많은 분이 고르지 않을 조합을 게임마다 겹치지 않게 추천하는 AI 추첨기. */
export default function AiDrawer({ onNumbersChange, onHandoff, targetDrawNo }: AiDrawerProps) {
  const { t } = useTranslation()
  const copy = t.analysis.recommendation
  const { draws, latestDrawNo } = useWinningDraws()
  const { prizes, isLoading: isPrizesLoading } = useDrawPrizes()
  // 학습은 워커에서 한 번만 하고, 이후 추천은 그 엔진을 다시 쓴다.
  const engine = useRecommendationEngine(draws, prizes)

  const [setSize, setSetSize] = useState(1)
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [selected, setSelected] = useState(0)
  const [stats, setStats] = useState<EngineStats | null>(null)
  /** 이번 회차에 이미 나간 조합 수. 생성 중 자리표시가 제외 문장 유무까지 실제와 맞춘다. */
  const [avoidedCount, setAvoidedCount] = useState(0)
  const [isGenerating, setIsGenerating] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)

  const current = recommendations[selected]
  const hasResult = recommendations.length > 0 && stats !== null

  const select = (index: number) => {
    setSelected(index)
    const numbers = recommendations[index]?.numbers
    if (numbers) onNumbersChange(numbers)
  }

  const handleRecommend = async () => {
    // 1. 자리표시가 먼저 그려지도록 상태를 바꾼 뒤 잠깐 양보
    setIsGenerating(true)
    setHasFailed(false)
    await new Promise((resolve) => setTimeout(resolve, GENERATE_DELAY_MS))

    // 2. 이번 회차에 이미 내보낸 조합을 받아 같은 번호를 다시 추천하지 않음
    const drawNo = targetDrawNo ?? latestDrawNo + 1
    const avoid = await fetchAvoidInfo(drawNo)
    setAvoidedCount(avoid?.combinations.length ?? 0)

    try {
      // 3. 추천 + 첫 게임을 아래 분석에 넘김
      const result = await engine.recommend(setSize, avoid)
      setRecommendations(result.recommendations)
      setSelected(0)
      setStats(result.stats)
      onNumbersChange(result.recommendations[0]?.numbers ?? [])

      // 4. 게임마다 번호와 추천 근거를 기록. 나중에 이 기록만으로 다시 학습할 수 있다.
      for (const recommendation of result.recommendations) {
        void recordPick({ numbers: recommendation.numbers, source: "ai", drawNo, insight: { recommendation, stats: result.stats } })
      }
    } catch (error) {
      console.error("추천을 만들지 못했습니다:", error)
      setHasFailed(true)
    } finally {
      setIsGenerating(false)
    }
  }

  const intro = (() => {
    if (stats) return stats.trainedDraws > 0 ? copy.intro(stats.trainedDraws) : copy.introWithoutCrowd
    return prizes.length > 0 ? copy.intro(prizes.length) : copy.introPending
  })()

  return (
      <SlipCard aria-labelledby="ai-title">
        <SlipHeader
            titleId="ai-title"
            eyebrow={copy.eyebrow}
            title={t.home.tabs.ai}
            aside={
              targetDrawNo !== undefined && (
                  <span className="text-slip-muted text-[13px] font-bold tabular-nums">{t.draw.drawNo(targetDrawNo)}</span>
              )
            }
        />

        <div className="px-4 py-5 sm:px-7">
          <p className="text-slip-text-2 text-sm leading-relaxed">{intro}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
            <p className="text-slip-text flex-[1_1_100%] text-[15px] font-bold sm:flex-none">{copy.ask}</p>
            <SetSizeStepper value={setSize} onChange={setSetSize} disabled={isGenerating} />
            <SlipButton
                onClick={() => void handleRecommend()}
                disabled={isGenerating || isPrizesLoading}
                className="flex-1 sm:ml-auto sm:flex-none"
            >
              <Sparkles className={cn("h-4 w-4", isGenerating && "animate-spin")} aria-hidden />
              {isGenerating ? copy.generating : copy.recommend}
            </SlipButton>
          </div>
          {hasFailed && (
              <p role="alert" className="text-slip-ink-text mt-3 text-[13px]">{copy.failed}</p>
          )}
        </div>

        <RecommendationCard
            recommendations={recommendations}
            selected={selected}
            setSize={setSize}
            avoidedCount={avoidedCount}
            stats={stats}
            isGenerating={isGenerating}
            onSelect={select}
        />

        {hasResult && !isGenerating && current && (
            <>
              <p className="border-slip-ink-line bg-slip-ink-soft text-slip-ink-text border-t px-4 py-3 text-xs leading-relaxed sm:px-7">
                {copy.disclaimer}
              </p>
              <div className="border-slip-line bg-slip-soft flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t px-4 py-3 sm:px-7">
                <p className="text-slip-text-2 text-[13px]">{copy.handoffQuestion(gameName(selected))}</p>
                <SlipButton tone="outline" size="sm" onClick={() => onHandoff(current.numbers)}>
                  {t.draw.handoff}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </SlipButton>
              </div>
            </>
        )}
      </SlipCard>
  )
}

/** 한 번에 받을 게임 수. 여러 게임이면 서로 번호가 겹치지 않게 짠다. */
function SetSizeStepper({ value, onChange, disabled }: { value: number; onChange: (size: number) => void; disabled: boolean }) {
  const { t } = useTranslation()
  const copy = t.analysis.recommendation
  const step = (delta: number) => onChange(Math.min(MAX_SET_SIZE, Math.max(1, value + delta)))
  const stepClass =
      "text-slip-muted hover:bg-slip-card hover:text-slip-text flex h-9 w-9 items-center justify-center rounded-[3px] transition-colors disabled:pointer-events-none disabled:opacity-30"

  return (
      <div role="group" aria-label={copy.setSize} className="border-slip-line-2 bg-slip-sunken flex h-11 shrink-0 items-center rounded-[4px] border px-1">
        <button type="button" aria-label={copy.setSizeLess} disabled={disabled || value <= 1} onClick={() => step(-1)} className={stepClass}>
          <Minus className="h-4 w-4" />
        </button>
        <span aria-live="polite" className="text-slip-text min-w-16 text-center text-[15px] font-bold tabular-nums">
          {copy.setSizeOption(value)}
        </span>
        <button type="button" aria-label={copy.setSizeMore} disabled={disabled || value >= MAX_SET_SIZE} onClick={() => step(1)} className={stepClass}>
          <Plus className="h-4 w-4" />
        </button>
      </div>
  )
}
