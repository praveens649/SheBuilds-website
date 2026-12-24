# SheBuilds Tamil Nadu

Official website for **SheBuilds Tamil Nadu** — a community creating spaces, opportunities, and connections for women interested in technology and building.

## ✨ About

SheBuilds Tamil Nadu is a community-driven initiative focused on bringing together women in technology through events, learning, collaboration, and community.

This repository contains the source code for the SheBuilds Tamil Nadu website, including the public community site, chapter events timeline, community blogs, `/merch` store, and `/admin` portal.

## 🛠️ Tech Stack

- **React 19** & **React Router 8** — UI and client-side routing
- **Vite 8** — Development server, build tooling, and local `/api/*` dev middleware
- **Tailwind CSS v4** — Neobrutalist design system (`@theme` tokens in `src/index.css`)
- **Supabase** — PostgreSQL database, Auth, and Storage for the merch store and admin portal
- **Vercel Serverless Functions** — API routes under `api/` and `server/`
- **Oxlint** — Fast JavaScript/React linting

## 📁 Project Structure

```text
api/
└── index.js                 # Vercel serverless entry point for /api/*

server/
├── http.js                  # Request/response helpers
├── supabase.js              # Supabase anon/service clients & admin auth guard
└── routes/
    ├── store.js             # Public merch store API (/api/store/*, /api/orders/*, etc.)
    └── admin.js             # Protected admin API (/api/admin/*)

supabase/
└── merch_schema.sql         # Complete merch & admin database schema, triggers, and RLS

src/
├── assets/                  # Images, logos, gallery, partners, sponsors
├── components/              # Shared UI (Navbar, Footer, Layout, ContributeBox, etc.)
├── content/blogs/           # Markdown blog posts and cover images
├── data/
│   ├── chapters/            # Per-chapter event JSON files (validated before build)
│   └── socialLinks.js       # Community social links
├── hooks/                   # Reusable React hooks
├── merch/                   # Store context, GST calculations, Supabase client, UI helpers
├── pages/
│   ├── Home.jsx             # Single scrolling landing page (/)
│   ├── AllEvents.jsx        # Full filterable events timeline (/events)
│   ├── AllBlogs.jsx         # Full blog archive (/blogs/all)
│   ├── BlogPost.jsx         # Individual blog post (/blogs/:slug)
│   ├── merch/               # Public merch storefront (/merch/*)
│   └── admin/               # Private admin portal (/admin/*)
├── sections/                # Page sections (home, about, joinus, events, blogs, merch, partners)
├── App.jsx                  # Route definitions (with lazy-loaded merch & admin routes)
├── index.css                # Tailwind v4 @theme tokens and base styles
├── main.jsx                 # React entry point
├── siteConfig.js            # Site URL & name
└── siteSections.js          # Home section order & smooth-scroll helpers

docs/                        # Guides for adding chapters and events
scripts/                     # Validation, blog check, and asset optimization scripts
public/                      # Static assets, favicons, robots.txt, sitemap.xml
```

## 🚀 Local Development

**Requirements:** Node.js `>=20.19`

```bash
npm install
npm run dev
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server (also serves `/api/*` locally) |
| `npm run build` | Validate event files (`prebuild`) and build for production |
| `npm run preview` | Preview the production `dist/` build locally |
| `npm run lint` | Run `oxlint` across the codebase |
| `npm run validate:events` | Validate all chapter JSON files in `src/data/chapters/` |
| `npm run check:blogs` | Validate all blog Markdown files in `src/content/blogs/` |

### Supabase & Merch Store Setup (Optional for Store/Admin Work)

The main community site, events, and blogs work without Supabase. To run `/merch` and `/admin` locally:

1. Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
   - `VITE_SUPABASE_URL` / `SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY` / `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
2. Run [`supabase/merch_schema.sql`](supabase/merch_schema.sql) in your Supabase **SQL Editor** to create tables, functions, triggers, and RLS policies.
3. In **Supabase Storage**, create a public bucket named `product-images` for admin product image uploads.
4. Create an auth user in Supabase Auth and insert their `id`, `email`, and `name` into `admin_users` to access `/admin`.

## ✍️ Write for SheBuilds

We publish stories from women across Tamil Nadu on tech, careers, marketing and business, design, work-life balance and community.
Every post is a Markdown file in `src/content/blogs/`, added through a pull request and reviewed by the team before it goes live.
Read the guide: [Add a blog](CONTRIBUTING.md#add-a-blog).
No GitHub account? Email your draft to [team@shebuildschennai.in](mailto:team@shebuildschennai.in).

## 🤝 Contributing

Chapters add their own events and blogs through pull requests, no coding needed:

- **Events:** each chapter has one file in `src/data/chapters/`. [Add an event](docs/add-event.md), or register a new college with [Add a chapter](docs/add-chapter.md).
- **Blogs:** [Add a blog](CONTRIBUTING.md#add-a-blog).

Everything else (reporting bugs, development setup, commit conventions, and community rules) is in [CONTRIBUTING.md](CONTRIBUTING.md).
