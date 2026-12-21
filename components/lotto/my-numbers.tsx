"use client"

import { motion } from "framer-motion"
import { Check, Lock } from "lucide-react"
import { useTranslation } from "@/components/i18n/locale-provider"
import { Ball, BallBadge } from "@/components/lotto/ball"
import { SlipCard } from "@/components/lotto/slip"
import { PICK_COUNT } from "@/lib/lotto/constants"

interface MyNumbersProps {
  numbers: readonly number[]
  fixed: readonly number[]
  isSaved: boolean
}

/** 수동 추첨기에서 고른 번호를 영수증처럼 한 줄로 보여 준다. 다 차면 작은 번호부터 놓는다. */
export default function MyNumbers({ numbers, fixed, isSaved }: MyNumbersProps) {
  const { t } = useTranslation()
  const copy = t.draw.manual
  const display = numbers.length === PICK_COUNT ? [...numbers].sort((a, b) => a - b) : numbers

  return (
      <SlipCard className="px-4 py-4 sm:px-7 sm:py-5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <h3 className="text-slip-ink text-xs font-bold">{copy.myNumbers}</h3>
          <p aria-live="polite" className="text-slip-muted flex items-center gap-1.5 text-xs">
            {isSaved ? (
                <>
                  <Check className="text-slip-ink h-3.5 w-3.5" aria-hidden />
                  <span className="text-slip-text font-bold">{t.draw.saved}</span>
                </>
            ) : (
                copy.pending
            )}
          </p>
        </div>
        <ol className="mt-3 flex flex-wrap gap-2">
          {display.map((number) => (
              <li key={number}>
                <motion.span className="block" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.2 }}>
                  <Ball
                      number={number}
                      size="slip"
                      badge={
                        fixed.includes(number) ? (
                            <BallBadge className="bg-slip-ink">
                              <Lock className="h-2.5 w-2.5" aria-label={copy.states.fixed} />
                            </BallBadge>
                        ) : undefined
                      }
                  />
                </motion.span>
              </li>
          ))}
          {Array.from({ length: PICK_COUNT - display.length }, (_, index) => (
              <li key={`empty-${index}`} aria-hidden className="border-slip-line-3 h-9 w-9 rounded-full border-2 border-dashed sm:h-11 sm:w-11" />
          ))}
        </ol>
      </SlipCard>
  )
}
