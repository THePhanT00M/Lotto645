"use client"

import { cva, type VariantProps } from "class-variance-authority"
import type { ReactNode } from "react"
import { getBallColor } from "@/lib/lotto/colors"
import { cn } from "@/lib/utils"

const ball = cva(
    "relative flex items-center justify-center rounded-full font-bold text-white select-none",
    {
      variants: {
        // 고정 크기는 줄어들지 않게 막고, fluid는 남는 폭에 맞춰 줄어들게 둔다.
        size: {
          xs: "h-7 w-7 shrink-0 text-xs",
          sm: "h-8 w-8 shrink-0 text-xs",
          md: "h-10 w-10 shrink-0 text-sm",
          lg: "h-12 w-12 shrink-0 text-lg",
          /** 조합 카드처럼 다섯 개를 좁은 칸에 늘어놓는 작은 공 */
          mini: "h-6 w-6 shrink-0 text-[11px] sm:h-7 sm:w-7 sm:text-xs",
          /** 추첨 화면의 기준 크기. 모바일 36px, PC 44px */
          slip: "h-9 w-9 shrink-0 text-[15px] sm:h-11 sm:w-11 sm:text-lg",
          /** 화면 크기에 따라 커지는 결과 표시용 */
          responsive: "h-10 w-10 shrink-0 text-sm sm:h-12 sm:w-12 sm:text-base",
          /** 한 줄에 나란히 놓고 남는 폭을 나눠 갖는 정사각형 */
          fluid: "aspect-square w-full min-w-0 text-xs sm:text-sm",
        },
        interactive: {
          true: "cursor-pointer transition-transform hover:scale-105",
          false: "",
        },
      },
      defaultVariants: { size: "md", interactive: false },
    },
)

interface BallProps extends VariantProps<typeof ball> {
  number: number
  className?: string
  onClick?: () => void
  disabled?: boolean
  selected?: boolean
  /** 우상단에 겹쳐 표시할 배지 (고정·제외 표시 등) */
  badge?: ReactNode
}

/** 번호 하나를 나타내는 공. 번호 구간에 따라 배경색이 정해진다. */
export function Ball({ number, size, className, onClick, disabled, selected, badge }: BallProps) {
  const content = (
      <>
        <sk-t data-sk-digits>{number}</sk-t>
        {badge}
      </>
  )

  const classes = cn(
      ball({ size, interactive: Boolean(onClick) && !disabled }),
      disabled && "cursor-not-allowed opacity-40",
      selected && "ring-4 ring-blue-500 ring-offset-2 ring-offset-white dark:ring-offset-black",
      className,
  )
  const style = { backgroundColor: getBallColor(number) }

  // data-sk-tone: 스켈레톤 안에서는 구간 색 대신 회색으로 그린다.
  if (!onClick) {
    return (
        <div className={classes} style={style} data-sk-tone>
          {content}
        </div>
    )
  }

  return (
      <button type="button" className={classes} style={style} onClick={onClick} disabled={disabled} aria-pressed={selected} data-sk-tone>
        {content}
      </button>
  )
}

/** 공 위에 얹는 작은 상태 배지 (자물쇠, 체크 등). */
export function BallBadge({ className, children }: { className?: string; children: ReactNode }) {
  return (
      <span
          className={cn(
              "absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-white",
              className,
          )}
      >
        {children}
      </span>
  )
}

/** 아직 번호가 정해지지 않은 자리. */
export function EmptyBall({ size, className }: Pick<BallProps, "size" | "className">) {
  return (
      <div
          className={cn(ball({ size }), "border-2 border-dashed border-gray-300 bg-transparent dark:border-[#3f3f3f]", className)}
          aria-hidden
      />
  )
}
