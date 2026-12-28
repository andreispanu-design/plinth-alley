'use client'

import { useState, useTransition } from 'react'
import { SignInButton } from '@clerk/nextjs'
import { toggleFollow } from '@/app/actions'
import { IconButton } from '@/components/ui/icon-button'
import { useToast } from '@/components/ui/toast'
import { FollowIcon, FollowingIcon } from '@/components/icons'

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
  /** 'icon' = round icon toggle (feed); 'pill' = labelled button */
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

  // ---- icon variant (round toggle) ----------------------------------------
  if (variant === 'icon') {
    const title = following ? `Following @${username} — unfollow` : `Follow @${username}`
    const iconBtn = (
      <IconButton
        tone={following ? 'active' : 'neutral'}
        size="sm"
        onClick={canFollow ? onClick : undefined}
        disabled={pending}
        aria-pressed={following}
        aria-label={title}
        title={title}
      >
        {following ? <FollowingIcon /> : <FollowIcon />}
      </IconButton>
    )
    if (!canFollow) return <SignInButton mode="modal">{iconBtn}</SignInButton>
    return iconBtn
  }

  // ---- pill variant --------------------------------------------------------
  if (size === 'xs' && following) return null

  const dims =
    size === 'xs' ? 'h-7 px-2.5 text-xs' : size === 'sm' ? 'h-9 px-3.5 text-sm' : 'h-10 px-5 text-sm'
  const base = `inline-flex items-center justify-center rounded-[10px] font-medium transition-colors disabled:opacity-50 ${dims}`
  const solid = 'bg-primary text-primary-foreground hover:bg-primary-deep'

  if (!canFollow) {
    if (following) return null
    return (
      <SignInButton mode="modal">
        <button
          type="button"
          className={`${base} ${solid}`}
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
            ? `${base} border-[1.5px] ${hover ? 'border-led/60 text-led' : 'border-foreground/25 text-foreground'}`
            : `${base} ${solid}`
        }
      >
        {label}
      </button>
      {error ? <span className="text-[11px] text-led">{error}</span> : null}
    </div>
  )
}
