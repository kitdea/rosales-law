# Rosales Law Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the full Rosales Law marketing website — bilingual (EN/FIL), dark/light mode, Three.js hero, Sanity CMS, contact form via Resend, deployed to Vercel.

**Architecture:** Next.js 14 App Router with `[locale]` dynamic segment for i18n via `next-intl`. All pages statically generated. Sanity is the headless CMS; content is fetched at build time. Contact form uses a Server Action to call Resend without exposing API keys client-side.

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, `@react-three/fiber`, `@react-three/drei`, `next-intl`, `next-themes`, Sanity, Resend, Framer Motion, Vitest, React Testing Library, Vercel

---

## File Map

```
rosales-law/
├── src/
│   ├── app/
│   │   ├── layout.tsx                       # root layout (html/body only)
│   │   ├── globals.css                      # Tailwind base + custom CSS
│   │   └── [locale]/
│   │       ├── layout.tsx                   # locale layout: Nav + Footer + ThemeProvider
│   │       ├── page.tsx                     # Home
│   │       ├── about/page.tsx               # About
│   │       ├── practice-areas/
│   │       │   ├── page.tsx                 # Practice Areas index
│   │       │   └── [slug]/page.tsx          # Practice Area detail
│   │       └── contact/page.tsx             # Contact
│   ├── actions/
│   │   └── contact.ts                       # Server Action: send email via Resend
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Nav.tsx                      # transparent nav + lang toggle + theme toggle
│   │   │   └── Footer.tsx                   # links + social + copyright
│   │   ├── hero/
│   │   │   ├── HeroCanvas.tsx               # Three.js rotating wireframe (client, lazy)
│   │   │   └── HeroSection.tsx              # full-viewport hero text + canvas
│   │   ├── sections/
│   │   │   ├── PracticeAreasMarquee.tsx     # infinite scrolling trust bar
│   │   │   ├── PracticeAreasGrid.tsx        # 2-col card grid
│   │   │   ├── PracticeAreaCard.tsx         # single practice area card
│   │   │   ├── AboutStrip.tsx               # firm desc + 3 stat columns
│   │   │   ├── TestimonialsSection.tsx      # quote block with client info
│   │   │   └── FooterCTA.tsx                # "fight for you" CTA band
│   │   ├── pages/
│   │   │   ├── PageHero.tsx                 # reusable inner-page hero
│   │   │   ├── AttorneyCard.tsx             # attorney profile card
│   │   │   └── PracticeAreaDetail.tsx       # full detail layout for [slug]
│   │   ├── ui/
│   │   │   ├── GoldButton.tsx               # primary/secondary button variants
│   │   │   ├── SectionLabel.tsx             # small uppercase gold eyebrow label
│   │   │   ├── GoldDivider.tsx              # 40px gold horizontal rule
│   │   │   └── AnimateOnScroll.tsx          # Framer Motion scroll reveal wrapper
│   │   └── contact/
│   │       └── ContactForm.tsx              # controlled form + Server Action
│   ├── lib/
│   │   ├── sanity/
│   │   │   ├── client.ts                    # Sanity client (read-only CDN)
│   │   │   ├── queries.ts                   # all GROQ queries
│   │   │   └── types.ts                     # TypeScript types for Sanity docs
│   │   └── resend.ts                        # Resend client init
│   ├── messages/
│   │   ├── en.json                          # English UI strings
│   │   └── fil.json                         # Filipino UI strings
│   └── i18n.ts                              # next-intl config
├── sanity/
│   ├── sanity.config.ts                     # Sanity Studio config
│   └── schemaTypes/
│       ├── index.ts                         # schema registry
│       ├── attorney.ts
│       ├── practiceArea.ts
│       ├── testimonial.ts
│       ├── siteSettings.ts
│       └── localeTypes.ts                   # shared localeString/localeText/localeBlock
├── middleware.ts                            # next-intl locale routing
├── next.config.ts
├── tailwind.config.ts
├── vitest.config.ts
└── __tests__/
    ├── components/
    │   ├── GoldButton.test.tsx
    │   ├── AnimateOnScroll.test.tsx
    │   └── ContactForm.test.tsx
    ├── actions/
    │   └── contact.test.ts
    └── lib/
        └── sanity/queries.test.ts
```

---

## Task 1: Project Initialization

**Files:**
- Create: `package.json`, `next.config.ts`, `tailwind.config.ts`, `tsconfig.json`, `src/app/globals.css`

- [ ] **Step 1: Scaffold Next.js project**

Run inside `C:\Users\franc\Documents\rosales-law`:
```bash
npx create-next-app@latest . --typescript --tailwind --app --src-dir --import-alias "@/*" --no-git
```
Answer prompts: Yes to TypeScript, Yes to Tailwind, Yes to App Router, Yes to src dir.

- [ ] **Step 2: Install all dependencies**

```bash
npm install @react-three/fiber @react-three/drei three framer-motion next-intl next-themes @sanity/client @sanity/image-url sanity resend
npm install --save-dev vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
npm install --save-dev @types/three
```

- [ ] **Step 3: Configure next.config.ts**

```ts
// next.config.ts
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n.ts')

const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.sanity.io' },
    ],
  },
}

export default withNextIntl(nextConfig)
```

- [ ] **Step 4: Configure Tailwind**

```ts
// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gold: '#c9a84c',
        'dark-900': '#070709',
        'dark-800': '#0a0a0f',
        'dark-700': '#0d0d12',
        'light-50': '#f8f7f4',
        'light-100': '#f0eeea',
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
```

- [ ] **Step 5: Configure Vitest**

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    globals: true,
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
})
```

- [ ] **Step 6: Create test setup file**

```ts
// src/test-setup.ts
import '@testing-library/jest-dom'
```

- [ ] **Step 7: Add globals.css**

```css
/* src/app/globals.css */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Playfair+Display:wght@700;800&display=swap');

@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --border: rgba(0, 0, 0, 0.10);
  }
  .dark {
    --border: rgba(255, 255, 255, 0.12);
  }
  body {
    @apply bg-light-50 dark:bg-dark-900 text-neutral-900 dark:text-white font-sans transition-colors duration-300;
  }
}

@layer utilities {
  .border-theme {
    border-color: var(--border);
  }
}
```

- [ ] **Step 8: Update package.json scripts**

Add to `scripts` in package.json:
```json
"test": "vitest",
"test:ui": "vitest --ui"
```

- [ ] **Step 9: Commit**

```bash
git init
git add .
git commit -m "feat: initialize Next.js project with all dependencies and config"
```

---

## Task 2: i18n Setup (next-intl)

**Files:**
- Create: `src/i18n.ts`, `middleware.ts`, `src/messages/en.json`, `src/messages/fil.json`
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Create i18n config**

```ts
// src/i18n.ts
import { getRequestConfig } from 'next-intl/server'

export default getRequestConfig(async ({ locale }) => ({
  messages: (await import(`../messages/${locale}.json`)).default,
}))
```

- [ ] **Step 2: Create middleware**

```ts
// middleware.ts
import createMiddleware from 'next-intl/middleware'

