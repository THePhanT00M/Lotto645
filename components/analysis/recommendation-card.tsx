"use client"

import type { ReactNode } from "react"
import LottoSlip from "@/components/analysis/lotto-slip"
import PaperPattern from "@/components/analysis/paper-pattern"
import { useTranslation } from "@/components/i18n/locale-provider"
import { Ball } from "@/components/lotto/ball"
import { independentHitRate, SPREAD_HIT_RATE, type EngineStats, type Recommendation } from "@/lib/lotto/engine"
import { extractFeatures } from "@/lib/lotto/features"

interface RecommendationCardProps {
  /** 서로 번호가 겹치지 않는 추천 게임들 */
  recommendations: readonly Recommendation[]
  selected: number
  /** 생성 중 자리표시에 그릴 게임 수 */
  setSize: number
  /** 이번 회차에 이미 나간 조합 수. 자리표시의 제외 문장 유무를 실제와 맞춘다. */
  avoidedCount: number
  stats: EngineStats | null
  isGenerating: boolean
  onSelect: (index: number) => void
}

// 생성 중 자리표시 값. 글자만 가리므로 줄 수가 실제와 같으면 된다.
const PLACEHOLDER_SETS = [
  [3, 18, 25, 29, 31, 40],
  [1, 9, 14, 22, 36, 44],
  [5, 11, 19, 27, 33, 42],
  [2, 8, 16, 24, 35, 41],
  [6, 13, 20, 28, 37, 45],
]

const PLACEHOLDER_DRAW = { drawNo: 1241, date: "2026-09-12", numbers: [7, 13, 16, 23, 24, 43] }

const placeholderOf = (numbers: number[], avoidedCount: number): Recommendation => ({
  numbers,
  features: extractFeatures(numbers),
  popularity: 0,
  popularityPercentile: 0.2,
  nearestDraw: { ...PLACEHOLDER_DRAW, distance: 1 },
  closestPastDraw: { ...PLACEHOLDER_DRAW, overlap: 3 },
  avoidedCount,
})

const PLACEHOLDER_STATS: EngineStats = {
  drawCount: 1241,
  trainedDraws: 1241,
  featureCount: 66,
  maxPastOverlap: 4,
  maxPercentile: 0.4,
  validation: { draws: 248, correlation: 0.25, quietDraws: 99, quietShare: 0.9, allShare: 0.97 },
  trainMs: 300,
}

const gameName = (index: number) => String.fromCharCode(65 + index)

/** 추천 게임 용지와, 고른 게임을 사람들이 얼마나 고를지에 대한 예측. */
export default function RecommendationCard({
  recommendations,
  selected,
  setSize,
  avoidedCount,
  stats,
  isGenerating,
  onSelect,
}: RecommendationCardProps) {
  const { t } = useTranslation()

  if (isGenerating) {
    return (
        <div role="status" aria-label={t.analysis.recommendation.building} aria-busy>
          <div className="is-sk" aria-hidden inert>
            <RecommendationBody
                recommendations={PLACEHOLDER_SETS.slice(0, setSize).map((numbers) => placeholderOf(numbers, avoidedCount))}
                selected={0}
                stats={PLACEHOLDER_STATS}
                onSelect={() => {}}
            />
          </div>
        </div>
    )
  }

  if (recommendations.length === 0 || !stats) return null

  return <RecommendationBody recommendations={recommendations} selected={selected} stats={stats} onSelect={onSelect} />
}

interface RecommendationBodyProps {
  recommendations: readonly Recommendation[]
  selected: number
  stats: EngineStats
  onSelect: (index: number) => void
}

