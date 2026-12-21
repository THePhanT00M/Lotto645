"use client"

import { MousePointerClick, Shuffle, Sparkles } from "lucide-react"
import { useCallback, useRef, useState } from "react"
import AiDrawer from "@/components/analysis/ai-drawer"
import AnalysisPanel from "@/components/analysis/analysis-panel"
import { useTranslation } from "@/components/i18n/locale-provider"
import LottoMachine from "@/components/lotto/machine"
import NumberSelector from "@/components/lotto/number-selector"
import { SlipCard, SlipHeader } from "@/components/lotto/slip"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useUpcomingDrawNo } from "@/hooks/use-winning-draws"
import { FIRST_PRIZE_ODDS } from "@/lib/lotto/constants"

type DrawTab = "machine" | "manual" | "ai"

const TABS: { value: DrawTab; icon: typeof Shuffle }[] = [
  { value: "machine", icon: Shuffle },
  { value: "manual", icon: MousePointerClick },
  { value: "ai", icon: Sparkles },
]

/**
 * 메인 화면
 *
 * 구성
 *   - 로또 추첨기 : 추첨통에서 공을 하나씩 뽑는다. 다 뽑으면 수동 추첨기로 넘겨 고칠 수 있다.
 *   - 수동 추첨기 : 번호를 직접 고르거나, 꼭 넣을 번호와 뺄 번호를 정한 뒤 나머지를 자동으로 채운다.
 *   - AI 추첨기   : 많은 분이 고르지 않을 조합을 게임마다 겹치지 않게 추천한다.
 *   - 당첨 패턴   : 세 탭이 함께 쓰는 분석. 지금 탭에서 정한 번호 여섯 개를 지난 당첨번호와 대조한다.
 */
export default function HomePage() {
  const { t } = useTranslation()
  const [tab, setTab] = useState<DrawTab>("machine")
  /** 로또 추첨기와 수동 추첨기가 주고받는 번호 */
  const [drawnNumbers, setDrawnNumbers] = useState<number[]>([])
  /** AI 추첨기에서 자세히 보고 있는 게임 */
  const [aiNumbers, setAiNumbers] = useState<number[]>([])
  const tabsRef = useRef<HTMLDivElement>(null)
  // 뽑은 번호가 어느 회차를 겨냥하는지 기록에 남기기 위해 한 번만 조회한다.
  const upcomingDrawNo = useUpcomingDrawNo()

  const resetNumbers = useCallback(() => setDrawnNumbers([]), [])

  const changeTab = (next: DrawTab) => {
    // 로또 추첨기는 늘 빈 추첨통에서 시작하므로, 아래 분석도 함께 비운다.
    if (next === "machine") setDrawnNumbers([])
    setTab(next)
  }

  const handOff = (numbers: number[]) => {
    setDrawnNumbers(numbers)
    setTab("manual")
    tabsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const analyzed = tab === "ai" ? aiNumbers : drawnNumbers

  return (
      <div className="bg-slip-page">
        <div className="mx-auto w-full max-w-4xl space-y-4 px-4 py-6 sm:py-8">
          <Tabs ref={tabsRef} value={tab} onValueChange={(value) => changeTab(value as DrawTab)} className="scroll-mt-20 space-y-4">
            <TabsList aria-label={t.home.tabs.label} className="bg-slip-tab grid h-auto w-full grid-cols-3 rounded-lg p-1">
              {TABS.map(({ value, icon: Icon }) => (
                  <TabsTrigger
                      key={value}
                      value={value}
                      className="text-slip-muted data-[state=active]:bg-slip-card data-[state=active]:text-slip-text h-9 gap-1.5 rounded-md px-1 text-[13px] font-bold data-[state=active]:shadow-sm sm:h-10 sm:text-sm"
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden />
                    {t.home.tabs[value]}
                  </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="machine" className="mt-0">
              <LottoMachine
                  onDrawComplete={setDrawnNumbers}
                  onReset={resetNumbers}
                  onHandoff={() => handOff(drawnNumbers)}
                  targetDrawNo={upcomingDrawNo}
              />
            </TabsContent>

            <TabsContent value="manual" className="mt-0">
              <NumberSelector
                  onSelectComplete={setDrawnNumbers}
                  onReset={resetNumbers}
                  drawnNumbers={drawnNumbers}
                  targetDrawNo={upcomingDrawNo}
              />
            </TabsContent>

            {/* 받은 추천과 학습한 엔진을 탭을 오가도 잃지 않도록 늘 그려 두고 가리기만 한다. */}
            <TabsContent value="ai" forceMount className="mt-0 data-[state=inactive]:hidden">
              <AiDrawer onNumbersChange={setAiNumbers} onHandoff={handOff} targetDrawNo={upcomingDrawNo} />
            </TabsContent>
          </Tabs>

          <AnalysisPanel numbers={analyzed} />

          <LottoGuide />
        </div>
      </div>
  )
}

/** 로또 규칙과 세 추첨기 사용법. */
function LottoGuide() {
  const { t } = useTranslation()
  const copy = t.home.guide
  const usage = [
    { title: copy.usage.machine, body: copy.usage.machineDescription },
    { title: copy.usage.manual, body: copy.usage.manualDescription },
    { title: copy.usage.ai, body: copy.usage.aiDescription },
  ]

  return (
      <SlipCard aria-labelledby="guide-title">
        <SlipHeader titleId="guide-title" size="md" title={copy.title} />

        <div className="grid grid-cols-1 md:grid-cols-2">
          <section className="px-4 py-5 sm:px-7">
            <h4 className="text-sm font-bold">{copy.basics.title}</h4>
            <ul className="text-slip-text-2 mt-3 space-y-2 text-[13px] leading-relaxed">
              <GuideItem>{copy.basics.range}</GuideItem>
              <GuideItem>{copy.basics.schedule}</GuideItem>
              <GuideItem>
                {copy.basics.oddsLead}{" "}
                <strong className="text-slip-ink font-bold tabular-nums">{copy.basics.oddsValue(FIRST_PRIZE_ODDS.toLocaleString())}</strong>
                {copy.basics.oddsTail}
              </GuideItem>
            </ul>
          </section>

          <section className="border-slip-line border-t px-4 py-5 sm:px-7 md:border-t-0 md:border-l">
            <h4 className="text-sm font-bold">{copy.usage.title}</h4>
            <dl className="mt-3 space-y-3 text-[13px] leading-relaxed">
              {usage.map(({ title, body }) => (
                  <div key={title}>
                    <dt className="font-bold">{title}</dt>
                    <dd className="text-slip-text-2">{body}</dd>
                  </div>
              ))}
            </dl>
          </section>
        </div>

        <p className="border-slip-ink-line bg-slip-ink-soft text-slip-ink-text border-t px-4 py-3 text-xs leading-relaxed sm:px-7">
          <strong className="mr-1.5 font-bold">{copy.warning.title}</strong>
          {copy.warning.body}
        </p>
      </SlipCard>
  )
}

function GuideItem({ children }: { children: React.ReactNode }) {
  return (
      <li className="flex items-start gap-2">
        <span className="bg-slip-faint mt-2 block h-1 w-1 shrink-0 rounded-full" aria-hidden />
        <span>{children}</span>
      </li>
  )
}
