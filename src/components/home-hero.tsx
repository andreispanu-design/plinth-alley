import Link from 'next/link'
import { SignUpButton } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { PlinthLogo } from '@/components/plinth-logo'

/** Homepage intro, as on the branding canvas: headline + pitch, the mark on the right. */
export function HomeHero({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="flex flex-wrap items-center gap-12 pb-6 pt-8 sm:pt-12 md:pb-10 md:pt-16">
      <div className="min-w-0 flex-[1_1_440px]">
        <h1 className="text-[2.5rem] leading-[1.04] tracking-[-0.04em] sm:text-[3.5rem] lg:text-[4rem]">
          Where emerging artists get seen.
        </h1>
        <p className="mb-8 mt-6 max-w-[520px] text-lg leading-[1.55] text-[#3A352F] sm:text-xl">
          Upload your work, build a portfolio, and let the community weigh in when you can’t decide
          between pieces.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {signedIn ? (
            <Button asChild size="lg">
              <Link href="/upload/album">Upload your work</Link>
            </Button>
          ) : (
            <SignUpButton mode="modal">
              <Button size="lg">Upload your work</Button>
            </SignUpButton>
          )}
          <Button asChild size="lg" variant="outline">
            <Link href="#feed">Browse the work</Link>
          </Button>
        </div>
      </div>
      <div className="hidden flex-[1_1_300px] justify-center sm:flex">
        <PlinthLogo className="h-64 w-64 lg:h-80 lg:w-80" />
      </div>
    </section>
  )
}
