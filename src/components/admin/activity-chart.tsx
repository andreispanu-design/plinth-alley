'use client'

import { useState } from 'react'
import type { DayPoint } from '@/lib/supabase/insights'

/**
 * One small-multiple: a 30-day daily bar chart for a single measure, in the
 * brand blue. Hover a day for its value; the table view carries the same data
 * for screen readers and copy-paste.
 */
export function ActivityChart({ title, unit, points }: { title: string; unit: [string, string]; points: DayPoint[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const total = points.reduce((a, p) => a + p.value, 0)
  const max = Math.max(1, ...points.map((p) => p.value))
  const peak = Math.max(...points.map((p) => p.value))
  const noun = (n: number) => (n === 1 ? unit[0] : unit[1])
  const active = hover !== null ? points[hover] : null

  return (
    <figure className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-foreground">{title}</span>
        <span className="text-xs text-muted-foreground">last {points.length} days</span>
      </figcaption>
      <p className="-mt-1 text-3xl font-semibold tabular-nums tracking-[-0.02em] text-foreground">{total}</p>

      <div className="relative">
        {/* tooltip */}
        <div aria-hidden className="pointer-events-none absolute -top-1 left-0 right-0 h-0">
          {active && hover !== null ? (
            <div
              className="absolute -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs text-background shadow-sm"
              style={{ left: `${((hover + 0.5) / points.length) * 100}%` }}
            >
              {active.label} · <span className="font-medium tabular-nums">{active.value}</span> {noun(active.value)}
            </div>
          ) : null}
        </div>

        <div
          role="img"
          aria-label={`${title}: ${total} ${noun(total)} in the last ${points.length} days, busiest day ${peak}.`}
          className="relative flex h-24 items-end gap-[2px] border-b border-border"
          onMouseLeave={() => setHover(null)}
        >
          {/* recessive top gridline with the scale's max */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-border" />
          {peak > 0 ? (
            <span aria-hidden className="pointer-events-none absolute -top-2 right-0 -translate-y-full text-[10px] tabular-nums text-muted-foreground">
              {max}
            </span>
          ) : null}
          {points.map((p, i) => (
            <div
              key={p.day}
              onMouseEnter={() => setHover(i)}
              className="flex h-full flex-1 items-end"
            >
              {p.value > 0 ? (
                <div
                  className={`w-full rounded-t-[4px] transition-colors ${hover === i ? 'bg-primary-deep' : 'bg-primary'}`}
                  style={{ height: `${(p.value / max) * 100}%`, minHeight: 3 }}
                />
              ) : (
                <div className={`h-full w-full ${hover === i ? 'bg-muted' : ''}`} />
              )}
            </div>
          ))}
        </div>
        <div aria-hidden className="mt-1.5 flex justify-between text-[11px] text-muted-foreground">
          <span>{points[0]?.label}</span>
          <span>{points[points.length - 1]?.label}</span>
        </div>
      </div>

      <details className="text-xs text-muted-foreground">
        <summary className="cursor-pointer select-none hover:text-foreground">Show as table</summary>
        <table className="mt-2 w-full text-left">
          <thead>
            <tr><th className="py-1 font-medium">Day</th><th className="py-1 text-right font-medium">{unit[1]}</th></tr>
          </thead>
          <tbody>
            {[...points].reverse().map((p) => (
              <tr key={p.day} className="border-t border-border">
                <td className="py-1">{p.label}</td>
                <td className="py-1 text-right tabular-nums text-foreground">{p.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}
