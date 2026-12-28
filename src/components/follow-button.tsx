'use client'

import { useState, useTransition } from 'react'
import { SignInButton } from '@clerk/nextjs'
import { toggleFollow } from '@/app/actions'
import { TellTale } from '@/components/ui/tell-tale'
import { useToast } from '@/components/ui/toast'
import { HeadlightIcon } from '@/components/icons'

type Size = 'default' | 'sm' | 'xs'

export function FollowButton({
  username,
  initialFollowing,
  canFollow,
  size = 'default',
  variant = 'pill',
}: {
  username: string
  initialFollowing: boolean
  /** false when signed out or viewing your own profile */
  canFollow: boolean
  size?: Size
  /** 'icon' = headlight toggle (feed); 'pill' = labelled button */
  variant?: 'pill' | 'icon'
}) {
  const [following, setFollowing] = useState(initialFollowing)
  const [hover, setHover] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const { toast } = useToast()

  function runToggle(next: boolean) {
    setFollowing(next)
    setError(null)
    startTransition(async () => {
      const res = await toggleFollow(username)
      if (!res.ok) {
        setFollowing(!next)
        setError(res.error)
        toast({ message: res.error, tone: 'error' })
        return
      }
      setFollowing(res.following)
      toast({
        message: res.following ? `Following @${username}` : `Unfollowed @${username}`,
        tone: 'success',
        action: {
          label: res.following ? 'Unfollow' : 'Follow',
          onClick: () => runToggle(!res.following),
        },
      })
    })
  }

  function onClick() {
    runToggle(!following)
  }

  // ---- icon variant (headlight tell-tale) ---------------------------------
  if (variant === 'icon') {
    const title = following ? `Following @${username} — turn off` : `Follow @${username}`
    const iconBtn = (
      <TellTale
        tone={following ? 'lit' : 'neutral'}
        size="sm"
        onClick={canFollow ? onClick : undefined}
        disabled={pending}
        aria-pressed={following}
        aria-label={title}
        title={title}
      >
        <HeadlightIcon on={following} />
      </TellTale>
    )
    if (!canFollow) return <SignInButton mode="modal">{iconBtn}</SignInButton>
    return iconBtn
  }

  // ---- pill variant --------------------------------------------------------
  if (size === 'xs' && following) return null

  const dims =
    size === 'xs'
      ? 'h-6 px-2.5 text-[10px]'
      : size === 'sm'
        ? 'h-8 px-3.5 text-[11px]'
        : 'h-9 px-5 text-xs'
  const base = `inline-flex items-center justify-center rounded-full font-display font-semibold uppercase tracking-[0.03em] transition-[background-color,box-shadow,filter,border-color,color] disabled:opacity-50 ${dims}`

  if (!canFollow) {
    if (following) return null
    return (
      <SignInButton mode="modal">
        <button
          type="button"
          className={`${base} bg-gradient-to-b from-primary to-primary-deep text-primary-foreground shadow-glow hover:brightness-110`}
        >
          Follow
        </button>
      </SignInButton>
    )
  }

  const label = following ? (hover ? 'Unfollow' : 'Following') : 'Follow'

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={onClick}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        disabled={pending}
        aria-pressed={following}
        className={
          following
            ? `${base} border ${hover ? 'border-led/50 text-led' : 'border-border text-foreground'}`
            : `${base} bg-gradient-to-b from-primary to-primary-deep text-primary-foreground shadow-glow hover:brightness-110`
        }
      >
        {label}
      </button>
      {error ? <span className="text-[11px] text-red-400">{error}</span> : null}
    </div>
  )
}