export default createMiddleware({
  locales: ['en', 'fil'],
  defaultLocale: 'en',
  localePrefix: 'as-needed', // /en is hidden, /fil is explicit
})

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
}
```

- [ ] **Step 3: Create English messages**

```json
// src/messages/en.json
{
  "nav": {
    "home": "Home",
    "about": "About",
    "practiceAreas": "Practice Areas",
    "contact": "Contact",
    "freeConsultation": "Free Consultation"
  },
  "hero": {
    "eyebrow": "Filipino Law Firm",
    "tagline": "Justice. Honor. Results.",
    "cta": "Free Consultation",
    "services": "Our Services",
    "scroll": "Scroll"
  },
  "about": {
    "title": "Built for the Filipino Community",
    "meetTeam": "Meet the Team"
  },
  "practiceAreas": {
    "title": "Our Practice Areas",
    "learnMore": "Learn More",
    "howWeHelp": "How We Help"
  },
  "contact": {
    "title": "Free Consultation",
    "subtitle": "Get In Touch",
    "name": "Full Name",
    "email": "Email Address",
    "phone": "Phone Number",
    "practiceArea": "Practice Area",
    "message": "Describe your situation",
    "send": "Send Message",
    "sending": "Sending...",
    "success": "Message sent! We'll be in touch soon.",
    "error": "Something went wrong. Please try again.",
    "selectArea": "Select a practice area"
  },
  "footer": {
    "tagline": "We're here to fight for you.",
    "cta": "Book a Free Consultation",
    "rights": "All rights reserved."
  },
  "testimonials": {
    "title": "Client Testimonials"
  },
  "theme": {
    "light": "Light mode",
    "dark": "Dark mode"
  }
}
```

- [ ] **Step 4: Create Filipino messages**

```json
// src/messages/fil.json
{
  "nav": {
    "home": "Tahanan",
    "about": "Tungkol Sa Amin",
    "practiceAreas": "Mga Larangan ng Batas",
    "contact": "Makipag-ugnayan",
    "freeConsultation": "Libreng Konsultasyon"
  },
  "hero": {
    "eyebrow": "Katarungan para sa Pamilyang Pilipino",
    "tagline": "Katarungan. Karangalan. Tagumpay.",
    "cta": "Libreng Konsultasyon",
    "services": "Aming Serbisyo",
    "scroll": "Mag-scroll"
  },
  "about": {
    "title": "Para sa Komunidad na Pilipino",
    "meetTeam": "Makilala ang Aming Koponan"
  },
  "practiceAreas": {
    "title": "Mga Larangan ng Batas",
    "learnMore": "Alamin Pa",
    "howWeHelp": "Paano Kami Tumutulong"
  },
  "contact": {
    "title": "Libreng Konsultasyon",
    "subtitle": "Makipag-ugnayan",
    "name": "Buong Pangalan",
    "email": "Email Address",
    "phone": "Numero ng Telepono",
    "practiceArea": "Larangan ng Batas",
    "message": "Ilarawan ang iyong sitwasyon",
    "send": "Magpadala",
    "sending": "Nagpapadala...",
    "success": "Natanggap na! Makikipag-ugnayan kami sa inyo.",
    "error": "May naganap na error. Subukan muli.",
    "selectArea": "Pumili ng larangan"
  },
  "footer": {
    "tagline": "Nandito kami para ipaglaban kayo.",
    "cta": "Mag-book ng Libreng Konsultasyon",
    "rights": "Lahat ng karapatan ay nakalaan."
  },
  "testimonials": {
    "title": "Mga Testimonya ng Kliyente"
  },
  "theme": {
    "light": "Light mode",
    "dark": "Dark mode"
  }
}
```

- [ ] **Step 5: Update root layout**

```tsx
// src/app/layout.tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
```

Note: `suppressHydrationWarning` is required for `next-themes` to work without hydration mismatch.

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "feat: add next-intl i18n with English and Filipino translations"
```

---

## Task 3: Sanity Schemas

**Files:**
- Create: `sanity/sanity.config.ts`, `sanity/schemaTypes/index.ts`, `sanity/schemaTypes/localeTypes.ts`, `sanity/schemaTypes/attorney.ts`, `sanity/schemaTypes/practiceArea.ts`, `sanity/schemaTypes/testimonial.ts`, `sanity/schemaTypes/siteSettings.ts`

- [ ] **Step 1: Create Sanity project**

Run and follow prompts (choose "Create new project", name it "rosales-law", choose "Production" dataset):
```bash
npx sanity@latest init --env
```
This creates `.env.local` with `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET`.

- [ ] **Step 2: Create locale types (shared)**

```ts
// sanity/schemaTypes/localeTypes.ts
import { defineType } from 'sanity'

export const localeString = defineType({
  name: 'localeString',
  title: 'Localized String',
  type: 'object',
  fields: [
    { name: 'en', title: 'English', type: 'string' },
    { name: 'fil', title: 'Filipino', type: 'string' },
  ],
})

export const localeText = defineType({
  name: 'localeText',
  title: 'Localized Text',
  type: 'object',
  fields: [
    { name: 'en', title: 'English', type: 'text' },
    { name: 'fil', title: 'Filipino', type: 'text' },
  ],
})

export const localeBlockContent = defineType({
  name: 'localeBlockContent',
  title: 'Localized Block Content',
  type: 'object',
  fields: [
    { name: 'en', title: 'English', type: 'array', of: [{ type: 'block' }] },
    { name: 'fil', title: 'Filipino', type: 'array', of: [{ type: 'block' }] },
  ],
})
```

- [ ] **Step 3: Attorney schema**

```ts
// sanity/schemaTypes/attorney.ts
import { defineType, defineField } from 'sanity'

export const attorney = defineType({
  name: 'attorney',
  title: 'Attorney',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Name', type: 'string', validation: r => r.required() }),
    defineField({ name: 'slug', title: 'Slug', type: 'slug', options: { source: 'name' } }),
    defineField({ name: 'photo', title: 'Photo', type: 'image', options: { hotspot: true } }),
    defineField({ name: 'title', title: 'Title', type: 'string', description: 'e.g. Founding Attorney' }),
    defineField({ name: 'bio', title: 'Bio', type: 'localeText' }),
    defineField({ name: 'credentials', title: 'Credentials', type: 'array', of: [{ type: 'string' }] }),
    defineField({ name: 'barNumber', title: 'Bar Number', type: 'string' }),
    defineField({ name: 'languages', title: 'Languages Spoken', type: 'array', of: [{ type: 'string' }] }),
    defineField({ name: 'order', title: 'Display Order', type: 'number' }),
  ],
  orderings: [{ title: 'Display Order', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] }],
})
```

- [ ] **Step 4: Practice Area schema**

```ts
// sanity/schemaTypes/practiceArea.ts
import { defineType, defineField } from 'sanity'

export const practiceArea = defineType({
  name: 'practiceArea',
  title: 'Practice Area',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'localeString', validation: r => r.required() }),
    defineField({ name: 'slug', title: 'Slug', type: 'slug', options: { source: 'title.en' }, validation: r => r.required() }),
    defineField({ name: 'icon', title: 'Icon (emoji)', type: 'string' }),
    defineField({ name: 'shortDescription', title: 'Short Description', type: 'localeText' }),
    defineField({ name: 'fullDescription', title: 'Full Description', type: 'localeBlockContent' }),
    defineField({ name: 'caseTypes', title: 'Case Types', type: 'array', of: [{ type: 'localeString' }] }),
    defineField({ name: 'heroImage', title: 'Hero Image', type: 'image', options: { hotspot: true } }),
    defineField({ name: 'order', title: 'Display Order', type: 'number' }),
  ],
  orderings: [{ title: 'Display Order', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] }],
})
```

- [ ] **Step 5: Testimonial schema**

```ts
// sanity/schemaTypes/testimonial.ts
import { defineType, defineField } from 'sanity'

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimonial',
  type: 'document',
  fields: [
    defineField({ name: 'quote', title: 'Quote', type: 'localeText', validation: r => r.required() }),
    defineField({ name: 'clientName', title: 'Client Name', type: 'string', validation: r => r.required() }),
    defineField({ name: 'practiceArea', title: 'Practice Area', type: 'reference', to: [{ type: 'practiceArea' }] }),
    defineField({ name: 'rating', title: 'Rating', type: 'number', validation: r => r.min(1).max(5) }),
  ],
})
```

- [ ] **Step 6: Site Settings schema**

```ts
// sanity/schemaTypes/siteSettings.ts
import { defineType, defineField } from 'sanity'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  __experimental_actions: ['update', 'publish'],
  fields: [
    defineField({ name: 'phone', title: 'Phone', type: 'string' }),
    defineField({ name: 'email', title: 'Email', type: 'string' }),
    defineField({ name: 'address', title: 'Address', type: 'text' }),
    defineField({ name: 'officeHours', title: 'Office Hours', type: 'text' }),
    defineField({
      name: 'socialLinks',
      title: 'Social Links',
      type: 'object',
      fields: [
        { name: 'facebook', title: 'Facebook URL', type: 'url' },
        { name: 'instagram', title: 'Instagram URL', type: 'url' },
        { name: 'linkedin', title: 'LinkedIn URL', type: 'url' },
        { name: 'tiktok', title: 'TikTok URL', type: 'url' },
      ],
    }),
    defineField({ name: 'missionStatement', title: 'Mission Statement', type: 'localeBlockContent' }),
  ],
})
```

- [ ] **Step 7: Register schemas**

