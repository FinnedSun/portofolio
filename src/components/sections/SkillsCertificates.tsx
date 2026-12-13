import { Award, ExternalLink } from 'lucide-react'
import type { Dictionary } from '@/lib/i18n/dictionaries'
import type { Locale } from '@/lib/i18n/locales'
import type { CertificateItem, SkillCategory, SkillItem } from '@/lib/queries/portfolio'

interface SkillsCertificatesProps {
  skills: SkillItem[]
  certificates: CertificateItem[]
  locale: Locale
  dict: Dictionary
}

const SKILL_CATEGORY_ORDER: SkillCategory[] = [
  'languages-frameworks',
  'databases-tools',
  'core-competencies',
]

function formatYearMonth(dateValue: string | null, locale: Locale): string {
  if (!dateValue) return ''
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

export function SkillsCertificates({
  skills,
  certificates,
  locale,
  dict,
}: SkillsCertificatesProps) {
  const groupedSkills = SKILL_CATEGORY_ORDER.map((category) => ({
    category,
    label: dict.home.skills.categories[category],
    items: skills.filter((skill) => skill.category === category),
  })).filter((group) => group.items.length > 0)

  return (
    <div className="border-t border-[#26292E] bg-[#111214]">
      <div className="mx-auto max-w-5xl space-y-12 px-6 py-16 md:py-20">
        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-widest text-[#38BDF8]">
            {dict.home.skills.eyebrow}
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-[#EAECEF] sm:text-3xl">
            {dict.home.skills.title}
          </h2>
        </div>

        {groupedSkills.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {groupedSkills.map((group) => (
              <div
                key={group.category}
                className="rounded-xl border border-[#26292E] bg-[#181A1D] p-6"
              >
                <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-[#9499A3]">
                  {group.label}
                </h3>
                <ul className="flex flex-wrap gap-2">
                  {group.items.map((skill) => (
                    <li
                      key={skill.id}
                      className="rounded-md border border-[#26292E] bg-[#111214] px-2.5 py-1 text-xs font-medium text-[#EAECEF]"
                    >
                      {skill.name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : null}

        {certificates.length > 0 ? (
          <div className="space-y-4">
            <h3 className="font-mono text-xs uppercase tracking-wider text-[#9499A3]">
              {dict.home.skills.certificatesTitle}
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {certificates.map((cert) => {
                const issued = formatYearMonth(cert.issuedDate, locale)
                const expires = formatYearMonth(cert.expiryDate, locale)

                return (
                  <article
                    key={cert.id}
                    className="flex flex-col justify-between rounded-xl border border-[#26292E] bg-[#181A1D] p-5"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start gap-2.5">
                        <Award
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]"
                          aria-hidden="true"
                        />
                        <div className="space-y-1">
                          <h4 className="text-sm font-semibold text-[#EAECEF]">{cert.title}</h4>
                          <p className="text-xs text-[#9499A3]">{cert.issuer}</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#26292E] pt-3 text-[11px] text-[#9499A3]">
                      <div className="space-x-2 font-mono">
                        {issued ? (
                          <span>
                            {dict.home.skills.issued} {issued}
                          </span>
                        ) : null}
                        {expires ? (
                          <span>
                            · {dict.home.skills.expires} {expires}
                          </span>
                        ) : null}
                      </div>

                      {cert.credentialUrl ? (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#EAECEF] transition-colors hover:text-[#38BDF8]"
                        >
                          <span>{dict.home.skills.verifyCredential}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
