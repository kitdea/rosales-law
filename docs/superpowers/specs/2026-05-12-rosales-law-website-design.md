# Rosales Law — Website Design Spec

**Date:** 2026-05-12  
**Status:** Approved by Francisco Rosales

---

## Overview

A full-service law firm website for Rosales Law, serving the Filipino community. The site balances lead generation, credibility, and client education equally. It is bilingual (English + Filipino) and uses a Dark & Prestige visual style with a cinematic Three.js hero and transition animation in all sections when you scroll down.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 — App Router |
| Language | TypeScript |
| Styling | Tailwind CSS |
| 3D Animation | Three.js via `@react-three/fiber` + `@react-three/drei` |
| i18n | `next-intl` — English + Filipino (Tagalog) |
| CMS | Sanity (headless, free tier) |
| Email | Resend — contact form submissions |
| Hosting | Vercel |

---

## Visual Design

**Style:** Dark & Prestige with light mode support  
**Default mode:** Dark  
**Mode toggle:** Sun/moon icon in Nav, persisted via `localStorage` + `next-themes`

### Dark Mode
**Background:** Near-black (`#070709`, `#0a0a0f`, `#0d0d12`)  
**Accent:** Gold (`#c9a84c`)  
**Text:** White / light gray / muted gray (`#888`, `#666`)  
**Buttons:** Solid white (primary), outlined white (secondary)  
**Borders:** `rgba(255, 255, 255, 0.12)`

### Light Mode
**Background:** Off-white / warm gray (`#f8f7f4`, `#fff`, `#f0eeea`)  
**Accent:** Gold (`#c9a84c`) — same  
**Text:** Dark charcoal (`#1a1a1a`, `#333`, `#666`)  
**Buttons:** Solid dark charcoal (primary), outlined charcoal (secondary)  
**Borders:** `rgba(0, 0, 0, 0.10)`

### Shared
**Typography:** Bold serif for headings (Playfair Display), clean sans-serif for body (Inter)  
**Three.js shape:** Gold wireframe in both modes — opacity adjusts (`0.15` dark / `0.25` light)  

---

## Three.js Hero Animation

A large, slowly rotating low-poly geometric wireframe shape (icosahedron or dodecahedron) rendered in gold (`#c9a84c`) with `MeshBasicMaterial` in wireframe mode. The shape fills the center of the hero background at low opacity (~15%), creating depth behind the hero text.

- Rendered via `@react-three/fiber` `<Canvas>`
- Slow continuous Y-axis rotation (`0.002` rad/frame)
- Subtle mouse-parallax tilt on pointer move
- `React.lazy` + `Suspense` — loaded only after hydration
- Respects `prefers-reduced-motion` (pauses rotation if set)
- Canvas is `position: absolute`, `inset: 0`, `z-index: 0` — text overlays it

---

## Page Map

```
/[locale]
├── /                          Home
├── /about                     About & Attorney Profiles
├── /practice-areas            All Practice Areas
│   └── /practice-areas/[slug] Individual Practice Area
└── /contact                   Contact & Free Consultation
```

Locales: `/en/...` and `/fil/...`  
Default locale: `en` (no prefix — `/` resolves to English)

---

## Pages

### Home (`/`)

**Layout:** Cinematic — full-screen hero with centered 3D shape, scroll-driven content below.

**Sections (top to bottom):**

1. **Navigation** — transparent overlay, `ROSALES LAW` wordmark left, nav links + EN/FIL toggle right
2. **Hero** — full-viewport, centered text over Three.js shape
   - Eyebrow: `Filipino-American Law Firm`
   - H1: `ROSALES LAW`
   - Gold divider line
   - Tagline: `Justice. Honor. Results.`
   - CTAs: `FREE CONSULTATION` (solid gold) + `OUR SERVICES` (outlined)
   - Scroll indicator: `↓ SCROLL`
3. **Practice Areas Marquee** — scrolling trust bar with all 7 practice area names in gold
4. **Practice Areas Grid** — 2-column cards, each with icon, name, short description, `Learn More →` link. All 7 areas.
5. **About + Stats Strip** — firm description left, three stat columns right (7 Practice Areas / 2 Languages / Free Consultation)
6. **Testimonials** — gold left-border quote block, client name + practice area
7. **Footer CTA** — `We're here to fight for you.` + `BOOK A FREE CONSULTATION` button

---

### About (`/about`)

**Sections:**
1. **Page Hero** — small centered hero with subtle 3D shape at low opacity in background, page title
2. **Firm Story** — mission, founding story, community commitment (from Sanity `SiteSettings`)
3. **Attorney Profiles** — grid of attorney cards (photo, name, title, bio, languages) pulled from Sanity `Attorney` documents

