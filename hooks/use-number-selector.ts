"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ALL_NUMBERS, PICK_COUNT } from "@/lib/lotto/constants"
import { recordPick } from "@/lib/lotto/pick-log"
import { pickUnique } from "@/lib/lotto/random"

/** 번호판 조작 모드 */
export type SelectorMode = "select" | "fix" | "exclude"

interface UseNumberSelectorOptions {
  /** 6개가 모두 채워졌을 때 호출된다. */
  onComplete: (numbers: number[]) => void
  /** 6개였던 선택이 깨졌을 때 호출된다. */
  onReset: () => void
  /** 이번 선택이 겨냥하는 회차 */
  targetDrawNo?: number
}

/**
 * 수동 추첨기의 상태 기계.
 *
 * 선택·고정·제외 세 집합의 관계(고정은 항상 선택에 포함되고 제외와 배타)를
 * 이 훅 안에서만 관리해 컴포넌트에서는 토글만 호출하면 되도록 한다.
 */
export function useNumberSelector({ onComplete, onReset, targetDrawNo }: UseNumberSelectorOptions) {
  const [mode, setMode] = useState<SelectorMode>("select")
  const [selected, setSelected] = useState<number[]>([])
  const [fixed, setFixed] = useState<number[]>([])
  const [excluded, setExcluded] = useState<number[]>([])

  /** 마지막으로 바깥에 알린 조합. 같은 조합을 거듭 알리지 않고, 풀리면 초기화를 알린다. */
  const reportedKeyRef = useRef<string | null>(null)
  /** 다른 추첨기에서 넘어와 이미 기록된 조합. 다시 기록하지 않는다. */
  const handedKeyRef = useRef<string | null>(null)

  const isComplete = selected.length === PICK_COUNT

  const toggle = useCallback(
      (number: number) => {
        if (mode === "select") {
          setSelected((prev) => {
            if (prev.includes(number)) {
              return fixed.includes(number) ? prev : prev.filter((n) => n !== number)
            }
            return prev.length < PICK_COUNT ? [...prev, number] : prev
          })
          return
        }

        if (mode === "fix") {
          if (excluded.includes(number)) return

          if (fixed.includes(number)) {
            setFixed((prev) => prev.filter((n) => n !== number))
            setSelected((prev) => prev.filter((n) => n !== number))
            return
          }

          // 고정은 선택 자리를 차지하므로 6자리를 넘길 수 없다.
          if (selected.length >= PICK_COUNT && !selected.includes(number)) return

          setFixed((prev) => [...prev, number])
          setSelected((prev) => (prev.includes(number) ? prev : [...prev, number]))
          return
        }

        if (fixed.includes(number)) return

        setExcluded((prev) =>
            prev.includes(number) ? prev.filter((n) => n !== number) : [...prev, number],
        )
        setSelected((prev) => prev.filter((n) => n !== number))
      },
      [excluded, fixed, mode, selected],
  )

  /** 이미 고른 번호는 그대로 두고 빈자리만 무작위로 채운다. 제외한 번호는 넣지 않는다. */
  const autoFill = useCallback(() => {
    const blocked = new Set([...excluded, ...selected])
    const candidates = ALL_NUMBERS.filter((n) => !blocked.has(n))
    const filled = pickUnique(candidates, PICK_COUNT - selected.length)

    setSelected([...selected, ...filled])
  }, [excluded, selected])

  const reset = useCallback(() => {
    setSelected([])
    setFixed([])
    setExcluded([])
    reportedKeyRef.current = null
    onReset()
  }, [onReset])

  /** 외부에서 이미 뽑힌 번호를 그대로 반영한다(추첨기 결과 이어받기). */
  const applyNumbers = useCallback((numbers: number[]) => {
    setSelected(numbers)
    handedKeyRef.current = [...numbers].sort((a, b) => a - b).join("-")
  }, [])

  /** 번호판에서 해당 번호를 누를 수 없는지 판단한다. */
  const isDisabled = useCallback(
      (number: number) => {
        switch (mode) {
          case "select":
            return fixed.includes(number) || (selected.length >= PICK_COUNT && !selected.includes(number))
          case "fix":
            return excluded.includes(number) || (selected.length >= PICK_COUNT && !selected.includes(number))
          case "exclude":
            return fixed.includes(number)
        }
      },
      [excluded, fixed, mode, selected],
  )

  useEffect(() => {
    // 1. 여섯 개가 풀리면 분석도 함께 비움
    if (!isComplete) {
      if (reportedKeyRef.current !== null) {
        reportedKeyRef.current = null
        onReset()
      }
      return
    }

    // 2. 새 조합만 알림 + 넘겨받은 조합이 아니면 기록
    const numbers = [...selected].sort((a, b) => a - b)
    const key = numbers.join("-")
    if (reportedKeyRef.current === key) return

    reportedKeyRef.current = key
    onComplete(numbers)
    if (handedKeyRef.current !== key) void recordPick({ numbers, source: "manual", drawNo: targetDrawNo })
  }, [isComplete, onComplete, onReset, selected, targetDrawNo])

  return {
    mode,
    setMode,
    selected,
    fixed,
    excluded,
    isComplete,
    toggle,
    autoFill,
    reset,
    applyNumbers,
    isDisabled,
  }
}
