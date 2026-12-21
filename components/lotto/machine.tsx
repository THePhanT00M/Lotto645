"use client"

import { motion } from "framer-motion"
import { useTranslation } from "@/components/i18n/locale-provider"
import { Ball } from "@/components/lotto/ball"
import MachineCanvas from "@/components/lotto/machine-canvas"
import { SlipButton, SlipCard, SlipHeader, StatusRow } from "@/components/lotto/slip"
import { useLottoMachine } from "@/hooks/use-lotto-machine"
import { PICK_COUNT } from "@/lib/lotto/constants"
import { cn } from "@/lib/utils"

/** 추첨 무대 바탕의 모눈 */
const GRID_PAPER = {
  backgroundImage:
      "linear-gradient(var(--slip-line) 1px, transparent 1px), linear-gradient(90deg, var(--slip-line) 1px, transparent 1px)",
  backgroundSize: "28px 28px",
}

interface LottoMachineProps {
  onDrawComplete: (numbers: number[]) => void
  onReset: () => void
  /** 다 뽑은 번호를 수동 추첨기로 넘긴다. */
  onHandoff: () => void
  targetDrawNo?: number
}

/** 공이 도는 추첨통에서 하나씩 뽑아 아래 레일에 차례로 놓는 추첨기. */
export default function LottoMachine({ onDrawComplete, onReset, onHandoff, targetDrawNo }: LottoMachineProps) {
  const { t } = useTranslation()
  const copy = t.draw.machine
  const machine = useLottoMachine({ onComplete: onDrawComplete, onReset, targetDrawNo })
  const { drawnBalls, remainingBalls, isDrawing, isAutoDrawing, isComplete } = machine

  const count = drawnBalls.length
  const latest = drawnBalls.at(-1)
  // 뽑는 동안은 나온 차례대로, 다 뽑으면 작은 번호부터 놓는다.
  const railBalls = isComplete ? [...drawnBalls].sort((a, b) => a - b) : drawnBalls
  const isIdle = count === 0
  const isBusy = isDrawing || isAutoDrawing

  return (
      <SlipCard aria-labelledby="machine-title">
        <SlipHeader
            titleId="machine-title"
            eyebrow={copy.eyebrow}
            title={t.home.tabs.machine}
            aside={<ProgressTicks count={count} label={copy.progress(count)} />}
        />

        <div className="border-slip-line relative border-b px-4 pt-[76px] pb-6 sm:px-7 sm:pt-[88px]" style={GRID_PAPER}>
          <p className="absolute top-5 left-4 flex h-9 items-center sm:top-[26px] sm:left-7 sm:h-11">
            <span className="flex items-baseline gap-1.5 text-[13px]">
              <span className="text-slip-muted font-bold">{copy.drawnCount}</span>
              <span className="text-lg leading-none font-bold tabular-nums">
                {count}
                <span className="text-slip-faint text-[13px] font-medium">/{PICK_COUNT}</span>
              </span>
              <span className="text-slip-muted hidden sm:inline">· {copy.remaining(remainingBalls.length)}</span>
            </span>
          </p>

          <div className="absolute top-5 right-4 flex items-center gap-2 sm:top-[26px] sm:right-7">
            <span className="text-slip-muted text-[13px] font-bold">{copy.latest}</span>
            {latest === undefined ? (
                <span className="border-slip-line-3 h-9 w-9 rounded-full border-2 border-dashed sm:h-11 sm:w-11" aria-hidden />
            ) : (
                <>
                  <motion.span key={latest} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.25 }}>
                    <Ball number={latest} size="slip" />
                  </motion.span>
                  <span className="bg-slip-ink rounded-[3px] px-1.5 text-[11px] leading-[18px] font-bold text-white">{copy.order(count)}</span>
                </>
            )}
          </div>

          <div
              role="img"
              aria-label={copy.drum(remainingBalls.length)}
              className="border-slip-line-3 bg-slip-soft relative mx-auto aspect-square w-full max-w-[280px] overflow-hidden rounded-full border-2 sm:max-w-[340px]"
          >
            <MachineCanvas remainingBalls={remainingBalls} isAnimating />
          </div>
          <div className="bg-slip-line-2 mx-auto h-4 w-9" aria-hidden />

          <ol
              aria-label={copy.rail}
              className="border-slip-line-2 bg-slip-sunken grid grid-cols-6 gap-1.5 rounded-[40px] border p-1.5 sm:gap-2.5 sm:p-2"
          >
            {Array.from({ length: PICK_COUNT }, (_, index) => {
              const number = railBalls[index]
              const isNext = index === count && !isComplete

              return (
                  <li key={index} className="bg-slip-card flex h-12 items-center justify-center rounded-[32px] sm:h-14">
                    {number !== undefined ? (
                        <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.25 }}>
                          <Ball number={number} size="slip" />
                        </motion.span>
                    ) : (
                        <span
                            className={cn(
                                "flex h-9 w-9 items-center justify-center rounded-full border-2 border-dashed text-[11px] font-bold sm:h-11 sm:w-11",
                                isNext ? "border-slip-ink text-slip-ink" : "border-slip-line-3 text-slip-faint",
                            )}
                        >
                          {isNext ? copy.next : index + 1}
                        </span>
                    )}
                  </li>
              )
            })}
          </ol>
        </div>

        <div className="flex flex-wrap gap-2 px-4 py-5 sm:px-7">
          {count < PICK_COUNT && (
              <SlipButton onClick={machine.drawBall} disabled={isBusy} className="min-w-[180px] flex-[2_1_180px]">
                {isIdle ? copy.start : copy.drawNext(count + 1)}
              </SlipButton>
          )}
          {isIdle ? (
              <SlipButton tone="outline" onClick={machine.drawAll} disabled={isBusy} className="min-w-[140px] flex-[1_1_140px]">
                {copy.drawAll}
              </SlipButton>
          ) : (
              <SlipButton tone="outline" onClick={machine.reset} disabled={isBusy && !isComplete} className="min-w-[140px] flex-[1_1_140px]">
                {copy.redraw}
              </SlipButton>
          )}
        </div>

        <StatusRow isComplete={isComplete} onHandoff={onHandoff} pending={copy.pending} />
      </SlipCard>
  )
}

/** 여섯 칸 진행 표시. 한 개 뽑을 때마다 한 칸씩 찬다. */
function ProgressTicks({ count, label }: { count: number; label: string }) {
  return (
      <div role="img" aria-label={label} className="flex gap-1">
        {Array.from({ length: PICK_COUNT }, (_, index) => (
            <span key={index} className={cn("h-1 w-4 rounded-full", index < count ? "bg-slip-ink" : "bg-slip-line-2")} />
        ))}
      </div>
  )
}