---

### Practice Areas (`/practice-areas`)

**Sections:**
1. **Page Hero** — title `Our Practice Areas`
2. **3-column grid** — all 7 practice area cards (icon, name, short description, `Learn More →`)

**Practice areas:**
- Civil Law
- Criminal Law
- Corporate Law & Business Law
- Labor and Employment Law
- Litigation & Arbitration
- Family Law
- Intellectual Property Law
- Taxation Law
- Immigration Law
- Other Specialized Fields

---

### Practice Area Detail (`/practice-areas/[slug]`)

Dynamically generated from Sanity `PracticeArea` documents.

**Sections:**
1. **Hero** — practice area name, hero image or dark gradient
2. **Description** — full rich-text content (EN/FIL from Sanity)
3. **What We Handle** — bullet list of case types
4. **CTA** — `Book a Free Consultation` button linking to `/contact`

---

### Contact (`/contact`)

**Layout:** Two-column — form left, contact info right.

**Form fields:** Full Name, Email, Phone, Practice Area (dropdown), Message  
**Submission:** Next.js Server Action → Resend API → email to firm  
**Contact info:** Phone, Email, Office Address, Hours, Languages (from Sanity `SiteSettings`)

---

## Sanity Content Types

### `attorney`
```
name: string
slug: slug
photo: image
title: string                    // e.g. "Founding Attorney"
bio: localeText (EN + FIL)
credentials: string[]
barNumber: string
languages: string[]
order: number
```

### `practiceArea`
```
title: localeString (EN + FIL)
slug: slug
icon: string                     // emoji or icon name
shortDescription: localeText
fullDescription: localeBlockContent
caseTypes: localeString[]
heroImage: image
order: number
```

### `testimonial`
```
quote: localeText (EN + FIL)
clientName: string
practiceArea: reference → practiceArea
rating: number (1–5)
```

### `siteSettings` (singleton)
```
phone: string
email: string
address: text
officeHours: text
socialLinks: { facebook, instagram, linkedin, tiktok }
missionStatement: localeBlockContent
```

---

## i18n Strategy

- `next-intl` handles all routing, middleware, and translation hooks
- UI strings: `messages/en.json` and `messages/fil.json`
- CMS content: localized fields in Sanity (`localeText`, `localeString`, `localeBlockContent` types)
- Language toggle in nav sets locale cookie, persists across pages
- `generateStaticParams` generates both `/en` and `/fil` variants at build time

---

## Component Structure

```
src/
├── app/
│   └── [locale]/
│       ├── layout.tsx           // root layout, nav, footer
│       ├── page.tsx             // home
│       ├── about/page.tsx
│       ├── practice-areas/
│       │   ├── page.tsx
│       │   └── [slug]/page.tsx
│       └── contact/page.tsx
├── components/
│   ├── layout/
│   │   ├── Nav.tsx
│   │   └── Footer.tsx
│   ├── hero/
│   │   ├── HeroCanvas.tsx       // Three.js canvas (lazy loaded)
│   │   └── HeroSection.tsx      // text overlay + CTAs
│   ├── sections/
│   │   ├── PracticeAreasGrid.tsx
│   │   ├── PracticeAreaCard.tsx
│   │   ├── AboutStrip.tsx
│   │   ├── TestimonialsSection.tsx
│   │   └── FooterCTA.tsx
│   ├── ui/
│   │   ├── GoldButton.tsx
│   │   ├── SectionLabel.tsx
│   │   └── GoldDivider.tsx
│   └── contact/
│       └── ContactForm.tsx
├── lib/
│   ├── sanity/
│   │   ├── client.ts
│   │   ├── queries.ts
│   │   └── types.ts
│   └── resend.ts
├── messages/
│   ├── en.json
│   └── fil.json
└── i18n.ts
```

---

## Performance & Accessibility

- Three.js canvas lazy-loaded — does not block initial render
- `prefers-reduced-motion` respected — animation pauses
- Images from Sanity served via `next/image` with `sanity-image-url`
- All pages statically generated at build time (`generateStaticParams`)
- Contact form handled by Next.js Server Action — no client-side API key exposure
- Semantic HTML throughout (`<main>`, `<nav>`, `<section>`, `<article>`)
- Color contrast: gold on dark passes WCAG AA for large text

---

## Out of Scope (v1)

- Blog / news section
- Client portal or login
- Online payment
- Live chat
- Case results database
