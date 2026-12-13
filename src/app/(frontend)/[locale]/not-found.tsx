import Link from 'next/link'
import { PixelHoverCard } from '@/components/motion/PixelHoverCard'

export default function LocaleNotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center px-6 py-20">
      <PixelHoverCard className="w-full p-8 sm:p-10">
        <div className="space-y-5">
          <div className="inline-flex items-center gap-2 rounded border border-[#26292E] bg-[#111214] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--accent)]">
            <span className="inline-block h-2 w-2 bg-[var(--accent)]" aria-hidden="true" />
            <span>404 · ROUTE NOT FOUND</span>
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-[#EAECEF] sm:text-4xl">
              Page drifted off the grid.
            </h1>
            <p className="font-editorial-italic text-xl text-[#9499A3]">
              The link you followed does not exist or has been moved.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 font-mono text-xs">
            <Link
              href="/en"
              className="rounded bg-[var(--accent)] px-4 py-2.5 font-semibold text-[#111214] transition-opacity hover:opacity-90"
            >
              ← Back to Home
            </Link>
            <Link
              href="/en/projects"
              className="rounded border border-[#26292E] bg-[#111214] px-4 py-2.5 font-medium text-[#EAECEF] transition-colors hover:border-[var(--accent)]"
            >
              Browse Selected Work
            </Link>
          </div>
        </div>
      </PixelHoverCard>
    </div>
  )
}
