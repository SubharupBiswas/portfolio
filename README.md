<div align="center">

  <img src="public/sb-social.jpg" alt="Subharup Biswas Emblem" width="100" height="100" style="border-radius: 50%;" />

  # Subharup Biswas — Developer Portfolio

  **Full-Stack Software Engineer · Systems Builder · Distributed Systems**

  [![Live Portfolio](https://img.shields.io/badge/Website-subharup.com-0284c7?style=for-the-badge&logo=googlechrome&logoColor=white)](https://subharup.com)
  [![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
  [![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
  [![Cloudflare Pages](https://img.shields.io/badge/Cloudflare_Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://pages.cloudflare.com/)

  ---

  ### 🌐 [Explore Live Site — subharup.com](https://subharup.com)

  ---

</div>

<div align="center">

## 📖 Overview

A high-performance, statically generated personal engineering portfolio and credentials vault built with Next.js 16 App Router, React 19, TypeScript, Framer Motion, and Tailwind CSS v4. Features verified Cisco Networking Academy certifications, Credly badge integrations, interactive case studies, and responsive Light/Dark theme switching.

</div>

---

<div align="center">

## ✨ Core Features

| Feature | Description |
| :--- | :--- |
| **🚀 Edge Prerendering** | 100% static output optimized for Cloudflare Pages edge network delivery. |
| **💎 Sky Blue Design System** | Midnight and light themes with locally hosted Inter and Space Grotesk. |
| **📜 Credentials Vault** | 14 verified accreditations from Cisco, IBM, Skill India, and Coursera with direct Credly links. |
| **🔍 Interactive Document Viewer** | Instant modal previews for PDF and PNG certificates without leaving the page. |
| **💻 Technical Case Studies** | Comprehensive architecture breakdowns for AI engines, subnet tools, and telemetry systems. |
| **📱 Mobile Protection** | Responsive layouts and keyboard controls, tested at 320, 390, 768 and 1440 pixels. |

</div>

---

<div align="center">

## 🗺️ Page Architecture

| Route | Description |
| :--- | :--- |
| [`/`](https://subharup.com/) | Interactive network globe, featured work and background |
| [`/skills`](https://subharup.com/skills) | Categorized matrix covering full-stack, security, cloud, and systems tools |
| [`/projects`](https://subharup.com/projects) | Showcase of engineering projects with category filters and search |
| [`/projects/[id]`](https://subharup.com/projects/rupeecheck-ai) | In-depth case studies with problem statements, architecture, and metrics |
| [`/certificates`](https://subharup.com/certificates) | Verified credentials vault with modal document previews and Credly links |
| [`/resume`](https://subharup.com/resume) | Dedicated resume view & PDF redirect (`/Profile.pdf`) |
| [`/contact`](https://subharup.com/contact) | Verified contact form, local portfolio search and direct email |

</div>

---

<div align="center">

## 💻 Featured Projects

| Project | Tech Stack | Links |
| :--- | :--- | :--- |
| **RupeeCheck-AI** | React 19, TypeScript, Cloudflare Workers, Edge AI | [Live Demo](https://rupee.subnetmask.tech) • [GitHub](https://github.com/SubharupBiswas/RupeeCheck-AI) |
| **CIDR Subnet Calculator** | Next.js 16, React 19, TypeScript, Tailwind v4 | [Live Demo](https://subnetmask.tech) • [GitHub](https://github.com/SubharupBiswas/cidr-subnet-calculator) |
| **pulseping** | Next.js 16, TypeScript, Prisma, Cloudflare Workers | [GitHub](https://github.com/SubharupBiswas/pulseping) |
| **Exam Timer** | JavaScript, HTML5, CSS3, GitHub Pages | [Live Demo](https://subharupbiswas.github.io/Exam-Timer/) • [GitHub](https://github.com/SubharupBiswas/Exam-Timer) |

</div>

---

<div align="center">

## 📜 Verified Accreditations

- **CCNA: Enterprise Networking, Security, & Automation** — Cisco Networking Academy ([Credly](https://www.credly.com/badges/28f90163-2e1c-48b5-aa33-103fb98572fd))
- **CCNA: Switching, Routing, & Wireless Essentials** — Cisco Networking Academy ([Credly](https://www.credly.com/badges/c557c649-95af-49f1-85cd-abaaed9c73e8))
- **CCNA: Introduction to Networks** — Cisco Networking Academy ([Credly](https://www.credly.com/badges/3f2873d6-243c-4cac-9922-f7b4092be6cf))
- **Python Essentials 1 & 2** — OpenEDG Python Institute / Cisco ([Credly](https://www.credly.com/badges/e6fb8d74-993e-4f06-8547-674f2bd70313))
- **Introduction to Modern AI & Apply AI** — Cisco Networking Academy ([Credly](https://www.credly.com/badges/071208ff-8a9f-4a1d-8b26-d60f4e61cbb8))
- **Getting Started with Artificial Intelligence** — IBM SkillsBuild ([Credly](https://www.credly.com/badges/c144c3ab-6498-4b0b-b2b2-8f1b9413897c))
- **Cybersecurity Essentials & Threat Auditing** — Skill India Digital ([Verification](https://courses.skillindiadigital.gov.in/api/custom_api/view_certificate/9af7e3185cb44fc69887435b4f6f1761))
- **GenAI for Social Media Marketing** — Coursera ([Verification](https://coursera.org/share/8a7516cf075f83b495f7254008089695))

</div>

---

## Development and verification

Use Node.js 24 and npm. TypeScript stays on 6.0 while the ESLint parser requires its API.

```sh
npm ci
npm run dev
```

Content lives in `src/data/portfolio.json`. Search with Cmd/Ctrl + K. The contact terminal searches the same local content. The globe estimates round trips from Kolkata using great-circle distance and an assumed fiber speed of 200 km/ms. Regenerate its land samples from the Natural Earth data in world-atlas with `node scripts/land.mjs`.

The pulseping case study times five sequential HTTP requests to the static file `/probe.txt` when a visitor starts the test. The median describes the current browser and host, including on localhost. The demo sends no results to an analytics endpoint.

The copper emblem master is `assets/sb-copper.png`. Run `node scripts/brand.mjs --fallbacks` after replacing it to update the header, social preview and favicon. The normal build generates the app icons in `out`.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

With the Pages preview running at http://127.0.0.1:8788, use another terminal for Chrome checks.

```sh
npm run test:browser
npm run lighthouse
```

The browser tests mock verification and contact submission. Lighthouse runs each sitemap page on mobile and desktop and writes a linked summary to `reports/index.html`. For selected routes use `npm run lighthouse -- / /projects`. Use [PageSpeed Insights](https://pagespeed.web.dev/) for the deployed site.

Run `npm run audit:site` with the local preview running to check every sitemap page against the 100-point target. It exits with an error if a score falls short, an expected category is missing or a page redirects. Restart the preview after rebuilding so the server reloads the generated security headers. Local results exclude production analytics and real visitor traffic.

## Cloudflare Pages

Use the existing Git integration with `main` as production, `npm run build` as the build command and `out` as the output directory. The build generates icons, hashes inline scripts per HTML page, writes Cloudflare header rules and validates the sitemap, metadata, internal links and credential assets. Keep HTML rewriting off so inline script hashes stay valid.

| Variable | Usage |
| --- | --- |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public build variable for the site's Turnstile widget |
| `TURNSTILE_SECRET_KEY` | Pages Function secret for server verification |
| `RESEND_API_KEY` | Pages Function secret for mail delivery |
| `GOOGLE_SITE_VERIFICATION` | Optional Search Console HTML verification value at build time |
| `BING_SITE_VERIFICATION` | Optional Bing Webmaster Tools HTML verification value at build time |

Use separate test credentials locally. Keep credentials out of Git and never deploy local builds containing Turnstile test keys. The form validates the origin, request size, fields, verification hostname and action. The mail destination is fixed in `functions/api/contact.ts`.

Google Analytics loads on production domains after the first scroll, pointer press or keypress. Visits without interaction are excluded from GA counts. Do Not Track and Global Privacy Control suppress GA even after interaction. Browser tests serve a local copy under a simulated production hostname and intercept the Google script to avoid sending test events.

The sitemap is [subharup.com/sitemap.xml](https://subharup.com/sitemap.xml). Verify indexing and search traffic in [Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters/).
