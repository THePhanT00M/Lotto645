"use client"

import { ALL_NUMBERS } from "@/lib/lotto/constants"
import { GRID_COLUMNS, GRID_ROWS, toGridPoint } from "@/lib/lotto/grid"
import { useTranslation } from "@/components/i18n/locale-provider"

/** 한 칸의 크기와 간격 (SVG 좌표) */
const CELL = 40
const GAP = 6

/** 칸에 적히는 번호 크기 */
const CELL_FONT = 13

/** 그림 바깥 여백. 칸 테두리가 잘리지 않을 만큼만 둔다. */
const PADDING = 2

const STEP = CELL + GAP
const WIDTH = PADDING * 2 + GRID_COLUMNS * STEP - GAP
const HEIGHT = PADDING * 2 + GRID_ROWS * STEP - GAP

/** 칸의 중심 좌표 */
const centerOf = (number: number) => {
  const { col, row } = toGridPoint(number)
  return { x: PADDING + col * STEP + CELL / 2, y: PADDING + row * STEP + CELL / 2 }
}

interface PaperPatternProps {
  numbers: readonly number[]
  /** 비교용으로 옅게 겹쳐 그릴 과거 회차 번호 */
  compare?: readonly number[]
  className?: string
}

/** 용지 위에 번호를 칠하고 작은 번호부터 이어, 추천 근거인 "용지 위 모양"을 눈으로 보여 준다. */
export default function PaperPattern({ numbers, compare, className }: PaperPatternProps) {
  const { t } = useTranslation()
  const selected = new Set(numbers)
  const path = [...numbers].sort((a, b) => a - b).map(centerOf)
  const comparePath = compare ? [...compare].sort((a, b) => a - b).map(centerOf) : []

  return (
      <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className={className}
          role="img"
          aria-label={t.analysis.slipLabel([...numbers].sort((a, b) => a - b).join(", "))}
          // 칸이 곧 골격이라, 스켈레톤에서는 칸만 남기고 번호·선·마킹을 가린다. (app/globals.css)
          data-sk-graphic
      >
        {ALL_NUMBERS.map((number) => {
          const { col, row } = toGridPoint(number)
          const isSelected = selected.has(number)

          return (
              <g key={number}>
                <rect
                    x={PADDING + col * STEP}
                    y={PADDING + row * STEP}
                    width={CELL}
                    height={CELL}
                    rx={3}
                    className="fill-slip-ink-soft"
                />
                {isSelected && (
                    <rect
                        data-sk-mark
                        x={PADDING + col * STEP}
                        y={PADDING + row * STEP}
                        width={CELL}
                        height={CELL}
                        rx={3}
                        className="fill-slip-mark"
                    />
                )}
                <text
                    x={PADDING + col * STEP + CELL / 2}
                    y={PADDING + row * STEP + CELL / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className={isSelected ? "fill-slip-mark-text font-bold" : "fill-slip-ink opacity-70"}
                    fontSize={CELL_FONT}
                >
                  {number}
                </text>
              </g>
          )
        })}

        {/* 비교 회차는 뒤쪽에 옅게 깔아 둔다. */}
        {comparePath.length > 1 && (
            <polyline
                points={comparePath.map((p) => `${p.x},${p.y}`).join(" ")}
                className="stroke-slip-faint fill-none"
                strokeWidth={2}
                strokeDasharray="5 4"
                strokeLinejoin="round"
            />
        )}

        {path.length > 1 && (
            <polyline
                points={path.map((p) => `${p.x},${p.y}`).join(" ")}
                className="stroke-slip-ink fill-none"
                strokeWidth={2.5}
                strokeLinejoin="round"
                strokeLinecap="round"
            />
        )}
      </svg>
  )
}
