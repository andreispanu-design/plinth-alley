'use client'

import { useState } from 'react'
import { CATEGORIES, MAX_CATEGORIES, type CategorySlug } from '@/lib/constants'

/** Checkbox chips posted as repeated `categories` fields; caps the selection at MAX_CATEGORIES. */
export function CategoryPicker({ initial = [] }: { initial?: CategorySlug[] }) {
  const [selected, setSelected] = useState<CategorySlug[]>(initial)
  const full = selected.length >= MAX_CATEGORIES

  function toggle(slug: CategorySlug) {
    setSelected((cur) =>
      cur.includes(slug) ? cur.filter((s) => s !== slug) : cur.length >= MAX_CATEGORIES ? cur : [...cur, slug]
    )
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1.5 text-sm font-medium">
        Categories{' '}
        <span className="font-normal text-muted-foreground">
          (pick up to {MAX_CATEGORIES} · {selected.length}/{MAX_CATEGORIES})
        </span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map(({ slug, label }) => {
          const checked = selected.includes(slug)
          const disabled = full && !checked
          return (
            <label
              key={slug}
              className={`inline-flex h-9 cursor-pointer items-center rounded-full border px-3.5 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${
                checked
                  ? 'border-primary bg-primary/5 font-medium text-foreground'
                  : 'border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground'
              } ${disabled ? 'cursor-not-allowed opacity-45 hover:border-border hover:text-muted-foreground' : ''}`}
            >
              <input
                type="checkbox"
                name="categories"
                value={slug}
                checked={checked}
                disabled={disabled}
                onChange={() => toggle(slug)}
                className="sr-only"
              />
              {label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
