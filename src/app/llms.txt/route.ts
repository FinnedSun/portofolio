import { getPublishedArticles, getPublishedProjects } from '@/lib/queries/portfolio'
import { getSiteUrl } from '@/lib/seo/metadata'

export const dynamic = 'force-dynamic'

export async function GET() {
  const baseUrl = getSiteUrl()
  const [projects, articles] = await Promise.all([
    getPublishedProjects('en'),
    getPublishedArticles('en'),
  ])

  const lines: string[] = [
    '# Rayhan Agung Maulana — Full-Stack Developer',
    '',
    '> Portfolio, project case studies, and technical articles by Rayhan Agung Maulana (Full-Stack Developer, Padang, Indonesia).',
    '',
    '## Key Pages',
    `- [Home (EN)](${baseUrl}/en)`,
    `- [Beranda (ID)](${baseUrl}/id)`,
    `- [Projects](${baseUrl}/en/projects)`,
    `- [Articles](${baseUrl}/en/articles)`,
    '',
    '## Contact',
    '- Email: rayhanagungmaulana.04@gmail.com',
    '- GitHub: https://github.com/FinnedSun',
    '- LinkedIn: https://www.linkedin.com/in/rayhan-agung-134448188/',
    '',
    '## Featured Projects',
    ...projects.map((p) => `- [${p.title}](${baseUrl}/en/projects/${p.slug}): ${p.summary}`),
    '',
  ]

  if (articles.length > 0) {
    lines.push(
      '## Articles',
      ...articles.map(
        (a) => `- [${a.title}](${baseUrl}/en/articles/${a.slug})${a.excerpt ? `: ${a.excerpt}` : ''}`,
      ),
      '',
    )
  }

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
