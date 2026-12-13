import Link from 'next/link'
import './(frontend)/globals.css'

export default function RootNotFound() {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#111214] px-6 text-[#EAECEF] antialiased">
        <div className="relative w-full max-w-xl rounded border border-[#26292E] bg-[#181A1D] p-8 sm:p-10">
          <span className="pixel-tape" aria-hidden="true" />
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded border border-[#26292E] bg-[#111214] px-2.5 py-1 font-mono text-xs font-semibold text-[#38BDF8]">
              <span className="inline-block h-2 w-2 bg-[#38BDF8]" aria-hidden="true" />
              <span>404 · ROUTE NOT FOUND</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-[#EAECEF]">
              Page drifted off the grid.
            </h1>
            <p className="text-sm text-[#9499A3]">
              The link you followed does not exist or has been moved.
            </p>
            <div className="flex flex-wrap gap-3 pt-2 font-mono text-xs">
              <Link
                href="/en"
                className="rounded bg-[#38BDF8] px-4 py-2.5 font-semibold text-[#111214]"
              >
                ← Back to Home
              </Link>
              <Link
                href="/en/projects"
                className="rounded border border-[#26292E] bg-[#111214] px-4 py-2.5 text-[#EAECEF]"
              >
                Browse Selected Work
              </Link>
            </div>
          </div>
        </div>
      </body>
    </html>
  )
}