```ts
// sanity/schemaTypes/index.ts
import { localeString, localeText, localeBlockContent } from './localeTypes'
import { attorney } from './attorney'
import { practiceArea } from './practiceArea'
import { testimonial } from './testimonial'
import { siteSettings } from './siteSettings'

export const schemaTypes = [
  localeString, localeText, localeBlockContent,
  attorney, practiceArea, testimonial, siteSettings,
]
```

- [ ] **Step 8: Create Sanity config**

```ts
// sanity/sanity.config.ts
import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { schemaTypes } from './schemaTypes'

export default defineConfig({
  name: 'rosales-law',
  title: 'Rosales Law',
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  plugins: [structureTool()],
  schema: { types: schemaTypes },
})
```

- [ ] **Step 9: Commit**

```bash
git add .
git commit -m "feat: add Sanity schemas for attorney, practiceArea, testimonial, siteSettings"
```

---

## Task 4: Sanity Client, Queries & Types

**Files:**
- Create: `src/lib/sanity/client.ts`, `src/lib/sanity/queries.ts`, `src/lib/sanity/types.ts`
- Create: `src/__tests__/lib/sanity/queries.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// src/__tests__/lib/sanity/queries.test.ts
import { describe, it, expect } from 'vitest'
import { getAllPracticeAreasQuery, getAttorneysQuery, getSiteSettingsQuery, getPracticeAreaBySlugQuery } from '@/lib/sanity/queries'

describe('Sanity GROQ queries', () => {
  it('getAllPracticeAreasQuery is a non-empty string', () => {
    expect(typeof getAllPracticeAreasQuery).toBe('string')
    expect(getAllPracticeAreasQuery.length).toBeGreaterThan(0)
  })
  it('getAttorneysQuery is a non-empty string', () => {
    expect(typeof getAttorneysQuery).toBe('string')
    expect(getAttorneysQuery.length).toBeGreaterThan(0)
  })
  it('getSiteSettingsQuery is a non-empty string', () => {
    expect(typeof getSiteSettingsQuery).toBe('string')
    expect(getSiteSettingsQuery.length).toBeGreaterThan(0)
  })
  it('getPracticeAreaBySlugQuery is a non-empty string', () => {
    expect(typeof getPracticeAreaBySlugQuery).toBe('string')
    expect(getPracticeAreaBySlugQuery.length).toBeGreaterThan(0)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test src/__tests__/lib/sanity/queries.test.ts
```
Expected: FAIL — "Cannot find module '@/lib/sanity/queries'"

- [ ] **Step 3: Create TypeScript types**

```ts
// src/lib/sanity/types.ts
export interface LocaleString {
  en: string
  fil: string
}

export interface LocaleText {
  en: string
  fil: string
}

export interface SanityImage {
  asset: { _ref: string; _type: 'reference' }
  hotspot?: { x: number; y: number }
}

export interface Attorney {
  _id: string
  name: string
  slug: { current: string }
  photo: SanityImage
  title: string
  bio: LocaleText
  credentials: string[]
  barNumber: string
  languages: string[]
  order: number
}

export interface PracticeArea {
  _id: string
  title: LocaleString
  slug: { current: string }
  icon: string
  shortDescription: LocaleText
  fullDescription: { en: any[]; fil: any[] }
  caseTypes: LocaleString[]
  heroImage: SanityImage
  order: number
}

export interface Testimonial {
  _id: string
  quote: LocaleText
  clientName: string
  practiceArea: { title: LocaleString }
  rating: number
}

export interface SiteSettings {
  phone: string
  email: string
  address: string
  officeHours: string
  socialLinks: {
    facebook?: string
    instagram?: string
    linkedin?: string
    tiktok?: string
  }
  missionStatement: { en: any[]; fil: any[] }
}
```

- [ ] **Step 4: Create Sanity client**

```ts
// src/lib/sanity/client.ts
import { createClient } from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'
import { SanityImage } from './types'

export const sanityClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  apiVersion: '2024-01-01',
  useCdn: true,
})

const builder = imageUrlBuilder(sanityClient)

export function urlFor(source: SanityImage) {
  return builder.image(source)
}
```

- [ ] **Step 5: Create GROQ queries**

```ts
// src/lib/sanity/queries.ts
export const getAllPracticeAreasQuery = `
  *[_type == "practiceArea"] | order(order asc) {
    _id, title, slug, icon, shortDescription, order
  }
`

export const getPracticeAreaBySlugQuery = `
  *[_type == "practiceArea" && slug.current == $slug][0] {
    _id, title, slug, icon, shortDescription, fullDescription, caseTypes, heroImage
  }
`

export const getAllPracticeAreaSlugsQuery = `
  *[_type == "practiceArea"] { "slug": slug.current }
`

export const getAttorneysQuery = `
  *[_type == "attorney"] | order(order asc) {
    _id, name, slug, photo, title, bio, credentials, barNumber, languages
  }
`

export const getTestimonialsQuery = `
  *[_type == "testimonial"][0...3] {
    _id, quote, clientName, rating,
    practiceArea->{ title }
  }
`

export const getSiteSettingsQuery = `
  *[_type == "siteSettings"][0] {
    phone, email, address, officeHours, socialLinks, missionStatement
  }
`
```

- [ ] **Step 6: Run test to verify it passes**

```bash
npm test src/__tests__/lib/sanity/queries.test.ts
```
Expected: PASS (4 tests)

- [ ] **Step 7: Commit**

```bash
git add .
git commit -m "feat: add Sanity client, GROQ queries, and TypeScript types"
```

---

## Task 5: UI Primitives

**Files:**
- Create: `src/components/ui/GoldButton.tsx`, `src/components/ui/SectionLabel.tsx`, `src/components/ui/GoldDivider.tsx`, `src/components/ui/AnimateOnScroll.tsx`
- Create: `src/__tests__/components/GoldButton.test.tsx`, `src/__tests__/components/AnimateOnScroll.test.tsx`

- [ ] **Step 1: Write failing tests**

```tsx
// src/__tests__/components/GoldButton.test.tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { GoldButton } from '@/components/ui/GoldButton'

describe('GoldButton', () => {
  it('renders label text', () => {
    render(<GoldButton>Contact Us</GoldButton>)
    expect(screen.getByText('Contact Us')).toBeInTheDocument()
  })
  it('renders as anchor when href is provided', () => {
    render(<GoldButton href="/contact">Contact</GoldButton>)
    expect(screen.getByRole('link')).toBeInTheDocument()
  })
  it('applies secondary variant class', () => {
    render(<GoldButton variant="secondary">Learn More</GoldButton>)
    const el = screen.getByText('Learn More')
    expect(el.className).toContain('border')
  })
})
```

```tsx
// src/__tests__/components/AnimateOnScroll.test.tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { AnimateOnScroll } from '@/components/ui/AnimateOnScroll'

describe('AnimateOnScroll', () => {
  it('renders children', () => {
    render(<AnimateOnScroll><p>Hello</p></AnimateOnScroll>)
    expect(screen.getByText('Hello')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test src/__tests__/components/GoldButton.test.tsx src/__tests__/components/AnimateOnScroll.test.tsx
```
Expected: FAIL — "Cannot find module"

- [ ] **Step 3: Implement GoldButton**

```tsx
// src/components/ui/GoldButton.tsx
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface GoldButtonProps {
  children: React.ReactNode
  href?: string
  onClick?: () => void
  variant?: 'primary' | 'secondary'
  className?: string
  type?: 'button' | 'submit'
  disabled?: boolean
}

export function GoldButton({
  children, href, onClick, variant = 'primary', className, type = 'button', disabled,
}: GoldButtonProps) {
  const base = 'inline-block text-xs font-bold tracking-widest uppercase px-6 py-3 rounded-sm transition-all duration-200 disabled:opacity-50'
  const variants = {
    primary: 'bg-white text-dark-900 hover:bg-neutral-100 dark:bg-white dark:text-dark-900',
    secondary: 'border border-white/60 text-white hover:bg-white/10 dark:border-white/60 dark:text-white',
  }
  const classes = cn(base, variants[variant], className)

  if (href) return <Link href={href} className={classes}>{children}</Link>
  return <button type={type} onClick={onClick} className={classes} disabled={disabled}>{children}</button>
}
```

- [ ] **Step 4: Create utils.ts for cn helper**

