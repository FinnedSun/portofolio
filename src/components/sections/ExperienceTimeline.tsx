import { Briefcase, MapPin } from 'lucide-react'
import type { Dictionary } from '@/lib/i18n/dictionaries'
import type { Locale } from '@/lib/i18n/locales'
import type { ExperienceItem } from '@/lib/queries/portfolio'

interface ExperienceTimelineProps {
  experiences: ExperienceItem[]
  aboutBio: string
  locale: Locale
  dict: Dictionary
}

function formatMonthYear(dateValue: string | null, locale: Locale): string {
  if (!dateValue) return ''
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

export function ExperienceTimeline({
  experiences,
  aboutBio,
  locale,
  dict,
}: ExperienceTimelineProps) {
  return (
    <div className="border-t border-[#26292E] bg-[#111214]">
      <div className="mx-auto max-w-4xl px-6 py-16 md:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.5fr]">
          <div className="space-y-4">
            <p className="font-mono text-xs uppercase tracking-widest text-[#38BDF8]">
              {dict.home.about.eyebrow}
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-[#EAECEF] sm:text-3xl">
              {dict.home.about.title}
            </h2>
            <p className="text-sm leading-relaxed text-[#9499A3] sm:text-base">{aboutBio}</p>
          </div>

          <div className="space-y-6">
            {experiences.map((exp) => {
              const start = formatMonthYear(exp.startDate, locale)
              const end = exp.isCurrent
                ? dict.home.experience.present
                : formatMonthYear(exp.endDate, locale)
              const dateRange = [start, end].filter(Boolean).join(' — ')

              return (
                <article
                  key={exp.id}
                  className="rounded-xl border border-[#26292E] bg-[#181A1D] p-6"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                      <h3 className="flex items-center gap-2 text-base font-semibold text-[#EAECEF]">
                        <Briefcase className="h-4 w-4 shrink-0 text-[#38BDF8]" aria-hidden="true" />
                        <span>{exp.role}</span>
                      </h3>
                      <p className="text-sm font-medium text-[#EAECEF]/90">{exp.organization}</p>
                    </div>

                    {dateRange ? (
                      <span className="shrink-0 font-mono text-xs text-[#9499A3]">{dateRange}</span>
                    ) : null}
                  </div>

                  {exp.location ? (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-[#9499A3]">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{exp.location}</span>
                    </p>
                  ) : null}

                  {exp.highlights.length > 0 ? (
                    <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#9499A3]">
                      {exp.highlights.map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#38BDF8]"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
