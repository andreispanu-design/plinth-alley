import { HazardIcon } from '@/components/icons'

/** A form-level error notice with the hazard tell-tale. Renders nothing if empty. */
export function FormError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p role="alert" className="flex items-start gap-2 text-sm text-red-400">
      <HazardIcon className="mt-0.5 shrink-0 text-base" />
      {message}
    </p>
  )
}