```ts
// src/lib/utils.ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

Install missing deps:
```bash
npm install clsx tailwind-merge
```

- [ ] **Step 5: Implement SectionLabel**

```tsx
// src/components/ui/SectionLabel.tsx
export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-gold text-[10px] font-semibold tracking-[4px] uppercase mb-3">
      {children}
    </p>
  )
}
```

- [ ] **Step 6: Implement GoldDivider**

```tsx
// src/components/ui/GoldDivider.tsx
export function GoldDivider() {
  return <div className="w-10 h-px bg-gold my-3" />
}
```

- [ ] **Step 7: Implement AnimateOnScroll**

```tsx
// src/components/ui/AnimateOnScroll.tsx
'use client'
import { motion } from 'framer-motion'

interface AnimateOnScrollProps {
  children: React.ReactNode
  className?: string
  delay?: number
}

export function AnimateOnScroll({ children, className, delay = 0 }: AnimateOnScrollProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, ease: 'easeOut', delay }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
```

- [ ] **Step 8: Run tests to verify they pass**

```bash
npm test src/__tests__/components/GoldButton.test.tsx src/__tests__/components/AnimateOnScroll.test.tsx
```
Expected: PASS (4 tests total)

- [ ] **Step 9: Commit**

```bash
git add .
git commit -m "feat: add UI primitives — GoldButton, SectionLabel, GoldDivider, AnimateOnScroll"
```

---

## Task 6: Nav & Footer

**Files:**
- Create: `src/components/layout/Nav.tsx`, `src/components/layout/Footer.tsx`

- [ ] **Step 1: Create Nav**

```tsx
// src/components/layout/Nav.tsx
'use client'
import Link from 'next/link'
import { useTheme } from 'next-themes'
import { useLocale, useTranslations } from 'next-intl'
import { usePathname, useRouter } from 'next/navigation'
import { SunIcon, MoonIcon } from '@heroicons/react/24/outline'
import { useState, useEffect } from 'react'

// Install heroicons: npm install @heroicons/react
// If you prefer not to use heroicons, inline SVGs below.

export function Nav() {
  const t = useTranslations('nav')
  const { theme, setTheme } = useTheme()
  const locale = useLocale()
  const pathname = usePathname()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  function switchLocale() {
    const next = locale === 'en' ? 'fil' : 'en'
    const stripped = pathname.replace(/^\/(en|fil)/, '') || '/'
    router.push(next === 'en' ? stripped : `/fil${stripped}`)
  }

  const navLinks = [
    { label: t('about'), href: `/${locale === 'fil' ? 'fil/' : ''}about` },
    { label: t('practiceAreas'), href: `/${locale === 'fil' ? 'fil/' : ''}practice-areas` },
    { label: t('contact'), href: `/${locale === 'fil' ? 'fil/' : ''}contact` },
  ]

  return (
    <nav className={`fixed top-0 inset-x-0 z-50 flex items-center justify-between px-6 py-4 transition-all duration-300 ${scrolled ? 'bg-dark-900/90 dark:bg-dark-900/90 backdrop-blur-sm border-b border-theme' : 'bg-transparent'}`}>
      <Link href={locale === 'fil' ? '/fil' : '/'} className="text-gold text-[11px] font-bold tracking-[4px] uppercase">
        ROSALES <span className="font-light">LAW</span>
      </Link>

      <div className="flex items-center gap-6">
        {navLinks.map(link => (
          <Link key={link.href} href={link.href} className="text-white/70 hover:text-white text-xs tracking-wide transition-colors">
            {link.label}
          </Link>
        ))}

        <button onClick={switchLocale} className="border border-white/20 rounded-full px-3 py-1 text-[10px] text-white/70 hover:text-white transition-colors">
          {locale === 'en' ? 'FIL' : 'EN'}
        </button>

        {mounted && (
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="text-white/70 hover:text-white transition-colors"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark'
              ? <SunIcon className="w-4 h-4" />
              : <MoonIcon className="w-4 h-4" />
            }
          </button>
        )}
      </div>
    </nav>
  )
}
```

Install heroicons:
```bash
npm install @heroicons/react
```

- [ ] **Step 2: Create Footer**

```tsx
// src/components/layout/Footer.tsx
import Link from 'next/link'
import { useTranslations } from 'next-intl'

export function Footer({ locale }: { locale: string }) {
  const t = useTranslations('footer')
  const prefix = locale === 'fil' ? '/fil' : ''

  return (
    <footer className="bg-dark-900 dark:bg-dark-900 border-t border-theme py-10 px-6">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-start gap-8">
        <div>
          <p className="text-gold text-[11px] font-bold tracking-[4px] uppercase mb-2">ROSALES LAW</p>
          <p className="text-white/40 text-xs">{t('tagline')}</p>
        </div>
        <div className="flex gap-8 text-xs text-white/50">
          <Link href={`${prefix}/about`} className="hover:text-white transition-colors">About</Link>
          <Link href={`${prefix}/practice-areas`} className="hover:text-white transition-colors">Practice Areas</Link>
          <Link href={`${prefix}/contact`} className="hover:text-white transition-colors">Contact</Link>
        </div>
        <p className="text-white/30 text-[10px]">© {new Date().getFullYear()} Rosales Law. {t('rights')}</p>
      </div>
    </footer>
  )
}
```

- [ ] **Step 3: Create locale layout**

```tsx
// src/app/[locale]/layout.tsx
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { ThemeProvider } from 'next-themes'
import { Nav } from '@/components/layout/Nav'
import { Footer } from '@/components/layout/Footer'

export default async function LocaleLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode
  params: { locale: string }
}) {
  const messages = await getMessages()
  return (
    <NextIntlClientProvider messages={messages}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        <Nav />
        <main>{children}</main>
        <Footer locale={locale} />
      </ThemeProvider>
    </NextIntlClientProvider>
  )
}

export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'fil' }]
}
```

- [ ] **Step 4: Verify dev server starts**

```bash
npm run dev
```
Open http://localhost:3000 — should show blank page with Nav visible. No console errors. Expected: Nav renders with "ROSALES LAW" wordmark and links.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: add Nav with theme toggle + language switcher, Footer, locale layout"
```

---

## Task 7: Three.js Hero Canvas

**Files:**
- Create: `src/components/hero/HeroCanvas.tsx`, `src/components/hero/HeroSection.tsx`

- [ ] **Step 1: Create HeroCanvas (Three.js)**

```tsx
// src/components/hero/HeroCanvas.tsx
'use client'
import { useRef, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useTheme } from 'next-themes'
import * as THREE from 'three'

function WireframeShape({ reducedMotion }: { reducedMotion: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const { resolvedTheme } = useTheme()
  const opacity = resolvedTheme === 'dark' ? 0.15 : 0.25

  useFrame((state) => {
    if (!meshRef.current || reducedMotion) return
    meshRef.current.rotation.y += 0.002
    const { x, y } = state.mouse
    meshRef.current.rotation.x += (y * 0.05 - meshRef.current.rotation.x) * 0.02
    meshRef.current.rotation.z += (-x * 0.03 - meshRef.current.rotation.z) * 0.02
  })

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[2.2, 1]} />
      <meshBasicMaterial
        color="#c9a84c"
        wireframe
        transparent
        opacity={opacity}
      />
    </mesh>
  )
}

export function HeroCanvas() {
  const reducedMotion =
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false

  return (
    <Canvas
      className="absolute inset-0 z-0"
      camera={{ position: [0, 0, 5], fov: 60 }}
      style={{ background: 'transparent' }}
    >
      <WireframeShape reducedMotion={reducedMotion} />
    </Canvas>
  )
}
```

- [ ] **Step 2: Create HeroSection**

