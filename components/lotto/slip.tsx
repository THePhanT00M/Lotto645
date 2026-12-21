"use client"

import { cva, type VariantProps } from "class-variance-authority"
import { ArrowRight, Check } from "lucide-react"
import type { ComponentPropsWithoutRef, ReactNode } from "react"
import { useTranslation } from "@/components/i18n/locale-provider"
import { cn } from "@/lib/utils"

/** 추첨 화면의 카드. 세 추첨기와 분석·안내가 같은 틀을 쓴다. */
export function SlipCard({ className, ...props }: ComponentPropsWithoutRef<"section">) {
  return (
      <section
          className={cn(
              "bg-slip-card text-slip-text overflow-hidden rounded-lg shadow-[0_1px_2px_rgba(20,30,60,.08),0_12px_32px_rgba(20,30,60,.06)] dark:shadow-none",
              className,
          )}
          {...props}
      />
  )
}

interface SlipHeaderProps {
  /** 제목 위 한 줄 안내 */
  eyebrow?: ReactNode
  title: ReactNode
  description?: ReactNode
  /** 제목 오른쪽에 붙는 것 (회차, 진행 표시, 탭 등) */
  aside?: ReactNode
  /** 제목 크기. 화면 맨 위 카드는 크게, 그 아래 섹션은 작게 */
  size?: "lg" | "md"
  titleId?: string
}

/** 카드 머리. 아래에 잉크색 두 줄 선을 그어 용지 머리처럼 보이게 한다. */
export function SlipHeader({ eyebrow, title, description, aside, size = "lg", titleId }: SlipHeaderProps) {
  const Heading = size === "lg" ? "h2" : "h3"

  return (
      <header className="border-slip-ink flex flex-wrap items-center justify-between gap-3 border-b-2 px-4 pt-5 pb-4 sm:px-7">
        <div className="min-w-0 flex-1">
          {eyebrow && <p className="text-slip-ink text-xs font-bold"><sk-t>{eyebrow}</sk-t></p>}
          <Heading
              id={titleId}
              className={cn("font-bold tracking-tight", size === "lg" ? "mt-0.5 text-xl sm:text-[22px]" : "text-lg")}
          >
            <sk-t>{title}</sk-t>
          </Heading>
          {description && <p className="text-slip-muted mt-1 text-[13px] leading-relaxed"><sk-t>{description}</sk-t></p>}
        </div>
        {aside}
      </header>
  )
}

export const slipButton = cva(
    "inline-flex h-11 items-center justify-center gap-2 rounded-[4px] px-5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slip-ink disabled:cursor-not-allowed disabled:opacity-40",
    {
      variants: {
        tone: {
          primary: "bg-slip-ink text-white hover:brightness-95",
          outline: "border-slip-line-3 bg-slip-card text-slip-text hover:bg-slip-soft border",
        },
        size: {
          md: "",
          sm: "h-9 px-3 text-[13px]",
        },
      },
      defaultVariants: { tone: "primary", size: "md" },
    },
)

export type SlipButtonProps = ComponentPropsWithoutRef<"button"> & VariantProps<typeof slipButton>

export function SlipButton({ tone, size, className, type = "button", ...props }: SlipButtonProps) {
  return <button type={type} className={cn(slipButton({ tone, size }), className)} {...props} />
}

interface StatusRowProps {
  isComplete: boolean
  onHandoff: () => void
  pending: string
  /** 넘기기 버튼을 둘지. 수동 추첨기 자신에서는 두지 않는다. */
  canHandoff?: boolean
}

/** 카드 맨 아래 줄. 저장 여부를 알리고, 번호가 다 찼으면 수동 추첨기로 넘기는 버튼을 둔다. */
export function StatusRow({ isComplete, onHandoff, pending, canHandoff = true }: StatusRowProps) {
  const { t } = useTranslation()

  return (
      <div className="border-slip-line bg-slip-soft flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t px-4 py-3 sm:px-7">
        <p aria-live="polite" className="text-slip-muted flex items-center gap-2 text-[13px]">
          {isComplete ? (
              <>
                <Check className="text-slip-ink h-4 w-4" aria-hidden />
                <span className="text-slip-text font-bold">{t.draw.saved}</span>
              </>
          ) : (
              <>
                <span className="bg-slip-line-3 h-1.5 w-1.5 rounded-full" aria-hidden />
                {pending}
              </>
          )}
        </p>
        {isComplete && canHandoff && (
            <SlipButton tone="outline" size="sm" onClick={onHandoff}>
              {t.draw.handoff}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </SlipButton>
        )}
      </div>
  )
}
