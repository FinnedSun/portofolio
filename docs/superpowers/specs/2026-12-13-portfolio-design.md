# Portfolio Website & AI-Assisted CMS — Design Document

**Author:** Rayhan Agung Maulana (with Antigravity)  
**Date:** 2026-12-13  
**Status:** Approved

---

## 1. Intent & Why

Build a personal portfolio and technical writing platform from scratch for **Rayhan Agung Maulana** (Full-Stack Developer, Padang, Indonesia; S1 Information Systems, Universitas Putra Indonesia YPTK Padang, Jul 2022 – Aug 2026).

The site serves two primary purposes:
1. **Job Application Showcase:** Present engineering capabilities—especially backend, data pipelines, full-stack TypeScript/Next.js, and government/cybersecurity systems—to hiring managers and engineering teams.
2. **Living Knowledge Base & Self-Managed CMS:** Provide an admin dashboard where Rayhan can update skills, certificates, experience, and projects without touching code, plus a blog/article system designed to be authored and enriched with AI assistance via Model Context Protocol (MCP).

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Minimalist, Calm Matte-Dark Aesthetic:** Strict-to-the-point layout with a matte dark/charcoal palette (not pitch black, not futuristic/cyberpunk neon), strong typography, and generous whitespace.
- **Refined GSAP Animations:** Subtle, professional scroll-driven animations and parallax effects using GSAP (`ScrollTrigger`, `useGSAP`), respecting `prefers-reduced-motion`.
- **Bilingual Support (ID / EN):** Full Indonesian (`id`) and English (`en`) support with a clean language switcher dropdown in the header.
- **Admin CMS (`/admin`):** Manage Projects (including case studies for private repos), Skills, Certificates, Work Experience, Articles/Blog, Tags, SEO metadata, and Media.
- **GitHub-Only Admin Auth:** Authenticate admin access via GitHub OAuth restricted by an explicit allowlist to Rayhan's GitHub account (`FinnedSun`).
- **AI-Ready MCP Server (`/api/mcp`):** Expose Payload CMS collections, SEO fields, tags, and media upload capabilities to external AI clients (Claude, Cursor, etc.) via MCP with OAuth authorization.
- **Case Studies for Private & Down Projects:** Showcase private/high-value projects (e.g., Formasi CPNS, Web Tryout, CSIRT Sumbar) using curated screenshots and architectural write-ups rather than broken live links.
- **Generated Initial Portrait:** Generate an initial dark-themed professional portrait based on the reference photo in `assets/`, replaceable later via the admin panel.

### Non-Goals
- Multi-user registration, public user accounts, or comments/likes on articles.
- E-commerce, payment processing, or multi-tenant SaaS features.
- Complex custom WYSIWYG CMS built from scratch (delegated to Payload CMS).
- Exposing personal phone number publicly on the site.

### Anti-Goals (Failure Modes to Avoid)
- **Futuristic/Flashy Clutter:** Heavy neon glows, 3D particle gimmicks, or distracting animations that hurt readability or feel amateurish to recruiters.
- **Broken Live Demo Links:** Linking directly to 500/502/404 deployments (e.g., `csirt-sumbar` 500, `kewangan.site` 502, `vip-games` 404) without verifying or falling back to case-study screenshots.
- **Unauthenticated or Unsafe MCP:** Allowing unauthenticated writes or public user sign-ups into the admin/MCP endpoints.
- **AI Slop Publishing Directly to Production:** Articles created via MCP should default to `draft` status so Rayhan can review before publishing (unless explicitly instructed to publish).

---

## 3. Constraints

- **Hosting:** Vercel (Next.js App Router, serverless request body limits apply—large media/video uploads must use client-side presigned/multipart uploads).
- **Database:** Neon Serverless Postgres (via Drizzle-backed `@payloadcms/db-postgres`).
- **Object Storage:** Neon Object Storage (S3-compatible, `ap-southeast-1` region). Buckets are immutable in access level after creation (`public_read` vs `private`) and do not include a built-in CDN (must pair with `next/image` and `Cache-Control` headers).
- **Privacy & Contact:** Publicly display Email (`rayhanagungmaulana.04@gmail.com`), LinkedIn (`https://www.linkedin.com/in/rayhan-agung-134448188/`), and GitHub (`https://github.com/FinnedSun`). Do **not** display phone number (`+62 895...`).
- **Languages:** Strictly two locales: `id` (Indonesian) and `en` (English).

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
|---|---|---|---|
| **P: Payload CMS v3.96.0 (Monolith in Next.js)** | Single Next.js App Router app on Vercel combining custom public frontend + Payload `/admin` + `@payloadcms/plugin-mcp` + `@payloadcms/plugin-seo` + `@payloadcms/storage-s3` (Neon Object Storage) + `@payloadcms/db-postgres` (Neon Postgres). | **Pros:** Official MCP plugin with OAuth & file upload tools, built-in localization (`id`/`en`), Lexical rich-text editor, versioning/drafts, and admin UI out of the box. **Cons:** Admin UI follows Payload's styling; GitHub login requires a custom `AuthStrategy` + OAuth route (or `payload-auth`). | **Selected** |
| **B: Custom Next.js + Better Auth + Custom MCP** | Hand-rolled Next.js admin dashboard, Drizzle schema, Neon Managed Better Auth, `@modelcontextprotocol/sdk` server, and Novel/Tiptap editor. | **Pros:** 100% custom admin UI, native Neon Managed Better Auth. **Cons:** High engineering effort to rebuild CRUD, media library, drafts/versions, SEO fields, and MCP OAuth from scratch. | Rejected |
| **C: Git-based MDX + GitHub API Admin** | Static MDX files committed to Git, edited via a custom UI using GitHub API. | **Pros:** No database needed. **Cons:** Does not meet Neon DB/Storage requirements; poor media/video upload UX via MCP. | Rejected |

