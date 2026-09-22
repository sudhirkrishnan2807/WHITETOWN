import { useState } from 'react'
import './BarChart.css'

function roundNice(n) {
  if (n <= 0) return 1
  const magnitude = Math.pow(10, Math.floor(Math.log10(n)))
  const residual = n / magnitude
  let niceResidual
  if (residual <= 1) niceResidual = 1
  else if (residual <= 2) niceResidual = 2
  else if (residual <= 5) niceResidual = 5
  else niceResidual = 10
  return niceResidual * magnitude
}

function roundedTopBarPath(x, yTop, width, yBase, radius) {
  const r = Math.max(0, Math.min(radius, width / 2, yBase - yTop))
  return `M ${x} ${yBase} L ${x} ${yTop + r} Q ${x} ${yTop} ${x + r} ${yTop} L ${x + width - r} ${yTop} Q ${x + width} ${yTop} ${x + width} ${yTop + r} L ${x + width} ${yBase} Z`
}

const WIDTH = 640
const HEIGHT = 200
const PAD_LEFT = 46
const PAD_RIGHT = 10
const PAD_TOP = 20
const PAD_BOTTOM = 6

export default function BarChart({ data, color, formatValue = v => String(v), loading = false }) {
  const [hover, setHover] = useState(null)

  const plotWidth = WIDTH - PAD_LEFT - PAD_RIGHT
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM
  const maxValue = Math.max(0, ...data.map(d => d.value))
  const axisMax = roundNice(maxValue)
  const yScale = v => PAD_TOP + plotHeight - (v / axisMax) * plotHeight
  const baseline = yScale(0)

  const bandWidth = data.length ? plotWidth / data.length : plotWidth
  const barWidth = Math.min(24, bandWidth * 0.55)
  const maxIndex = data.length
    ? data.reduce((best, d, i) => (d.value > data[best].value ? i : best), 0)
    : -1

  const ticks = [0, axisMax / 2, axisMax]

  return (
    <div className={`bar-chart ${loading ? 'is-loading' : ''}`}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="bar-chart__svg" role="img" preserveAspectRatio="none">
        {ticks.map(t => (
          <g key={t}>
            <line x1={PAD_LEFT} x2={WIDTH - PAD_RIGHT} y1={yScale(t)} y2={yScale(t)} className="bar-chart__gridline" />
            <text x={PAD_LEFT - 8} y={yScale(t)} className="bar-chart__tick" textAnchor="end" dominantBaseline="middle">
              {formatValue(Math.round(t))}
            </text>
          </g>
        ))}

        {data.map((d, i) => {
          const cx = PAD_LEFT + i * bandWidth + bandWidth / 2
          const x = cx - barWidth / 2
          const yTop = yScale(d.value)
          return (
            <g key={i}>
              <path
                d={roundedTopBarPath(x, yTop, barWidth, baseline, 4)}
                fill={color}
                opacity={hover === i ? 0.75 : 1}
              />
              {i === maxIndex && d.value > 0 && (
                <text x={cx} y={Math.max(yTop - 6, 10)} textAnchor="middle" className="bar-chart__value-label">
                  {formatValue(d.value)}
                </text>
              )}
              <rect
                x={PAD_LEFT + i * bandWidth}
                y={PAD_TOP}
                width={bandWidth}
                height={plotHeight}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                tabIndex={0}
                role="img"
                aria-label={`${d.label}: ${formatValue(d.value)}`}
              />
            </g>
          )
        })}

        <line x1={PAD_LEFT} x2={WIDTH - PAD_RIGHT} y1={baseline} y2={baseline} className="bar-chart__baseline" />
      </svg>

      <div className="bar-chart__xlabels">
        {data.map((d, i) => (
          <span key={i} className={hover === i ? 'is-hover' : ''}>{d.label}</span>
        ))}
      </div>

      {hover != null && data[hover] && (
        <div
          className="bar-chart__tooltip"
          style={{ left: `${((PAD_LEFT + hover * bandWidth + bandWidth / 2) / WIDTH) * 100}%` }}
        >
          <strong>{formatValue(data[hover].value)}</strong>
          <span>{data[hover].label}</span>
        </div>
      )}
    </div>
  )
}