```tsx
// src/components/hero/HeroSection.tsx
'use client'
import dynamic from 'next/dynamic'
import { useTranslations } from 'next-intl'
import { GoldButton } from '@/components/ui/GoldButton'
import { GoldDivider } from '@/components/ui/GoldDivider'

const HeroCanvas = dynamic(
  () => import('./HeroCanvas').then(m => m.HeroCanvas),
  { ssr: false }
)

export function HeroSection({ locale }: { locale: string }) {
  const t = useTranslations('hero')
  const prefix = locale === 'fil' ? '/fil' : ''

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden bg-dark-900 dark:bg-dark-900">
      <HeroCanvas />

      <div className="relative z-10 text-center px-6 max-w-2xl mx-auto">
        <p className="text-gold text-[10px] tracking-[4px] uppercase mb-4 font-medium">
          {t('eyebrow')}
        </p>
        <h1 className="font-serif text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-0">
          ROSALES LAW
        </h1>
        <div className="flex justify-center">
          <GoldDivider />
        </div>
        <p className="text-white/60 text-sm tracking-[3px] uppercase mb-8">
          {t('tagline')}
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <GoldButton href={`${prefix}/contact`}>{t('cta')}</GoldButton>
          <GoldButton href={`${prefix}/practice-areas`} variant="secondary">{t('services')}</GoldButton>
        </div>
        <div className="mt-12 text-white/30 text-[10px] tracking-widest uppercase animate-bounce">
          ↓ {t('scroll')}
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 3: Verify canvas renders**

Start dev server (`npm run dev`) and visit http://localhost:3000. The hero section should show the rotating gold wireframe shape in the background. Check browser console for Three.js errors.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: add Three.js hero canvas with rotating gold wireframe icosahedron"
```

---

## Task 8: Homepage Sections

**Files:**
- Create: `src/components/sections/PracticeAreasMarquee.tsx`, `src/components/sections/PracticeAreaCard.tsx`, `src/components/sections/PracticeAreasGrid.tsx`, `src/components/sections/AboutStrip.tsx`, `src/components/sections/TestimonialsSection.tsx`, `src/components/sections/FooterCTA.tsx`

- [ ] **Step 1: PracticeAreasMarquee**

```tsx
// src/components/sections/PracticeAreasMarquee.tsx
'use client'
import { motion } from 'framer-motion'
import { PracticeArea } from '@/lib/sanity/types'

const FALLBACK_AREAS = [
  'Civil Law', 'Criminal Law', 'Corporate Law', 'Labor Law',
  'Litigation', 'Family Law', 'Intellectual Property', 'Taxation', 'Immigration Law',
]

export function PracticeAreasMarquee({ areas }: { areas: PracticeArea[] }) {
  const labels = areas.length > 0
    ? areas.map(a => a.title.en)
    : FALLBACK_AREAS

  const doubled = [...labels, ...labels]

  return (
    <div className="bg-gold/10 dark:bg-gold/10 border-y border-gold/20 py-3 overflow-hidden">
      <motion.div
        className="flex gap-8 whitespace-nowrap"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      >
        {doubled.map((label, i) => (
          <span key={i} className="text-gold text-[10px] tracking-[3px] uppercase font-semibold shrink-0">
            {label} <span className="text-gold/40 mx-2">·</span>
          </span>
        ))}
      </motion.div>
    </div>
  )
}
```

- [ ] **Step 2: PracticeAreaCard**

```tsx
// src/components/sections/PracticeAreaCard.tsx
import Link from 'next/link'
import { PracticeArea } from '@/lib/sanity/types'

export function PracticeAreaCard({
  area,
  locale,
  learnMoreLabel,
}: {
  area: PracticeArea
  locale: string
  learnMoreLabel: string
}) {
  const prefix = locale === 'fil' ? '/fil' : ''
  const title = locale === 'fil' ? area.title.fil : area.title.en
  const desc = locale === 'fil' ? area.shortDescription?.fil : area.shortDescription?.en

  return (
    <Link
      href={`${prefix}/practice-areas/${area.slug.current}`}
      className="group block border border-theme rounded-lg p-5 hover:border-gold/40 transition-all duration-300 bg-white/[0.02] dark:bg-white/[0.02] hover:bg-white/[0.04]"
    >
      <div className="text-2xl mb-3">{area.icon}</div>
      <h3 className="text-white dark:text-white font-semibold text-sm mb-2 group-hover:text-gold transition-colors">
        {title}
      </h3>
      {desc && <p className="text-white/50 text-xs leading-relaxed mb-4">{desc}</p>}
      <span className="text-gold text-[10px] tracking-widest uppercase">{learnMoreLabel} →</span>
    </Link>
  )
}
```

- [ ] **Step 3: PracticeAreasGrid**

```tsx
// src/components/sections/PracticeAreasGrid.tsx
import { PracticeArea } from '@/lib/sanity/types'
import { PracticeAreaCard } from './PracticeAreaCard'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { AnimateOnScroll } from '@/components/ui/AnimateOnScroll'
import { useTranslations } from 'next-intl'

export function PracticeAreasGrid({ areas, locale }: { areas: PracticeArea[]; locale: string }) {
  const t = useTranslations('practiceAreas')
  return (
    <section className="bg-dark-800 dark:bg-dark-800 py-20 px-6">
      <div className="max-w-5xl mx-auto">
        <AnimateOnScroll>
          <SectionLabel>{t('howWeHelp')}</SectionLabel>
          <h2 className="font-serif text-3xl font-bold text-white mb-10">{t('title')}</h2>
        </AnimateOnScroll>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {areas.map((area, i) => (
            <AnimateOnScroll key={area._id} delay={i * 0.06}>
              <PracticeAreaCard area={area} locale={locale} learnMoreLabel={t('learnMore')} />
            </AnimateOnScroll>
          ))}
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 4: AboutStrip**

```tsx
// src/components/sections/AboutStrip.tsx
import { SectionLabel } from '@/components/ui/SectionLabel'
import { AnimateOnScroll } from '@/components/ui/AnimateOnScroll'
import { useTranslations } from 'next-intl'

const STATS = [
  { value: '10+', label: 'Practice Areas' },
  { value: '2', label: 'Languages' },
  { value: 'Free', label: 'Consultation' },
]

export function AboutStrip({ locale }: { locale: string }) {
  const t = useTranslations('about')
  return (
    <section className="bg-dark-900 dark:bg-dark-900 py-20 px-6 border-t border-theme">
      <div className="max-w-5xl mx-auto grid md:grid-cols-[3fr_1fr_1fr_1fr] gap-10 items-center">
        <AnimateOnScroll>
          <SectionLabel>{t('title')}</SectionLabel>
          <p className="text-white/60 text-sm leading-relaxed mb-4">
            A trusted law firm dedicated to serving the Filipino community with integrity, experience, and heart.
            Fluent in English and Filipino — because you deserve a lawyer who truly understands you.
          </p>
          <a href={`${locale === 'fil' ? '/fil' : ''}/about`} className="text-gold text-[10px] tracking-widest uppercase hover:underline">
            {t('meetTeam')} →
          </a>
        </AnimateOnScroll>
        {STATS.map((stat, i) => (
          <AnimateOnScroll key={stat.label} delay={0.1 + i * 0.1}>
            <div className="text-center border-l border-theme pl-6">
              <p className="font-serif text-4xl font-bold text-gold">{stat.value}</p>
              <p className="text-white/40 text-[10px] uppercase tracking-widest mt-1">{stat.label}</p>
            </div>
          </AnimateOnScroll>
        ))}
      </div>
    </section>
  )
}
```

- [ ] **Step 5: TestimonialsSection**

```tsx
// src/components/sections/TestimonialsSection.tsx
import { Testimonial } from '@/lib/sanity/types'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { AnimateOnScroll } from '@/components/ui/AnimateOnScroll'
import { useTranslations } from 'next-intl'

