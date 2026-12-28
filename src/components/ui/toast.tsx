'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { HazardIcon } from '@/components/icons'

type Tone = 'default' | 'success' | 'error'
type ToastAction = { label: string; onClick: () => void }
type ToastInput = {
  message: string
  tone?: Tone
  icon?: ReactNode
  duration?: number
  action?: ToastAction
}
type Toast = ToastInput & { id: number }

const ToastContext = createContext<{
  toast: (t: ToastInput) => void
  /** A destructive-action prompt: shows `message` with a `label` button that
   * runs `onConfirm` if tapped. Do nothing (dismiss or let it time out) and
   * nothing happens — the whole point is nothing is destructive by default. */
  confirm: (message: string, onConfirm: () => void, opts?: { label?: string }) => void
} | null>(null)

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const idRef = useRef(0)

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback(
    (input: ToastInput) => {
      const id = ++idRef.current
      setToasts((prev) => [...prev.slice(-2), { ...input, id }])
      window.setTimeout(() => dismiss(id), input.duration ?? (input.action ? 6000 : 3800))
    },
    [dismiss]
  )

  const confirm = useCallback(
    (message: string, onConfirm: () => void, opts?: { label?: string }) => {
      toast({ message, tone: 'error', action: { label: opts?.label ?? 'Confirm', onClick: onConfirm } })
    },
    [toast]
  )

  const value = useMemo(() => ({ toast, confirm }), [toast, confirm])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[200] flex flex-col items-center gap-2 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:items-end"
      >
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={() => dismiss(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

const TONE: Record<Tone, { bar: string; icon: string }> = {
  default: { bar: 'bg-primary shadow-glow-sm', icon: 'text-primary' },
  success: { bar: 'bg-primary shadow-glow-sm', icon: 'text-primary' },
  error: { bar: 'bg-led shadow-led', icon: 'text-led' },
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const tone = toast.tone ?? 'default'
  const s = TONE[tone]
  return (
    <div
      role="status"
      className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border border-border bg-card/95 py-2.5 pl-2.5 pr-3 text-sm shadow-glow-sm backdrop-blur animate-in fade-in slide-in-from-bottom-2 duration-200 motion-reduce:animate-none"
    >
      <span aria-hidden className={`h-7 w-1 shrink-0 rounded-full ${s.bar}`} />
      <span aria-hidden className={`shrink-0 text-[17px] ${s.icon}`}>
        {toast.icon ?? (tone === 'error' ? <HazardIcon /> : <CheckIcon />)}
      </span>
      <p className="min-w-0 flex-1 leading-snug">{toast.message}</p>
      {toast.action ? (
        <button
          type="button"
          onClick={() => {
            toast.action?.onClick()
            onDismiss()
          }}
          className="shrink-0 rounded-full border border-border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-foreground transition-colors hover:border-primary/60 hover:text-primary"
        >
          {toast.action.label}
        </button>
      ) : null}
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="shrink-0 rounded-full p-1 text-muted-foreground transition-colors hover:text-foreground"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  )
}

function CheckIcon() {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M4 12.5l5 5L20 6.5" />
    </svg>
  )
}