**Why P Won:** Payload v3.96.0 is stable on npm (no v4 beta needed) and natively provides the exact building blocks requested—admin CMS, localization, SEO, S3 storage, and an official MCP server—letting us focus engineering time on the bespoke public frontend, GSAP motion, and case studies.

---

## 5. Architecture & Technical Decisions

### 5.1 Tech Stack
- **Framework:** Next.js (App Router, TypeScript)
- **CMS & API:** Payload CMS `3.96.0`
- **Database:** Neon Postgres via `@payloadcms/db-postgres`
- **Media Storage:** Neon Object Storage (`public_read` bucket for public portfolio/article media) via `@payloadcms/storage-s3` with `forcePathStyle: true` and `clientUploads` enabled for direct multipart uploads (images & videos).
- **MCP Server:** `@payloadcms/plugin-mcp` (`3.96.0`) mounted at `/api/mcp`, using Payload's built-in OAuth flow (`/admin/mcp-authorize`, `/api/mcp/oauth-protected-resource`).
- **SEO:** `@payloadcms/plugin-seo` + Next.js Metadata API (`generateMetadata`), dynamic `sitemap.xml`, `robots.txt`, JSON-LD (`Person`, `Article`), and dynamic OpenGraph images.
- **Animations:** GSAP + `@gsap/react` (`useGSAP`) + `ScrollTrigger` (client-only initialization, `gsap.matchMedia()` for `prefers-reduced-motion`).
- **Styling:** Tailwind CSS v4 + clean matte-dark design tokens.

### 5.2 Authentication (GitHub OAuth via Payload `AuthStrategy`) — *Our Call*
Rather than introducing a third-party `payload-auth` wrapper, we will implement:
- Payload `Users` collection (`auth: true`, plus `githubId` and `githubUsername` fields).
- A custom `/api/auth/github` and `/api/auth/github/callback` OAuth2 flow using GitHub OAuth App credentials.
- Strict allowlist check on `githubUsername === 'FinnedSun'` (or `GITHUB_ALLOWED_USER_ID` env var). Any other GitHub account is rejected with `403 Forbidden`.
- Upon valid callback, issue a standard Payload JWT session cookie (`payload-token`), ensuring full compatibility with `/admin` and `@payloadcms/plugin-mcp` OAuth authorization.
- Keep standard email/password disabled in production UI (or hidden behind an env flag for local emergency recovery) so GitHub is the primary login button on `/admin/login`.

### 5.3 Data Model (Payload Collections & Globals)

1. **`projects`** (Localized: `id`, `en`)
   - `title`, `slug`, `summary`, `caseStudyContent` (Lexical rich text: problem, architecture, role, outcome)
   - `status`: `'published' | 'draft'`
   - `featured`: boolean + `displayOrder`: number
   - `category`: `'fullstack' | 'ai-data' | 'government' | 'frontend'`
   - `techStack`: array of `{ name }` or relation to `skills`
   - `liveUrl` (optional), `repoUrl` (optional), `isPrivateRepo`: boolean
   - `coverImage` (relation to `media`), `gallery` (array of `media`)
   - SEO fields (via `@payloadcms/plugin-seo`)

2. **`articles`** (Localized: `id`, `en`)
   - `title`, `slug`, `excerpt`, `content` (Lexical rich text supporting code blocks, images, and embedded/uploaded videos)
   - `coverImage` (relation to `media`)
   - `tags` (relation to `tags`, hasMany)
   - `readingTime` (computed hook)
   - `publishedAt` (date), `_status` (`draft` | `published` via Payload `versions.drafts`)
   - SEO fields (`meta.title`, `meta.description`, `meta.image`, canonical/keywords)

3. **`tags`** (Localized: `id`, `en`)
   - `name`, `slug`

4. **`skills`**
   - `name`, `category` (`'languages-frameworks' | 'databases-tools' | 'core-competencies'`), `proficiency` (optional), `iconName` (optional), `displayOrder`

5. **`certificates`** (Localized: `id`, `en`)
   - `title`, `issuer` (e.g., Alibaba Cloud), `issuedDate`, `expiryDate`, `credentialUrl`, `certificateImage` (relation to `media`), `displayOrder`

