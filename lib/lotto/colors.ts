/**
 * 번호 구간별 공 색상
 *
 * 로또 공 표준색이다. 번호 글자는 모든 구간에서 흰색으로 적는다.
 */
interface BallColorRange {
  /** 구간의 최댓값(이하) */
  max: number
  color: string
}

const BALL_COLOR_RANGES: readonly BallColorRange[] = [
  { max: 10, color: "#d19426" },
  { max: 20, color: "#3063c8" },
  { max: 30, color: "#c14951" },
  { max: 40, color: "#6f7381" },
  { max: 45, color: "#58994a" },
]

/** 범위를 벗어난 번호에 쓰는 색 */
const FALLBACK_COLOR = "#000000"

/** 번호에 해당하는 공 색상 */
export const getBallColor = (number: number): string =>
    BALL_COLOR_RANGES.find((range) => number <= range.max)?.color ?? FALLBACK_COLOR
