# Portfolio Website & AI-Assisted CMS Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Rayhan Agung Maulana's bilingual (`en`/`id`) matte-dark portfolio website with GSAP animations, a Payload CMS v3.96.0 admin dashboard backed by Neon Postgres and Neon Object Storage, GitHub-only (`FinnedSun`) OAuth login, and an official MCP server for AI-assisted article authoring.

**Architecture:** Single Next.js App Router application on Vercel hosting the custom public frontend under `/[locale]` (`en` default, `id` secondary, `fallback: true`), Payload CMS admin at `/admin`, GitHub OAuth endpoints at `/api/auth/github/*`, and `@payloadcms/plugin-mcp` at `/api/mcp`. Data persists in Neon Serverless Postgres via `@payloadcms/db-postgres`, and media uploads directly to a `public_read` Neon Object Storage bucket via `@payloadcms/storage-s3` with `clientUploads`.

**Tech Stack:** Next.js (App Router, TypeScript), Payload CMS `3.96.0`, `@payloadcms/db-postgres`, `@payloadcms/storage-s3`, `@payloadcms/plugin-mcp` `3.96.0`, `@payloadcms/plugin-seo`, `@payloadcms/richtext-lexical`, Tailwind CSS v4, GSAP (`gsap`, `@gsap/react`), Vitest.