6. **`experiences`** (Localized: `id`, `en`)
   - `role`, `organization`, `location`, `startDate`, `endDate`, `isCurrent`, `highlights` (array of localized bullet points), `displayOrder`

7. **`media`** (Upload collection backed by Neon Object Storage S3 adapter)
   - Supports images (`image/*`) and videos (`video/mp4`, `video/webm`)
   - `alt` text (localized), `caption`
   - `Cache-Control: public, max-age=31536000, immutable` on uploaded objects

8. **`site-settings` (Global)** (Localized: `id`, `en`)
   - Hero headline, subheadline, bio/about text, portrait image, downloadable CV PDF (`media`), social links (Email, LinkedIn, GitHub), availability badge.

### 5.4 MCP Configuration
- Enable `@payloadcms/plugin-mcp` for collections: `articles`, `tags`, `projects`, `skills`, `certificates`, `experiences`, `media`, and global `site-settings`.
- Restrict destructive operations (`delete`) to explicit confirmation or disable `delete` via MCP access control (`overrideAuth` / collection-level `mcp.delete: false`) so AI assistants cannot accidentally wipe data.
- Default new articles created via MCP to `draft` status.
- Revalidation hooks (`afterChange` / `afterDelete`) call `revalidatePath` / `revalidateTag` so published changes appear immediately on the public Next.js site.

### 5.5 Public Frontend & Visual Direction
- **Localization & Fallback Policy:**
  - Supported locales: `en` and `id`, with `defaultLocale: 'en'` (*our call*, matching your English CV for tech recruiters; changeable anytime).
  - **Fallback Enabled (`fallback: true`):** Per your choice (Opsi A), if a project or article is only authored in one language (e.g. drafted via MCP in `id` or `en` first), the other locale automatically falls back to the available language and displays a subtle indicator badge (e.g., *"Available in ID"* / *"Tersedia dalam EN"*). Localized fields do not block single-language creation.
- **Route Structure:**
  - `/[locale]` (`id` or `en`, with middleware/proxy detection and dropdown switcher)
  - `/[locale]/projects` & `/[locale]/projects/[slug]` (detailed case studies)
  - `/[locale]/articles` & `/[locale]/articles/[slug]` (filterable by tag, with search/reading time)
  - `/admin/*` (Payload CMS, excluded from locale prefixing)
  - `/api/mcp/*` & `/api/auth/github/*`
- **Palette (Matte Dark / Doff):**
  - Primary Background: `#111214` (matte charcoal)
  - Elevated Surface / Cards: `#181A1D` with subtle `#26292E` 1px borders
  - Primary Text: `#EAECEF`, Muted Text: `#9499A3`
  - Single Restrained Accent: `#38BDF8` or `#6EE7B7` (muted cool slate-cyan/sage, used sparingly for active states and links—no neon glow/bloom)
- **Sections on Home (`/[locale]`):**
  1. **Header:** Name/monogram, nav links (`Projects`, `Articles`, `About`, `Contact`), Language Dropdown (`ID` | `EN`).
  2. **Hero:** Concise intro, role ("Full-Stack Developer"), value proposition, CTAs (`View Projects`, `Download CV`), and AI-generated dark-themed portrait with subtle GSAP parallax.
  3. **Selected Work (Featured Projects):** 6 curated projects (*our call*, editable in admin):
     - **Formasi CPNS** (Private repo — Data Pipeline & AI CV Analyzer: Bun, TypeScript, Drizzle, Neon Postgres + Storage)
     - **CSIRT Sumbar** (Government cybersecurity portal & incident reporting built for Diskominfotik Sumbar — presented with case study & screenshots)
     - **Web Tryout** (Private repo — Next.js online tryout platform)
     - **AI Chess** (Live: `ai-chess-five.vercel.app`)
     - **My-Tube** (Live: `my-tube-rho.vercel.app`)
     - **Sort Color** (Live: `sort-color.vercel.app`)
  4. **Experience & Education:** Timeline (Diskominfotik West Sumatra, UPI YPTK Padang).
  5. **Skills & Certificates:** Clean categorized grid + certificate cards with credential preview.
  6. **Latest Articles:** 3 most recent published articles with tag pills.
  7. **Contact Footer:** Direct links to Email, LinkedIn, and GitHub (*our call:* direct links + copy-email button rather than a contact form, keeping it minimal and spam-free).

---

## 6. What's Left to the Builder (Implementation Details)

- Exact Next.js project scaffolding, Tailwind v4 configuration, and typography pairing (e.g., Inter / Plus Jakarta Sans + JetBrains Mono).
- Exact GSAP timeline choreography, easing curves, and `ScrollTrigger` start/end offsets.
- Generating the initial dark-background portrait using `image-generator` from `assets/Firefly_Gemini Flash_buatkan background later merah 564582-2.png` and storing it as an initial asset.
- Capturing/staging clean screenshots for private or offline case-study projects (or placeholder/diagram visuals if local preview isn't running).
- Configuring `.env.example` with required Neon Postgres, Neon Object Storage S3 credentials, GitHub OAuth App (`GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_ALLOWED_USER`), and `PAYLOAD_SECRET`.