export function TestimonialsSection({
  testimonials,
  locale,
}: {
  testimonials: Testimonial[]
  locale: string
}) {
  const t = useTranslations('testimonials')
  if (!testimonials.length) return null

  return (
    <section className="bg-dark-800 dark:bg-dark-800 py-20 px-6 border-t border-theme">
      <div className="max-w-5xl mx-auto">
        <AnimateOnScroll>
          <SectionLabel>{t('title')}</SectionLabel>
        </AnimateOnScroll>
        <div className="space-y-8 mt-8">
          {testimonials.map((t, i) => {
            const quote = locale === 'fil' ? t.quote.fil : t.quote.en
            const area = locale === 'fil' ? t.practiceArea?.title?.fil : t.practiceArea?.title?.en
            return (
              <AnimateOnScroll key={t._id} delay={i * 0.1}>
                <blockquote className="border-l-2 border-gold pl-5">
                  <p className="text-white/80 text-sm leading-relaxed italic">"{quote}"</p>
                  <footer className="mt-3 text-gold text-[10px] tracking-widest uppercase">
                    — {t.clientName}{area ? `, ${area}` : ''}
                  </footer>
                </blockquote>
              </AnimateOnScroll>
            )
          })}
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 6: FooterCTA**

```tsx
// src/components/sections/FooterCTA.tsx
import { GoldButton } from '@/components/ui/GoldButton'
import { AnimateOnScroll } from '@/components/ui/AnimateOnScroll'
import { useTranslations } from 'next-intl'

export function FooterCTA({ locale }: { locale: string }) {
  const t = useTranslations('footer')
  const prefix = locale === 'fil' ? '/fil' : ''
  return (
    <section className="bg-dark-700 dark:bg-dark-700 border-t border-gold/20 py-20 px-6 text-center">
      <AnimateOnScroll>
        <p className="text-white/40 text-[10px] uppercase tracking-widest mb-3">Ready to get started?</p>
        <h2 className="font-serif text-3xl font-bold text-white mb-8">{t('tagline')}</h2>
        <GoldButton href={`${prefix}/contact`}>{t('cta')}</GoldButton>
      </AnimateOnScroll>
    </section>
  )
}
```

- [ ] **Step 7: Commit**

```bash
git add .
git commit -m "feat: add all homepage sections — marquee, grid, about strip, testimonials, footer CTA"
```

---

## Task 9: Homepage Assembly

**Files:**
- Create: `src/app/[locale]/page.tsx`

- [ ] **Step 1: Create home page**

```tsx
// src/app/[locale]/page.tsx
import { sanityClient } from '@/lib/sanity/client'
import { getAllPracticeAreasQuery, getTestimonialsQuery } from '@/lib/sanity/queries'
import { PracticeArea, Testimonial } from '@/lib/sanity/types'
import { HeroSection } from '@/components/hero/HeroSection'
import { PracticeAreasMarquee } from '@/components/sections/PracticeAreasMarquee'
import { PracticeAreasGrid } from '@/components/sections/PracticeAreasGrid'
import { AboutStrip } from '@/components/sections/AboutStrip'
import { TestimonialsSection } from '@/components/sections/TestimonialsSection'
import { FooterCTA } from '@/components/sections/FooterCTA'

export default async function HomePage({ params: { locale } }: { params: { locale: string } }) {
  const [areas, testimonials] = await Promise.all([
    sanityClient.fetch<PracticeArea[]>(getAllPracticeAreasQuery),
    sanityClient.fetch<Testimonial[]>(getTestimonialsQuery),
  ])

  return (
    <>
      <HeroSection locale={locale} />
      <PracticeAreasMarquee areas={areas} />
      <PracticeAreasGrid areas={areas} locale={locale} />
      <AboutStrip locale={locale} />
      <TestimonialsSection testimonials={testimonials} locale={locale} />
      <FooterCTA locale={locale} />
    </>
  )
}
```

- [ ] **Step 2: Verify homepage renders**

```bash
npm run dev
```
Open http://localhost:3000. Expected: Hero with rotating 3D shape visible, marquee bar, section headings. No console errors.

- [ ] **Step 3: Commit**

```bash
git add .
git commit -m "feat: assemble homepage with all sections and Sanity data fetching"
```

---

## Task 10: Inner Pages

**Files:**
- Create: `src/components/pages/PageHero.tsx`, `src/components/pages/AttorneyCard.tsx`
- Create: `src/app/[locale]/about/page.tsx`, `src/app/[locale]/practice-areas/page.tsx`, `src/app/[locale]/practice-areas/[slug]/page.tsx`

- [ ] **Step 1: PageHero component**

```tsx
// src/components/pages/PageHero.tsx
import { SectionLabel } from '@/components/ui/SectionLabel'

export function PageHero({ label, title }: { label?: string; title: string }) {
  return (
    <section className="relative bg-dark-900 dark:bg-dark-900 pt-32 pb-16 px-6 text-center border-b border-theme">
      <div className="max-w-3xl mx-auto">
        {label && <SectionLabel>{label}</SectionLabel>}
        <h1 className="font-serif text-4xl md:text-5xl font-bold text-white">{title}</h1>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: AttorneyCard component**

```tsx
// src/components/pages/AttorneyCard.tsx
import Image from 'next/image'
import { Attorney } from '@/lib/sanity/types'
import { urlFor } from '@/lib/sanity/client'

export function AttorneyCard({ attorney, locale }: { attorney: Attorney; locale: string }) {
  const bio = locale === 'fil' ? attorney.bio?.fil : attorney.bio?.en
  return (
    <article className="border border-theme rounded-lg overflow-hidden bg-white/[0.02] dark:bg-white/[0.02]">
      {attorney.photo && (
        <div className="relative h-48 bg-dark-700">
          <Image
            src={urlFor(attorney.photo).width(400).height(300).url()}
            alt={attorney.name}
            fill
            className="object-cover"
          />
        </div>
      )}
      <div className="p-5">
        <h3 className="text-white font-semibold text-base">{attorney.name}</h3>
        {attorney.title && (
          <p className="text-gold text-[10px] tracking-widest uppercase mt-1">{attorney.title}</p>
        )}
        {bio && <p className="text-white/50 text-xs leading-relaxed mt-3">{bio}</p>}
        {attorney.languages?.length > 0 && (
          <p className="text-white/30 text-[10px] mt-3">
            Languages: {attorney.languages.join(', ')}
          </p>
        )}
      </div>
    </article>
  )
}
```

- [ ] **Step 3: About page**

```tsx
// src/app/[locale]/about/page.tsx
import { sanityClient } from '@/lib/sanity/client'
import { getAttorneysQuery } from '@/lib/sanity/queries'
import { Attorney } from '@/lib/sanity/types'
import { PageHero } from '@/components/pages/PageHero'
import { AttorneyCard } from '@/components/pages/AttorneyCard'
import { AnimateOnScroll } from '@/components/ui/AnimateOnScroll'
import { getTranslations } from 'next-intl/server'

export default async function AboutPage({ params: { locale } }: { params: { locale: string } }) {
  const [attorneys, t] = await Promise.all([
    sanityClient.fetch<Attorney[]>(getAttorneysQuery),
    getTranslations('about'),
  ])

  return (
    <>
      <PageHero label="Our Story" title={t('title')} />
      <section className="bg-dark-800 dark:bg-dark-800 py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <AnimateOnScroll>
            <h2 className="font-serif text-2xl font-bold text-white mb-10">{t('meetTeam')}</h2>
          </AnimateOnScroll>
          <div className="grid md:grid-cols-2 gap-6">
            {attorneys.map((attorney, i) => (
              <AnimateOnScroll key={attorney._id} delay={i * 0.1}>
                <AttorneyCard attorney={attorney} locale={locale} />
              </AnimateOnScroll>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
```

- [ ] **Step 4: Practice Areas index page**

```tsx
// src/app/[locale]/practice-areas/page.tsx
import { sanityClient } from '@/lib/sanity/client'
import { getAllPracticeAreasQuery } from '@/lib/sanity/queries'
import { PracticeArea } from '@/lib/sanity/types'
import { PageHero } from '@/components/pages/PageHero'
import { PracticeAreaCard } from '@/components/sections/PracticeAreaCard'
import { AnimateOnScroll } from '@/components/ui/AnimateOnScroll'
import { getTranslations } from 'next-intl/server'

export default async function PracticeAreasPage({ params: { locale } }: { params: { locale: string } }) {
  const [areas, t] = await Promise.all([
    sanityClient.fetch<PracticeArea[]>(getAllPracticeAreasQuery),
    getTranslations('practiceAreas'),
  ])

  return (
    <>
      <PageHero label={t('howWeHelp')} title={t('title')} />
      <section className="bg-dark-800 dark:bg-dark-800 py-20 px-6">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-4">
          {areas.map((area, i) => (
            <AnimateOnScroll key={area._id} delay={i * 0.06}>
              <PracticeAreaCard area={area} locale={locale} learnMoreLabel={t('learnMore')} />
            </AnimateOnScroll>
          ))}
        </div>
      </section>
    </>
  )
}
```

- [ ] **Step 5: Practice Area detail page**

```tsx
// src/app/[locale]/practice-areas/[slug]/page.tsx
import { notFound } from 'next/navigation'
import { sanityClient } from '@/lib/sanity/client'
import { getPracticeAreaBySlugQuery, getAllPracticeAreaSlugsQuery } from '@/lib/sanity/queries'
import { PracticeArea } from '@/lib/sanity/types'
import { PageHero } from '@/components/pages/PageHero'
import { GoldButton } from '@/components/ui/GoldButton'
import { AnimateOnScroll } from '@/components/ui/AnimateOnScroll'

export async function generateStaticParams() {
  const slugs = await sanityClient.fetch<{ slug: string }[]>(getAllPracticeAreaSlugsQuery)
  return slugs.flatMap(({ slug }) => [
    { locale: 'en', slug },
    { locale: 'fil', slug },
  ])
}

export default async function PracticeAreaDetailPage({
  params: { locale, slug },
}: {
  params: { locale: string; slug: string }
}) {
  const area = await sanityClient.fetch<PracticeArea>(getPracticeAreaBySlugQuery, { slug })
  if (!area) notFound()

  const title = locale === 'fil' ? area.title.fil : area.title.en
  const desc = locale === 'fil' ? area.shortDescription?.fil : area.shortDescription?.en
  const caseTypes = area.caseTypes?.map(ct => locale === 'fil' ? ct.fil : ct.en) ?? []
  const prefix = locale === 'fil' ? '/fil' : ''

  return (
    <>
      <PageHero label="Practice Area" title={title} />
      <section className="bg-dark-800 dark:bg-dark-800 py-20 px-6">
        <div className="max-w-3xl mx-auto">
          {desc && (
            <AnimateOnScroll>
              <p className="text-white/60 text-sm leading-relaxed mb-10">{desc}</p>
            </AnimateOnScroll>
          )}
          {caseTypes.length > 0 && (
            <AnimateOnScroll delay={0.1}>
              <h2 className="font-serif text-xl font-bold text-white mb-4">What We Handle</h2>
              <ul className="space-y-2 mb-10">
                {caseTypes.map((ct, i) => (
                  <li key={i} className="text-white/60 text-sm flex items-start gap-2">
                    <span className="text-gold mt-1">—</span>
                    {ct}
                  </li>
                ))}
              </ul>
            </AnimateOnScroll>
          )}
          <AnimateOnScroll delay={0.2}>
            <GoldButton href={`${prefix}/contact`}>Book a Free Consultation</GoldButton>
          </AnimateOnScroll>
        </div>
      </section>
    </>
  )
}
```

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "feat: add About, Practice Areas index, and Practice Area detail pages"
```

---

## Task 11: Contact Form & Server Action

**Files:**
- Create: `src/lib/resend.ts`, `src/actions/contact.ts`, `src/components/contact/ContactForm.tsx`, `src/app/[locale]/contact/page.tsx`
- Create: `src/__tests__/actions/contact.test.ts`, `src/__tests__/components/ContactForm.test.tsx`

- [ ] **Step 1: Write failing tests**

```ts
// src/__tests__/actions/contact.test.ts
import { describe, it, expect, vi } from 'vitest'

vi.mock('@/lib/resend', () => ({
  resendClient: { emails: { send: vi.fn().mockResolvedValue({ id: 'test-id' }) } },
}))

describe('contact server action', () => {
  it('returns error when required fields are missing', async () => {
    const { submitContactForm } = await import('@/actions/contact')
    const result = await submitContactForm({ name: '', email: '', phone: '', practiceArea: '', message: '' })
    expect(result.success).toBe(false)
    expect(result.error).toBeTruthy()
  })

  it('returns error for invalid email', async () => {
    const { submitContactForm } = await import('@/actions/contact')
    const result = await submitContactForm({
      name: 'Test User', email: 'not-an-email', phone: '123', practiceArea: 'Civil Law', message: 'Hello'
    })
    expect(result.success).toBe(false)
  })
})
```

```tsx
// src/__tests__/components/ContactForm.test.tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}))

vi.mock('@/actions/contact', () => ({
  submitContactForm: vi.fn(),
}))

describe('ContactForm', () => {
  it('renders all form fields', async () => {
    const { ContactForm } = await import('@/components/contact/ContactForm')
    render(<ContactForm />)
    expect(screen.getByPlaceholderText('name')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('email')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('phone')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('message')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test src/__tests__/actions/contact.test.ts src/__tests__/components/ContactForm.test.tsx
```
Expected: FAIL — "Cannot find module"

- [ ] **Step 3: Add Resend API key to env**

Add to `.env.local`:
```
RESEND_API_KEY=re_your_key_here
CONTACT_EMAIL=info@rosaleslaw.com
```
Get API key at resend.com → sign up → API Keys → Create.

- [ ] **Step 4: Create Resend client**

```ts
// src/lib/resend.ts
import { Resend } from 'resend'

export const resendClient = new Resend(process.env.RESEND_API_KEY)
```

- [ ] **Step 5: Create Server Action**

```ts
// src/actions/contact.ts
'use server'
import { resendClient } from '@/lib/resend'

interface ContactFormData {
  name: string
  email: string
  phone: string
  practiceArea: string
  message: string
}

interface Result {
  success: boolean
  error?: string
}

export async function submitContactForm(data: ContactFormData): Promise<Result> {
  if (!data.name || !data.email || !data.message || !data.practiceArea) {
    return { success: false, error: 'All fields are required.' }
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(data.email)) {
    return { success: false, error: 'Invalid email address.' }
  }

  try {
    await resendClient.emails.send({
      from: 'Rosales Law Website <noreply@rosaleslaw.com>',
      to: process.env.CONTACT_EMAIL!,
      subject: `New Inquiry: ${data.practiceArea} — ${data.name}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${data.name}</p>
        <p><strong>Email:</strong> ${data.email}</p>
        <p><strong>Phone:</strong> ${data.phone}</p>
        <p><strong>Practice Area:</strong> ${data.practiceArea}</p>
        <p><strong>Message:</strong></p>
        <p>${data.message}</p>
      `,
    })
    return { success: true }
  } catch {
    return { success: false, error: 'Failed to send message. Please try again.' }
  }
}
```

- [ ] **Step 6: Create ContactForm component**

```tsx
// src/components/contact/ContactForm.tsx
'use client'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { submitContactForm } from '@/actions/contact'
import { GoldButton } from '@/components/ui/GoldButton'

const PRACTICE_AREAS = [
  'Civil Law', 'Criminal Law', 'Corporate Law & Business Law',
  'Labor and Employment Law', 'Litigation & Arbitration', 'Family Law',
  'Intellectual Property Law', 'Taxation Law', 'Immigration Law', 'Other',
]

const inputClass = 'w-full bg-white/5 dark:bg-white/5 border border-theme rounded px-4 py-3 text-white dark:text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-gold/50 transition-colors'

export function ContactForm() {
  const t = useTranslations('contact')
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState<{ success?: boolean; error?: string } | null>(null)
  const [form, setForm] = useState({ name: '', email: '', phone: '', practiceArea: '', message: '' })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    const res = await submitContactForm(form)
    setResult(res)
    setPending(false)
    if (res.success) setForm({ name: '', email: '', phone: '', practiceArea: '', message: '' })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input className={inputClass} placeholder={t('name')} value={form.name}
        onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
      <input className={inputClass} type="email" placeholder={t('email')} value={form.email}
        onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
      <input className={inputClass} placeholder={t('phone')} value={form.phone}
        onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
      <select className={inputClass} value={form.practiceArea}
        onChange={e => setForm(f => ({ ...f, practiceArea: e.target.value }))} required>
        <option value="">{t('selectArea')}</option>
        {PRACTICE_AREAS.map(a => <option key={a} value={a}>{a}</option>)}
      </select>
      <textarea className={`${inputClass} h-32 resize-none`} placeholder={t('message')} value={form.message}
        onChange={e => setForm(f => ({ ...f, message: e.target.value }))} required />
      {result?.error && <p className="text-red-400 text-xs">{result.error}</p>}
      {result?.success && <p className="text-green-400 text-xs">{t('success')}</p>}
      <GoldButton type="submit" disabled={pending}>
        {pending ? t('sending') : t('send')}
      </GoldButton>
    </form>
  )
}
```

- [ ] **Step 7: Create Contact page**

```tsx
// src/app/[locale]/contact/page.tsx
import { sanityClient } from '@/lib/sanity/client'
import { getSiteSettingsQuery } from '@/lib/sanity/queries'
import { SiteSettings } from '@/lib/sanity/types'
import { PageHero } from '@/components/pages/PageHero'
import { ContactForm } from '@/components/contact/ContactForm'
import { AnimateOnScroll } from '@/components/ui/AnimateOnScroll'
import { getTranslations } from 'next-intl/server'

export default async function ContactPage({ params: { locale } }: { params: { locale: string } }) {
  const [settings, t] = await Promise.all([
    sanityClient.fetch<SiteSettings>(getSiteSettingsQuery),
    getTranslations('contact'),
  ])

  return (
    <>
      <PageHero label={t('subtitle')} title={t('title')} />
      <section className="bg-dark-800 dark:bg-dark-800 py-20 px-6">
        <div className="max-w-5xl mx-auto grid md:grid-cols-[3fr_2fr] gap-16">
          <AnimateOnScroll>
            <h2 className="font-serif text-xl font-bold text-white mb-6">Send a Message</h2>
            <ContactForm />
          </AnimateOnScroll>
          <AnimateOnScroll delay={0.1}>
            <div className="space-y-6">
              <h2 className="font-serif text-xl font-bold text-white mb-6">Contact Info</h2>
              {settings?.phone && (
                <div>
                  <p className="text-gold text-[10px] tracking-widest uppercase mb-1">Phone</p>
                  <a href={`tel:${settings.phone}`} className="text-white/70 text-sm hover:text-white">{settings.phone}</a>
                </div>
              )}
              {settings?.email && (
                <div>
                  <p className="text-gold text-[10px] tracking-widest uppercase mb-1">Email</p>
                  <a href={`mailto:${settings.email}`} className="text-white/70 text-sm hover:text-white">{settings.email}</a>
                </div>
              )}
              {settings?.address && (
                <div>
                  <p className="text-gold text-[10px] tracking-widest uppercase mb-1">Office</p>
                  <p className="text-white/70 text-sm whitespace-pre-line">{settings.address}</p>
                </div>
              )}
              {settings?.officeHours && (
                <div>
                  <p className="text-gold text-[10px] tracking-widest uppercase mb-1">Hours</p>
                  <p className="text-white/70 text-sm whitespace-pre-line">{settings.officeHours}</p>
                </div>
              )}
              <div>
                <p className="text-gold text-[10px] tracking-widest uppercase mb-1">Languages</p>
                <p className="text-white/70 text-sm">English · Filipino</p>
              </div>
            </div>
          </AnimateOnScroll>
        </div>
      </section>
    </>
  )
}
```

- [ ] **Step 8: Run all tests**

```bash
npm test
```
Expected: All tests pass.

- [ ] **Step 9: Commit**

```bash
git add .
git commit -m "feat: add contact form with Server Action, Resend email, and contact page"
```

---

## Task 12: SEO Metadata

**Files:**
- Modify: `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`, `src/app/[locale]/about/page.tsx`, `src/app/[locale]/practice-areas/page.tsx`, `src/app/[locale]/practice-areas/[slug]/page.tsx`, `src/app/[locale]/contact/page.tsx`

- [ ] **Step 1: Add metadata to locale layout**

Add to `src/app/[locale]/layout.tsx`:
```tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { default: 'Rosales Law', template: '%s | Rosales Law' },
  description: 'Full-service law firm serving the Filipino community. Bilingual in English and Filipino. Free consultations.',
  openGraph: {
    siteName: 'Rosales Law',
    locale: 'en_US',
    type: 'website',
  },
}
```

- [ ] **Step 2: Add page-level metadata to Home**

Add to `src/app/[locale]/page.tsx`:
```tsx
export const metadata = {
  title: 'Rosales Law — Justice. Honor. Results.',
  description: 'Full-service Filipino law firm. Personal Injury, Immigration, Family Law, Criminal Defense, Corporate, and more. Bilingual English & Filipino.',
}
```

- [ ] **Step 3: Add metadata to About**

Add to `src/app/[locale]/about/page.tsx`:
```tsx
export const metadata = {
  title: 'About',
  description: 'Meet the Rosales Law team. Dedicated to serving the Filipino community with integrity and expertise.',
}
```

- [ ] **Step 4: Add metadata to Practice Areas index**

Add to `src/app/[locale]/practice-areas/page.tsx`:
```tsx
export const metadata = {
  title: 'Practice Areas',
  description: 'Rosales Law handles Civil, Criminal, Corporate, Family, Immigration, Labor, IP, Tax law, and more.',
}
```

- [ ] **Step 5: Add dynamic metadata to Practice Area detail**

Replace the function signature in `src/app/[locale]/practice-areas/[slug]/page.tsx` and add:
```tsx
export async function generateMetadata({ params: { slug, locale } }: { params: { locale: string; slug: string } }) {
  const area = await sanityClient.fetch<PracticeArea>(getPracticeAreaBySlugQuery, { slug })
  if (!area) return {}
  const title = locale === 'fil' ? area.title.fil : area.title.en
  return { title, description: locale === 'fil' ? area.shortDescription?.fil : area.shortDescription?.en }
}
```

- [ ] **Step 6: Add metadata to Contact**

Add to `src/app/[locale]/contact/page.tsx`:
```tsx
export const metadata = {
  title: 'Contact — Free Consultation',
  description: 'Contact Rosales Law for a free consultation. We speak English and Filipino.',
}
```

- [ ] **Step 7: Commit**

```bash
git add .
git commit -m "feat: add SEO metadata to all pages"
```

---

## Task 13: Vercel Deployment

**Files:**
- Create: `.env.local` (already exists), `.gitignore` update, `vercel.json`

- [ ] **Step 1: Ensure .gitignore covers secrets**

Verify `.gitignore` contains:
```
.env.local
.env*.local
.next/
node_modules/
.sanity/
```

- [ ] **Step 2: Add Sanity content to CMS**

Run the Sanity Studio locally and seed initial content:
```bash
npx sanity@latest dev
```
Open http://localhost:3333 → add:
- 1 x Site Settings (phone, email, address, hours)
- 10 x Practice Areas (one per area, with icon, title EN+FIL, short description EN+FIL)
- 1 x Attorney (Atty. Francisco Rosales)
- 1–3 x Testimonials

- [ ] **Step 3: Deploy to Vercel**

```bash
npx vercel --prod
```
When prompted:
- Link to existing project or create new
- Set root directory to `.` (default)

Then add all environment variables in Vercel dashboard → Settings → Environment Variables:
```
NEXT_PUBLIC_SANITY_PROJECT_ID=xxx
NEXT_PUBLIC_SANITY_DATASET=production
RESEND_API_KEY=re_xxx
CONTACT_EMAIL=info@rosaleslaw.com
```

- [ ] **Step 4: Verify production build**

```bash
npm run build
```
Expected: Build succeeds with no TypeScript errors. All static pages generated for both `en` and `fil` locales.

- [ ] **Step 5: Final commit**

```bash
git add .
git commit -m "feat: complete Rosales Law website — bilingual, dark/light mode, Three.js, Sanity CMS, Resend"
```

---

## Self-Review

**Spec coverage check:**
- ✅ Dark & Prestige style with light mode — `next-themes`, Tailwind `darkMode: 'class'`, Task 1
- ✅ Three.js rotating gold wireframe — Task 7
- ✅ Cinematic homepage layout — Task 8 + Task 9
- ✅ Scroll animations on all sections — `AnimateOnScroll` via Framer Motion, Task 5, used in all sections
- ✅ EN + Filipino i18n — Task 2
- ✅ Sanity CMS (all 4 schemas) — Task 3 + Task 4
- ✅ All 4 pages — Tasks 9, 10
- ✅ 10 practice areas — PRACTICE_AREAS constant in ContactForm, Sanity content Task 13
- ✅ Contact form → Resend — Task 11
- ✅ TikTok in social links — siteSettings schema Task 3
- ✅ SEO metadata — Task 12
- ✅ Vercel deployment — Task 13
- ✅ prefers-reduced-motion — Task 7, HeroCanvas
- ✅ generateStaticParams for both locales — Task 10 (practice area slugs), Task 6 (locale layout)

**Placeholder scan:** No TBD or TODO present. All code blocks are complete. ✓

**Type consistency:** `PracticeArea`, `Attorney`, `Testimonial`, `SiteSettings` defined in Task 4 and used consistently in Tasks 8–11. `locale` prop passed as string throughout. `urlFor` imported from `@/lib/sanity/client` wherever images are used. ✓