/** 본문. 생성 중 자리표시도 이 함수를 자리표시 값으로 부르므로 글자는 모두 <sk-t> 로 감싼다. */
function RecommendationBody({ recommendations, selected, stats, onSelect }: RecommendationBodyProps) {
  const { t } = useTranslation()
  const copy = t.analysis.recommendation
  const count = recommendations.length
  const recommendation = recommendations[selected] ?? recommendations[0]
  const { numbers, features, popularityPercentile, nearestDraw, closestPastDraw, avoidedCount } = recommendation
  const { validation } = stats
  const percent = (rate: number) => (rate * 100).toFixed(1)
  const sorted = [...numbers].sort((a, b) => a - b)

  return (
      <div className="border-slip-line border-t">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 pt-5 sm:px-7">
          <p className="text-[15px] font-bold">
            <sk-t>{copy.setTitle(count)}</sk-t>
            <span className="text-slip-muted ml-2 text-xs font-normal"><sk-t>{copy.setNote}</sk-t></span>
          </p>
          <p className="text-slip-muted text-xs">
            <sk-t>{copy.setOdds}</sk-t>{" "}
            <strong className="text-slip-ink text-sm font-bold tabular-nums"><sk-t>{percent(SPREAD_HIT_RATE[count])}%</sk-t></strong>
            <span className="ml-1"><sk-t>· {copy.setOddsBase(percent(independentHitRate(count)))}</sk-t></span>
          </p>
        </div>

        <LottoSlip recommendations={recommendations} selected={selected} onSelect={onSelect} />

        <div className="border-slip-line border-t px-4 py-5 sm:px-7">
          <div className="flex flex-wrap items-center gap-3">
            <span data-sk-tone className="bg-slip-ink flex h-7 w-7 items-center justify-center rounded-[3px] text-sm font-bold text-white">
              <sk-t>{gameName(selected)}</sk-t>
            </span>
            <ol aria-label={copy.ticket(gameName(selected), sorted.join(", "))} className="flex flex-wrap gap-1.5 sm:gap-2">
              {sorted.map((number) => (
                  <li key={number}><Ball number={number} size="slip" /></li>
              ))}
            </ol>
          </div>

          <div className="mt-5 grid grid-cols-1 items-start gap-3 md:grid-cols-[17rem_1fr]">
            <Panel title={copy.shape}>
              <PaperPattern numbers={numbers} compare={nearestDraw?.numbers} className="mx-auto w-full max-w-[320px]" />
              {nearestDraw && (
                  <p className="text-slip-muted mt-2 text-xs leading-relaxed"><sk-t>{copy.nearest(nearestDraw.drawNo, nearestDraw.date)}</sk-t></p>
              )}
            </Panel>

            <div className="grid grid-cols-1 gap-3">
              {popularityPercentile !== null && <CrowdBar percentile={popularityPercentile} />}
              <Panel title={copy.pastDistance}>
                <p className="text-slip-muted text-xs leading-relaxed">
                  <sk-t>
                    {closestPastDraw
                        ? copy.overlap(closestPastDraw.drawNo, closestPastDraw.overlap, stats.maxPastOverlap)
                        : copy.noOverlap}
                    {closestPastDraw && avoidedCount > 0 && <> {copy.avoided(avoidedCount)}</>}
                  </sk-t>
                </p>
              </Panel>
              {validation && validation.quietDraws > 0 && (
                  <Panel title={copy.validation}>
                    <p className="text-slip-muted text-xs leading-relaxed">
                      <sk-t>
                        {copy.validationLine(
                            validation.draws,
                            validation.quietDraws,
                            validation.quietShare.toFixed(2),
                            validation.allShare.toFixed(2),
                        )}
                      </sk-t>
                    </p>
                  </Panel>
              )}
              <Panel title={copy.metrics}>
                <dl className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-xs sm:grid-cols-2">
                  <Metric label={copy.metricNames.hullArea} value={features.hullArea.toFixed(1)} />
                  <Metric label={copy.metricNames.mstLength} value={features.mstLength.toFixed(1)} />
                  <Metric label={copy.metricNames.eccentricity} value={features.eccentricity.toFixed(2)} />
                  <Metric label={copy.metricNames.nearestMean} value={features.nearestMean.toFixed(2)} />
                  <Metric label={copy.metricNames.rowsUsed} value={copy.lines(features.rowsUsed)} />
                  <Metric label={copy.metricNames.columnsUsed} value={copy.lines(features.columnsUsed)} />
                </dl>
              </Panel>
            </div>
          </div>
        </div>
      </div>
  )
}

function Panel({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
      <section className="border-slip-line rounded-[4px] border p-3 sm:p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h4 className="text-[13px] font-bold"><sk-t>{title}</sk-t></h4>
          {aside}
        </div>
        {children}
      </section>
  )
}

/** 무작위 조합과 견준 인기 순위. 막대가 짧을수록 덜 고르는 조합이다. */
function CrowdBar({ percentile }: { percentile: number }) {
  const { t } = useTranslation()
  const copy = t.analysis.recommendation
  const percent = Math.round(percentile * 100)

  return (
      <Panel title={copy.crowd} aside={<span className="text-slip-ink text-[13px] font-bold"><sk-t>{copy.crowdValue(percent)}</sk-t></span>}>
        <div className="bg-slip-line h-1.5 overflow-hidden rounded-full">
          <div data-sk-tone className="bg-slip-ink h-full rounded-full" style={{ width: `${Math.max(2, percent)}%` }} />
        </div>
        <p className="text-slip-muted mt-2 text-xs leading-relaxed"><sk-t>{copy.crowdHint}</sk-t></p>
      </Panel>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
      <div className="border-slip-line flex justify-between gap-3 border-b border-dashed py-1 last:border-0 sm:[&:nth-last-child(2)]:border-0">
        <dt className="text-slip-muted"><sk-t>{label}</sk-t></dt>
        <dd className="font-bold tabular-nums"><sk-t>{value}</sk-t></dd>
      </div>
  )
}
