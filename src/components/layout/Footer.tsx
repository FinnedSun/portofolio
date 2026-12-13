'use client'

import { Check, Copy, Mail } from 'lucide-react'
import { GitHubIcon, LinkedInIcon } from '@/components/icons/BrandIcons'
import { useState } from 'react'
import type { Dictionary } from '@/lib/i18n/dictionaries'

interface FooterProps {
  dict: Dictionary
  email: string
  linkedinUrl: string
  githubUrl: string
}

export function Footer({ dict, email, linkedinUrl, githubUrl }: FooterProps) {
  const [copied, setCopied] = useState(false)

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  }

  return (
    <footer id="contact" className="border-t border-[#26292E] bg-[#111214]">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-[#EAECEF]">Rayhan Agung Maulana</p>
          <p className="text-xs text-[#9499A3]">
            {dict.footer.tagline} · &copy; {new Date().getFullYear()} {dict.footer.rights}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${email}`}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#26292E] bg-[#181A1D] px-3 py-1.5 text-xs text-[#EAECEF] transition-colors hover:border-[#38BDF8]/60 hover:text-[#38BDF8]"
          >
            <Mail className="h-3.5 w-3.5 text-[#9499A3]" aria-hidden="true" />
            <span>{email}</span>
          </a>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#26292E] bg-[#181A1D] px-2.5 py-1.5 text-xs text-[#9499A3] transition-colors hover:border-[#38BDF8]/60 hover:text-[#EAECEF]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                <span className="text-[#38BDF8]">{dict.footer.copied}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{dict.footer.copyEmail}</span>
              </>
            )}
          </button>

          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#26292E] bg-[#181A1D] px-2.5 py-1.5 text-xs text-[#9499A3] transition-colors hover:border-[#38BDF8]/60 hover:text-[#EAECEF]"
          >
            <LinkedInIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>LinkedIn</span>
          </a>

          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#26292E] bg-[#181A1D] px-2.5 py-1.5 text-xs text-[#9499A3] transition-colors hover:border-[#38BDF8]/60 hover:text-[#EAECEF]"
          >
            <GitHubIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>GitHub</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