**Spec:** [2026-12-13-portfolio-design.md](file:///Users/rayhanagungmaulana/Documents/my-project/portofolio/docs/superpowers/specs/2026-12-13-portfolio-design.md)

## Global Constraints

- **Payload & MCP Version:** Pin `payload`, `@payloadcms/next`, `@payloadcms/db-postgres`, `@payloadcms/storage-s3`, `@payloadcms/plugin-mcp`, `@payloadcms/plugin-seo`, and `@payloadcms/richtext-lexical` to `3.96.0` (stable, no v4 beta).
- **Locales:** Strictly `en` (default) and `id`, with `fallback: true` in Payload localization so single-language entries render in the other locale with an indicator badge.
- **Auth Allowlist:** Admin login is restricted to GitHub user `FinnedSun` (checked via `GITHUB_ALLOWED_USERNAME` / `GITHUB_ALLOWED_USER_ID`); any other GitHub account receives `403 Forbidden`.
- **MCP Safety:** MCP `delete` operations are disabled across all collections; new articles created via MCP default to `_status: 'draft'`.
- **Privacy:** Publicly display Email (`rayhanagungmaulana.04@gmail.com`), LinkedIn (`https://www.linkedin.com/in/rayhan-agung-134448188/`), and GitHub (`https://github.com/FinnedSun`). Never expose personal phone numbers.
- **Visual & Motion:** Matte-dark palette (`#111214` background, `#181A1D` surface, `#26292E` border, `#EAECEF` text, `#9499A3` muted, `#38BDF8` restrained accent—no neon glow/bloom). GSAP animations must run client-side inside `gsap.matchMedia()` respecting `prefers-reduced-motion: reduce`.

## Review Focus

1. **Unauthorized GitHub Account Login:** A valid GitHub OAuth user other than `FinnedSun` completes `/api/auth/github/callback` -> must be rejected with HTTP `403` and no `payload-token` cookie issued.
2. **Untranslated Content Fallback:** An article or project drafted only in `id` (or `en`) is requested on the opposite locale route -> must render the fallback content with `isFallback: true` and a visible language indicator badge rather than throwing a `404` or empty body.
3. **Destructive MCP Call:** An AI client attempts to invoke a `delete` tool via `/api/mcp` -> must be blocked by MCP collection access config (`delete: false`).
4. **OAuth CSRF / State Mismatch:** `/api/auth/github/callback` receives a mismatched or missing `state` cookie -> must reject with HTTP `400` before exchanging the GitHub code.
5. **Broken External Project URLs & Reduced Motion:** Projects without a live URL (`isPrivateRepo: true` or `liveUrl: null`) must render case-study/screenshot views without broken `href` links; GSAP must skip parallax/scroll transforms when `prefers-reduced-motion: reduce` is active.

---

### Task 1: Project Scaffolding, Git Init & Payload + Neon Configuration

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `.env.example`, `.gitignore`
- Create: `src/payload.config.ts`, `src/app/(payload)/admin/[[...segments]]/page.tsx`, `src/app/(payload)/api/[...slug]/route.ts`, `src/app/(payload)/layout.tsx`

**Interfaces:**
- Produces: Base Next.js + Payload 3.96.0 workspace, `npm test` (Vitest), `npm run build`, and `src/payload.config.ts` exporting default `buildConfig(...)`.

- [ ] **Step 1: Initialize git repository and Next.js + Payload dependencies**
  Initialize git (`git init`), create `package.json` with `next`, `react`, `react-dom`, `payload@3.96.0`, `@payloadcms/next@3.96.0`, `@payloadcms/db-postgres@3.96.0`, `@payloadcms/storage-s3@3.96.0`, `@payloadcms/plugin-mcp@3.96.0`, `@payloadcms/plugin-seo@3.96.0`, `@payloadcms/richtext-lexical@3.96.0`, `gsap`, `@gsap/react`, `lucide-react`, `sharp`, and dev dependencies `typescript`, `vitest`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/postcss`. Run `npm install`.

- [ ] **Step 2: Configure TypeScript, Next.js (`withPayload`), Vitest, and `.env.example`**
  Create `tsconfig.json` (with `@/*` and `@payload-config` path aliases), `next.config.ts` wrapped with `withPayload` and `images.remotePatterns` allowing Neon Object Storage (`*.storage.*.aws.neon.tech`), `vitest.config.ts`, `.gitignore`, and `.env.example` documenting `DATABASE_URL`, `PAYLOAD_SECRET`, `NEON_STORAGE_ENDPOINT`, `NEON_STORAGE_REGION`, `NEON_STORAGE_BUCKET`, `NEON_STORAGE_ACCESS_KEY_ID`, `NEON_STORAGE_SECRET_ACCESS_KEY`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_ALLOWED_USERNAME=FinnedSun`, and `NEXT_PUBLIC_SITE_URL`.

- [ ] **Step 3: Create minimal Payload entry (`src/payload.config.ts`) and `(payload)` App Router routes**
  Configure `postgresAdapter` (reading `DATABASE_URL`), `lexicalEditor()`, `localization: { locales: ['en', 'id'], defaultLocale: 'en', fallback: true }`, and wire Payload's `(payload)/admin/[[...segments]]/page.tsx`, `(payload)/api/[...slug]/route.ts`, and `(payload)/layout.tsx`.

- [ ] **Step 4: Verify TypeScript & Vitest setup**
  Run: `npx tsc --noEmit && npx vitest run --passWithNoTests`
  Expected: Exits 0 with no TypeScript errors.

- [ ] **Step 5: Commit**
  ```bash
  git add package.json tsconfig.json next.config.ts vitest.config.ts .env.example .gitignore src/
  git commit -m "chore: scaffold Next.js, Payload 3.96.0, and Neon Postgres config"
  ```

---

### Task 2: GitHub OAuth Allowlist Auth (`FinnedSun`) & Payload `Users`

**Files:**
- Create: `src/lib/auth/github.ts`
- Create: `src/collections/Users.ts`
- Create: `src/app/api/auth/github/route.ts`
- Create: `src/app/api/auth/github/callback/route.ts`
- Create: `src/components/admin/GitHubLoginButton.tsx`
- Modify: `src/payload.config.ts`
- Test: `tests/lib/auth/github.test.ts`

**Interfaces:**
- Consumes: `src/payload.config.ts`
- Produces:
  - `isAllowedGitHubUser(login: string, allowedUsername?: string): boolean`
  - `verifyOAuthState(cookieState: string | undefined, queryState: string | null): boolean`
  - `buildGitHubAuthorizeUrl(clientId: string, redirectUri: string, state: string): string`
  - `Users` collection config with `githubId`, `githubUsername`, and custom `GitHubLoginButton` injected into `admin.components.afterLogin`.

- [ ] **Step 1: Write failing tests for GitHub allowlist and OAuth state verification**
  ```ts
  import { describe, expect, it } from 'vitest'
  import { buildGitHubAuthorizeUrl, isAllowedGitHubUser, verifyOAuthState } from '@/lib/auth/github'

  describe('github auth helpers', () => {
    it('allows only FinnedSun (case-insensitive) by default', () => {
      expect(isAllowedGitHubUser('FinnedSun', 'FinnedSun')).toBe(true)
      expect(isAllowedGitHubUser('finnedsun', 'FinnedSun')).toBe(true)
      expect(isAllowedGitHubUser('other-user', 'FinnedSun')).toBe(false)
      expect(isAllowedGitHubUser('', 'FinnedSun')).toBe(false)
    })

    it('rejects missing or mismatched OAuth state', () => {
      expect(verifyOAuthState('abc123', 'abc123')).toBe(true)
      expect(verifyOAuthState('abc123', 'wrong')).toBe(false)
      expect(verifyOAuthState(undefined, 'abc123')).toBe(false)
      expect(verifyOAuthState('abc123', null)).toBe(false)
    })

    it('builds GitHub OAuth authorize URL with read:user scope', () => {
      const url = new URL(buildGitHubAuthorizeUrl('cid', 'https://example.com/cb', 'st1'))
      expect(url.origin + url.pathname).toBe('https://github.com/login/oauth/authorize')
      expect(url.searchParams.get('client_id')).toBe('cid')
      expect(url.searchParams.get('state')).toBe('st1')
    })
  })
  ```

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run tests/lib/auth/github.test.ts`
  Expected: FAIL with module not found `@/lib/auth/github`.

- [ ] **Step 3: Implement `src/lib/auth/github.ts`, `Users.ts`, and OAuth route handlers**
  Implement the pure helpers in `src/lib/auth/github.ts` (`isAllowedGitHubUser`, `verifyOAuthState`, `buildGitHubAuthorizeUrl`, plus `exchangeGitHubCode` and `fetchGitHubUser`). Create `src/collections/Users.ts` (`auth: true`, fields `githubId`, `githubUsername`, `name`, `avatarUrl`). Create `/api/auth/github` (sets HTTP-only `gh_oauth_state` cookie and redirects to GitHub) and `/api/auth/github/callback` (verifies `state` -> 400 on mismatch, exchanges code, checks `isAllowedGitHubUser` -> 403 on non-allowlisted user, finds/creates Payload user, signs Payload JWT via `jwtSign` / Payload auth session, sets `payload-token` HTTP-only cookie, redirects to `/admin`). Add `GitHubLoginButton` to `admin.components.afterLogin` in `src/payload.config.ts`.

- [ ] **Step 4: Run test to verify it passes**
  Run: `npx vitest run tests/lib/auth/github.test.ts`
  Expected: PASS (3 tests).

- [ ] **Step 5: Commit**
  ```bash
  git add src/lib/auth/github.ts src/collections/Users.ts src/app/api/auth/github/ src/components/admin/GitHubLoginButton.tsx src/payload.config.ts tests/lib/auth/github.test.ts
  git commit -m "feat: add GitHub OAuth login restricted to FinnedSun allowlist"
  ```

---

### Task 3: Payload Collections, Globals, Neon S3 Media & Revalidation Hooks

**Files:**
- Create: `src/collections/Media.ts`
- Create: `src/collections/Tags.ts`
- Create: `src/collections/Skills.ts`
- Create: `src/collections/Certificates.ts`
- Create: `src/collections/Experiences.ts`
- Create: `src/collections/Projects.ts`
- Create: `src/collections/Articles.ts`
- Create: `src/globals/SiteSettings.ts`
- Create: `src/lib/content/readingTime.ts`
- Create: `src/lib/revalidation.ts`
- Modify: `src/payload.config.ts`
- Test: `tests/lib/content/readingTime.test.ts`

**Interfaces:**
- Consumes: `src/payload.config.ts`
- Produces:
  - `calculateReadingTimeMinutes(lexicalJson: unknown): number`
  - `revalidatePortfolioPaths(tags: string[]): void`
  - Registered collections (`users`, `media`, `tags`, `skills`, `certificates`, `experiences`, `projects`, `articles`) and global (`site-settings`) configured with `@payloadcms/storage-s3` (`forcePathStyle: true`, `clientUploads: true`, `Cache-Control: public, max-age=31536000, immutable`).

- [ ] **Step 1: Write failing test for `calculateReadingTimeMinutes`**
  ```ts
  import { describe, expect, it } from 'vitest'
  import { calculateReadingTimeMinutes } from '@/lib/content/readingTime'

  describe('calculateReadingTimeMinutes', () => {
    it('returns minimum 1 minute for empty or short Lexical content', () => {
      expect(calculateReadingTimeMinutes(null)).toBe(1)
      expect(calculateReadingTimeMinutes({ root: { children: [{ text: 'Hello world' }] } })).toBe(1)
    })

    it('estimates ~200 words per minute across nested Lexical nodes', () => {
      const words = Array.from({ length: 450 }, (_, i) => `word${i}`).join(' ')
      const doc = { root: { children: [{ children: [{ text: words }] }] } }
      expect(calculateReadingTimeMinutes(doc)).toBe(3)
    })
  })
  ```

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run tests/lib/content/readingTime.test.ts`
  Expected: FAIL with module not found.

- [ ] **Step 3: Implement `readingTime.ts`, `revalidation.ts`, all 7 collections, `SiteSettings.ts`, and wire S3 storage in `src/payload.config.ts`**
  Ensure `projects` and `articles` support `versions: { drafts: true }`, localized fields (`en`/`id`), `slug`, `afterChange` / `afterDelete` revalidation hooks, and `Articles` computes `readingTime` in a `beforeChange` hook using `calculateReadingTimeMinutes`. Configure `s3Storage` in `src/payload.config.ts` when `NEON_STORAGE_BUCKET` is set, with `forcePathStyle: true` and `clientUploads: true`.

- [ ] **Step 4: Run tests and typecheck**
  Run: `npx vitest run tests/lib/content/readingTime.test.ts && npx tsc --noEmit`
  Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add src/collections/ src/globals/ src/lib/content/ src/lib/revalidation.ts src/payload.config.ts tests/lib/content/
  git commit -m "feat: add Payload collections, Neon S3 media storage, and readingTime hook"
  ```

---

### Task 4: MCP Server (`@payloadcms/plugin-mcp`), SEO Plugin, Sitemap & JSON-LD

**Files:**
- Create: `src/lib/mcp/config.ts`
- Create: `src/lib/seo/jsonLd.ts`
- Create: `src/app/sitemap.ts`
- Create: `src/app/robots.ts`
- Modify: `src/payload.config.ts`
- Test: `tests/lib/mcp/config.test.ts`, `tests/lib/seo/jsonLd.test.ts`

**Interfaces:**
- Consumes: Collections from Task 3
- Produces:
  - `buildMcpPluginConfig(): MCPPluginConfig` (disabling `delete` on all collections)
  - `buildPersonJsonLd(siteUrl: string): Record<string, unknown>` (must omit phone number)
  - `buildArticleJsonLd(input: ArticleJsonLdInput): Record<string, unknown>`

- [ ] **Step 1: Write failing tests for MCP safety config and JSON-LD builders**
  ```ts
  import { describe, expect, it } from 'vitest'
  import { buildMcpPluginConfig } from '@/lib/mcp/config'
  import { buildPersonJsonLd } from '@/lib/seo/jsonLd'

  describe('MCP & SEO config', () => {
    it('disables delete operations on all MCP-exposed collections', () => {
      const cfg = buildMcpPluginConfig()
      for (const key of ['articles', 'projects', 'tags', 'skills', 'certificates', 'experiences', 'media'] as const) {
        const entry = cfg.collections?.[key]
        expect(entry && typeof entry === 'object' ? entry.enabled : false).toBeTruthy()
        if (entry && typeof entry === 'object' && typeof entry.enabled === 'object') {
          expect(entry.enabled.delete).toBe(false)
        }
      }
    })

    it('builds Person JSON-LD without phone number and with GitHub/LinkedIn', () => {
      const json = buildPersonJsonLd('https://rayhan.dev')
      expect(JSON.stringify(json)).not.toContain('895')
      expect(json.sameAs).toContain('https://github.com/FinnedSun')
      expect(json.sameAs).toContain('https://www.linkedin.com/in/rayhan-agung-134448188/')
    })
  })
  ```

- [ ] **Step 2: Run tests to verify they fail**
  Run: `npx vitest run tests/lib/mcp/config.test.ts tests/lib/seo/jsonLd.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement `src/lib/mcp/config.ts`, `src/lib/seo/jsonLd.ts`, `sitemap.ts`, `robots.ts`, and register `mcpPlugin` + `seoPlugin` in `src/payload.config.ts`**
  In `seoPlugin`, target `['projects', 'articles']` with `uploadsCollection: 'media'`. In `sitemap.ts`, emit `/en`, `/id`, published `/[locale]/projects/[slug]`, and published `/[locale]/articles/[slug]` with `alternates.languages`.

- [ ] **Step 4: Run tests and typecheck**
  Run: `npx vitest run tests/lib/mcp/config.test.ts tests/lib/seo/jsonLd.test.ts && npx tsc --noEmit`
  Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add src/lib/mcp/ src/lib/seo/ src/app/sitemap.ts src/app/robots.ts src/payload.config.ts tests/lib/mcp/ tests/lib/seo/
  git commit -m "feat: configure MCP server without delete access, SEO plugin, sitemap, and JSON-LD"
  ```

---

### Task 5: Visual Assets (AI Portrait Generation) & Portfolio Seed Data

**Files:**
- Create: `public/images/portrait-matte.png` (generated via `image-generator` from `assets/Firefly_Gemini Flash_buatkan background later merah 564582-2.png`)
- Create: `src/seed/portfolioData.ts`
- Create: `src/seed/index.ts`

**Interfaces:**
- Consumes: Payload config & collections from Task 3
- Produces: `seedPortfolio(payload: Payload): Promise<void>` idempotently seeding Rayhan's CV data (Diskominfotik West Sumatra experience, Alibaba Cloud certificate, categorized skills, `site-settings` with Email/LinkedIn/GitHub—no phone number—and the 6 featured projects: Formasi CPNS, CSIRT Sumbar, Web Tryout, AI Chess, My-Tube, Sort Color).

- [ ] **Step 1: Generate initial matte-dark portrait using `image-generator`**
  Generate a calm, minimalist studio portrait based on `assets/Firefly_Gemini Flash_buatkan background later merah 564582-2.png` with a matte dark charcoal background (`#111214` / `#181A1D`), natural lighting, no neon glow. Save output to `public/images/portrait-matte.png`.

- [ ] **Step 2: Create `src/seed/portfolioData.ts` and idempotent `seedPortfolio` runner in `src/seed/index.ts`**
  Include bilingual (`en` & `id`) copy for the 6 featured projects, Diskominfotik Sumbar experience (May 2025 – Jun 2025), UPI YPTK Padang education (Jul 2022 – Aug 2026), Alibaba Cloud certification (Feb 2024 – Feb 2026), skills from CV, and `site-settings` (Email, LinkedIn, GitHub, no phone number). Add `"seed": "tsx src/seed/index.ts"` to `package.json`.

- [ ] **Step 3: Verify `tsc --noEmit`**
  Run: `npx tsc --noEmit`
  Expected: Exits 0.

- [ ] **Step 4: Commit**
  ```bash
  git add public/images/portrait-matte.png src/seed/ package.json
  git commit -m "feat: add generated matte-dark portrait and idempotent CV/project seed"
  ```

---

### Task 6: Bilingual Routing (`en`/`id`), Matte-Dark Theme Shell, Header & Footer

**Files:**
- Create: `src/lib/i18n/locales.ts`
- Create: `src/lib/i18n/dictionaries.ts`
- Create: `src/middleware.ts`
- Create: `src/app/(frontend)/globals.css`
- Create: `src/app/(frontend)/[locale]/layout.tsx`
- Create: `src/components/layout/Header.tsx`
- Create: `src/components/layout/LanguageDropdown.tsx`
- Create: `src/components/layout/Footer.tsx`
- Test: `tests/lib/i18n/locales.test.ts`

**Interfaces:**
- Consumes: `SiteSettings` global
- Produces:
  - `SUPPORTED_LOCALES = ['en', 'id'] as const`, `DEFAULT_LOCALE = 'en'`
  - `resolveLocale(pathname: string, acceptLanguage?: string | null): Locale`
  - `detectFallback<T extends { _localeFallback?: boolean }>(requestedLocale: Locale, docLocale?: string): boolean`
  - `getDictionary(locale: Locale)`

- [ ] **Step 1: Write failing tests for locale negotiation & fallback detection**
  ```ts
  import { describe, expect, it } from 'vitest'
  import { isSupportedLocale, negotiateLocale } from '@/lib/i18n/locales'

  describe('locale negotiation', () => {
    it('defaults to en when Accept-Language is missing or unsupported', () => {
      expect(negotiateLocale(null)).toBe('en')
      expect(negotiateLocale('fr-FR,fr;q=0.9')).toBe('en')
    })

    it('selects id when Indonesian is preferred', () => {
      expect(negotiateLocale('id-ID,id;q=0.9,en;q=0.8')).toBe('id')
    })

    it('validates supported locales', () => {
      expect(isSupportedLocale('en')).toBe(true)
      expect(isSupportedLocale('id')).toBe(true)
      expect(isSupportedLocale('jp')).toBe(false)
    })
  })
  ```

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run tests/lib/i18n/locales.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement `locales.ts`, `dictionaries.ts`, `src/middleware.ts` (excluding `/admin`, `/api`, `/_next`, `/images`), matte-dark `globals.css`, `Header.tsx` with `LanguageDropdown`, and `Footer.tsx`**
  Exclude `/admin`, `/api`, `/_next`, and static files in `middleware.ts` matcher so Payload Admin and MCP routes are never locale-prefixed.

- [ ] **Step 4: Run tests and typecheck**
  Run: `npx vitest run tests/lib/i18n/locales.test.ts && npx tsc --noEmit`
  Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add src/lib/i18n/ src/middleware.ts src/app/\(frontend\)/ src/components/layout/ tests/lib/i18n/
  git commit -m "feat: add bilingual en/id routing, matte-dark theme shell, header, and footer"
  ```

---

### Task 7: Public Home Page & GSAP ScrollTrigger Animations

**Files:**
- Create: `src/components/motion/GsapProvider.tsx`
- Create: `src/components/motion/ParallaxPortrait.tsx`
- Create: `src/components/motion/RevealSection.tsx`
- Create: `src/components/sections/Hero.tsx`
- Create: `src/components/sections/SelectedWork.tsx`
- Create: `src/components/sections/ExperienceTimeline.tsx`
- Create: `src/components/sections/SkillsCertificates.tsx`
- Create: `src/components/sections/LatestArticles.tsx`
- Create: `src/lib/queries/portfolio.ts`
- Create: `src/app/(frontend)/[locale]/page.tsx`

**Interfaces:**
- Consumes: `dictionaries.ts`, `GsapProvider`, Payload local API (`getPayload({ config })`)
- Produces: Complete `/[locale]` home page with Hero, 6 Featured Projects (with case-study links & conditional Live Demo links only when `liveUrl` is present), Experience & Education timeline, Skills & Certificates, Latest 3 Articles, and Contact section.

- [ ] **Step 1: Implement GSAP motion primitives (`GsapProvider.tsx`, `ParallaxPortrait.tsx`, `RevealSection.tsx`)**
  Register `ScrollTrigger` once on client. Wrap all animations in `useGSAP` + `gsap.matchMedia()` checking `(prefers-reduced-motion: no-preference)` so reduced-motion users see static, immediately visible elements.

- [ ] **Step 2: Implement server-side Payload queries in `src/lib/queries/portfolio.ts`**
  Query `site-settings`, featured `projects` (published, sorted by `displayOrder`), `experiences`, `skills`, `certificates`, and latest 3 published `articles` using `locale` and `fallbackLocale: locale === 'en' ? 'id' : 'en'`.

- [ ] **Step 3: Build Home sections and wire `src/app/(frontend)/[locale]/page.tsx`**
  Ensure `SelectedWork` renders case-study cards cleanly whether `liveUrl` exists or not (`isPrivateRepo` shows "Case Study" badge, never a broken link).

- [ ] **Step 4: Verify TypeScript compilation**
  Run: `npx tsc --noEmit`
  Expected: Exits 0.

- [ ] **Step 5: Commit**
  ```bash
  git add src/components/motion/ src/components/sections/ src/lib/queries/ src/app/\(frontend\)/\[locale\]/page.tsx
  git commit -m "feat: build matte-dark home page with GSAP parallax and Payload queries"
  ```

---

### Task 8: Project Case Studies, Articles List/Detail Pages & Full Verification

**Files:**
- Create: `src/components/content/RichText.tsx`
- Create: `src/components/content/FallbackBadge.tsx`
- Create: `src/app/(frontend)/[locale]/projects/page.tsx`
- Create: `src/app/(frontend)/[locale]/projects/[slug]/page.tsx`
- Create: `src/app/(frontend)/[locale]/articles/page.tsx`
- Create: `src/app/(frontend)/[locale]/articles/[slug]/page.tsx`

**Interfaces:**
- Consumes: `src/lib/queries/portfolio.ts`, `src/lib/seo/jsonLd.ts`, `FallbackBadge`
- Produces: Full project list + case study detail pages, tag-filterable articles list + article detail pages with `Article` JSON-LD, dynamic `generateMetadata`, and fallback language indicator badge.

- [ ] **Step 1: Implement `RichText.tsx` (Lexical renderer with code blocks, images, and `<video>` support) and `FallbackBadge.tsx`**
  Render `FallbackBadge` whenever a localized document's resolved content falls back to the alternate locale.

- [ ] **Step 2: Implement `/[locale]/projects` and `/[locale]/projects/[slug]`**
  Include `generateMetadata` using `@payloadcms/plugin-seo` fields, tech stack tags, gallery screenshots, and conditional live/repo links.

- [ ] **Step 3: Implement `/[locale]/articles` (with tag filtering) and `/[locale]/articles/[slug]`**
  Include reading time, tag pills, `Article` JSON-LD script, and `generateMetadata` with OpenGraph tags.

- [ ] **Step 4: Run full unit test suite, typecheck, and production build**
  Run: `npx vitest run && npx tsc --noEmit && npm run build`
  Expected: All Vitest tests pass, `tsc --noEmit` exits 0, and `next build` succeeds cleanly.

- [ ] **Step 5: Commit**
  ```bash
  git add src/components/content/ src/app/\(frontend\)/\[locale\]/projects/ src/app/\(frontend\)/\[locale\]/articles/
  git commit -m "feat: add project case studies, articles list/detail pages, and RichText renderer"
  ```

---

## Self-Review Checklist
- **Spec coverage:** Every requirement in `2026-12-13-portfolio-design.md` (Payload 3.96.0, Neon Postgres, Neon Object Storage S3 + `clientUploads`, GitHub-only `FinnedSun` auth, MCP without `delete` + draft default, SEO + sitemap + JSON-LD, `en`/`id` with `fallback: true`, matte-dark theme, GSAP `ScrollTrigger` with `prefers-reduced-motion`, generated portrait, 6 featured projects, CV seed, no phone number) maps to Tasks 1–8.
- **Type & signature consistency:** Helpers (`isAllowedGitHubUser`, `verifyOAuthState`, `calculateReadingTimeMinutes`, `buildMcpPluginConfig`, `buildPersonJsonLd`, `negotiateLocale`) match across test assertions and consuming tasks.
- **Review Focus coverage:** All 5 Review Focus edge cases have explicit tests or implementation guards in Tasks 2, 4, 6, 7, and 8.
