import type { Metadata } from 'next'
import { BackButton } from '@/components/back-button'

export const metadata: Metadata = { title: 'Terms of Service — Plinth Alley' }

function Section({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="flex scroll-mt-24 flex-col gap-2">
      <h2 className="text-lg font-semibold tracking-tight text-foreground">{title}</h2>
      <div className="flex flex-col gap-2 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </section>
  )
}

export default function TermsPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8 pb-12">
      <BackButton fallback="/" />

      <div className="flex flex-col gap-1.5">
        <h1 className="text-3xl">Terms of Service</h1>
        <p className="text-sm text-muted-foreground">Last updated December 28, 2026.</p>
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground">
        These terms cover using Plinth Alley — uploading your work, posting polls, voting, following,
        and everything else on the site. By creating an account or using Plinth Alley, you’re
        agreeing to them. If something here doesn’t work for you, the simplest option is not to
        use the site.
      </p>

      <Section title="1. Who can use Plinth Alley">
        <p>
          You need to be at least 16 years old to create an account. You need a valid account to
          post, vote, or follow, and you’re responsible for everything that happens under it — keep
          your sign-in secure and don’t share it. One person, one account; don’t create extras to
          get around a suspension or inflate votes.
        </p>
      </Section>

      <Section title="2. Only post what’s actually yours">
        <p>
          This is the big one. Plinth Alley is a place to share <em>your</em> work — paintings
          you made, sketches you drew, pieces you built. Don’t upload images you don’t have the
          rights to: no photos pulled from the internet, no gallery or press shots of someone
          else’s work, no other artists’ portfolios, no stock photography. If you didn’t create it or don’t have explicit
          permission to post it, it doesn’t belong here.
        </p>
        <p>
          By uploading something, you’re stating — as a fact you’re responsible for — that you own
          it or otherwise have full rights to post it, and that it doesn’t infringe anyone else’s
          copyright, trademark, or other rights. You keep ownership of whatever you post; you’re
          just giving Plinth Alley permission to host it and show it to other users through the
          normal features of the site (feed, portfolio, polls). We’re not claiming any ownership
          over your work.
        </p>
      </Section>

      <Section title="3. No scraping, no AI training" id="no-ai">
        <p>
          Artists’ work on Plinth Alley is not training data. You may not scrape, crawl, bulk-download
          or otherwise collect content from Plinth Alley by automated means, and you may not use any
          of it — images, titles, descriptions or profiles — to train, fine-tune or evaluate
          machine-learning or AI models, or to build datasets for that purpose, without the
          artist’s express written permission. Ordinary search-engine indexing is fine.
        </p>
        <p>
          Plinth Alley doesn’t sell or license anyone’s work for AI training, and doesn’t use it to
          train AI itself. On behalf of the artists who post here, and for its own content, Plinth
          Alley expressly reserves the rights to text and data mining under Article 4(3) of EU
          Directive 2019/790. That reservation is also stated in machine-readable form: in our
          robots.txt, in the TDMRep <code>tdm-reservation</code> signal (headers, page tags and{' '}
          <code>/.well-known/tdmrep.json</code>), and in <code>noai</code> / <code>noimageai</code> tags.
        </p>
        <p>
          We show resized copies of uploads and take technical steps against scrapers, but nothing
          shown publicly online can be made impossible to copy. If you want extra protection, you
          can run your images through tools like Glaze or Nightshade before uploading.
        </p>
      </Section>

      <Section title="4. Be nice">
        <p>
          Plinth Alley is small and built around sharing work and opinions on it — keep
          feedback constructive. No harassment, hate speech, threats, impersonation, or targeted
          abuse of other users. Reactions are positive-only by design; if you don’t like a piece,
          scroll past it rather than piling on in whatever way the platform allows.
        </p>
        <p>No spam, no scraping, no automated or bot accounts, no trying to manipulate votes.</p>
      </Section>

      <Section title="5. Your content is your responsibility">
        <p>
          Plinth Alley is a hosting platform — we don’t review every upload before it goes live, we
          don’t write it, and we don’t endorse it. Whatever a user posts is that user’s
          responsibility, not ours, exactly the same way a venue isn’t responsible for what a
          visiting artist hangs on the wall.
        </p>
        <p>
          If something you post leads to a claim against Plinth Alley — because it infringed someone’s
          rights, broke a law, or violated these terms — you agree to cover (“indemnify”) us for
          any resulting losses, damages, and reasonable legal costs. In plain terms: if you post
          something that gets us in trouble, that’s on you, not us.
        </p>
      </Section>

      <Section title="6. Copyright complaints and repeat infringers">
        <p>
          If you believe something on Plinth Alley infringes your copyright or otherwise shouldn’t be
          here, email{' '}
          <a href="mailto:hello@carvature.app" className="text-primary underline-offset-2 hover:underline">
            hello@carvature.app
          </a>{' '}
          with a link to the content and a description of the issue. We’ll review it and remove
          anything that doesn’t belong, generally without advance notice to whoever posted it.
        </p>
        <p>
          An account that repeatedly posts infringing or rule-breaking content gets suspended or
          deleted outright, at our discretion and generally without advance notice. A suspended
          account is blocked from posting, voting, reacting, and following, and its content is
          pulled from the public feed and portfolio while it’s under review.
        </p>
      </Section>

      <Section title="7. No warranty">
        <p>
          Plinth Alley is provided “as is” and “as available,” with no warranty of any kind — no
          promise it’ll be uninterrupted, error-free, or secure. Content posted by other users is
          theirs, not ours; we don’t vouch for its accuracy, originality, or safety beyond what
          section 2 requires of them.
        </p>
      </Section>

      <Section title="8. Limitation of liability">
        <p>
          To the fullest extent the law allows, Plinth Alley and its operators aren’t liable for
          indirect, incidental, special, or consequential damages arising from your use of the
          site — including, without limitation, content posted by other users, lost data, or lost
          profits — even if advised such damages were possible.
        </p>
      </Section>

      <Section title="9. Governing law">
        <p>
          These terms are governed by the laws of the operator’s home jurisdiction, without regard
          to conflict-of-law rules. If a provision here turns out to be unenforceable, the rest of
          these terms still stand.
        </p>
      </Section>

      <Section title="10. Changes to these terms">
        <p>
          We may update these terms as the site evolves. Meaningful changes will update the date at
          the top of this page; continuing to use Plinth Alley after a change means you accept the new
          terms.
        </p>
      </Section>

      <Section title="11. Contact">
        <p>
          Questions about these terms:{' '}
          <a href="mailto:hello@carvature.app" className="text-primary underline-offset-2 hover:underline">
            hello@carvature.app
          </a>
          .
        </p>
      </Section>
    </div>
  )
}
