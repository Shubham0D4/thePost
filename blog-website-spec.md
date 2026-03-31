# 🚀 Space-Themed Premium Blogging Platform — Full Specification

> **Stack:** Next.js 14 (App Router) · TypeScript · Supabase · TailwindCSS · Tiptap · Shadcn/ui

---

## 🎨 Design System

### Theme — Deep Space
| Token | Value | Usage |
|---|---|---|
| `--bg-void` | `#050508` | Page background |
| `--bg-surface` | `#0d0d14` | Cards, panels |
| `--bg-elevated` | `#13131f` | Modals, dropdowns |
| `--border` | `#1e1e30` | Borders, dividers |
| `--text-primary` | `#e8e8f0` | Headings, body |
| `--text-muted` | `#6b6b8a` | Captions, meta |
| `--accent-nebula` | `#7c3aed` | Primary accent (violet) |
| `--accent-star` | `#a78bfa` | Hover / glow states |
| `--accent-aurora` | `#06b6d4` | Links, highlights |
| `--accent-supernova` | `#f59e0b` | Featured, bookmarks |

### Typography
- **Display / Hero:** `Syne` (Google Fonts) — futuristic, clean
- **Body / Editor:** `Inter` — highly readable
- **Code Blocks:** `JetBrains Mono`
- Scale: `xs(12) → sm(14) → base(16) → lg(18) → xl(20) → 2xl(24) → 3xl(30) → 4xl(36) → 5xl(48) → 6xl(60)`

### Space Effects (CSS / Framer Motion)
- Subtle **star-field background** on hero (CSS radial gradients + tiny dots via canvas)
- **Nebula glow** on cards on hover (`box-shadow: 0 0 40px rgba(124,58,237,0.15)`)
- **Aurora border** animation on featured posts
- **Parallax** hero scrolling
- Smooth page transitions with Framer Motion `AnimatePresence`

---

## 📁 Project Structure

```
/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (blog)/
│   │   ├── page.tsx                   # Home / Feed
│   │   ├── [slug]/page.tsx            # Single Post
│   │   ├── tag/[tag]/page.tsx         # Tag Feed
│   │   └── search/page.tsx            # Search Results
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── dashboard/page.tsx         # Writer Dashboard
│   │   ├── new/page.tsx               # New Post
│   │   ├── edit/[id]/page.tsx         # Edit Post
│   │   ├── posts/page.tsx             # My Posts
│   │   ├── analytics/page.tsx         # Analytics
│   │   └── settings/page.tsx          # Profile & Settings
│   └── api/
│       ├── upload/route.ts            # Image upload handler
│       ├── og/route.ts                # Open Graph image gen
│       └── revalidate/route.ts        # ISR revalidation
├── components/
│   ├── editor/                        # Tiptap rich text editor
│   ├── blog/                          # Post cards, feed, reader
│   ├── layout/                        # Navbar, sidebar, footer
│   ├── ui/                            # Shadcn + custom primitives
│   └── space/                         # Starfield, glow effects
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── middleware.ts
│   ├── hooks/
│   └── utils/
└── supabase/
    ├── migrations/
    └── seed.sql
```

---

## 🗄️ Supabase — Database Schema

### `profiles`
```sql
id            uuid  PRIMARY KEY references auth.users
username      text  UNIQUE NOT NULL
display_name  text
bio           text
avatar_url    text
website       text
twitter       text
role          text  DEFAULT 'writer'   -- 'admin' | 'writer' | 'reader'
created_at    timestamptz DEFAULT now()
```

### `posts`
```sql
id            uuid  PRIMARY KEY DEFAULT gen_random_uuid()
author_id     uuid  REFERENCES profiles(id)
title         text  NOT NULL
slug          text  UNIQUE NOT NULL
excerpt       text
content       jsonb NOT NULL              -- Tiptap JSON
cover_image   text                        -- Supabase Storage URL
read_time     int                         -- auto-calculated (minutes)
status        text  DEFAULT 'draft'       -- 'draft' | 'published' | 'archived'
featured      bool  DEFAULT false
views         int   DEFAULT 0
published_at  timestamptz
created_at    timestamptz DEFAULT now()
updated_at    timestamptz DEFAULT now()
```

### `tags`
```sql
id    uuid  PRIMARY KEY DEFAULT gen_random_uuid()
name  text  UNIQUE NOT NULL
slug  text  UNIQUE NOT NULL
color text  DEFAULT '#7c3aed'
```

### `post_tags` *(join)*
```sql
post_id  uuid  REFERENCES posts(id) ON DELETE CASCADE
tag_id   uuid  REFERENCES tags(id)  ON DELETE CASCADE
PRIMARY KEY (post_id, tag_id)
```

### `comments`
```sql
id          uuid  PRIMARY KEY DEFAULT gen_random_uuid()
post_id     uuid  REFERENCES posts(id) ON DELETE CASCADE
author_id   uuid  REFERENCES profiles(id)
parent_id   uuid  REFERENCES comments(id)  -- threaded replies
content     text  NOT NULL
is_approved bool  DEFAULT true
created_at  timestamptz DEFAULT now()
```

### `reactions`
```sql
post_id     uuid  REFERENCES posts(id)
user_id     uuid  REFERENCES profiles(id)
type        text  -- 'like' | 'love' | 'fire' | 'clap' | 'mind_blown'
PRIMARY KEY (post_id, user_id, type)
```

### `bookmarks`
```sql
user_id   uuid  REFERENCES profiles(id)
post_id   uuid  REFERENCES posts(id)
saved_at  timestamptz DEFAULT now()
PRIMARY KEY (user_id, post_id)
```

### `newsletter_subscribers`
```sql
id          uuid  PRIMARY KEY DEFAULT gen_random_uuid()
email       text  UNIQUE NOT NULL
is_verified bool  DEFAULT false
token       text
subscribed_at timestamptz DEFAULT now()
```

---

## 📦 Supabase Storage Buckets

| Bucket | Public | Purpose |
|---|---|---|
| `covers` | ✅ | Post cover images |
| `avatars` | ✅ | Profile pictures |
| `editor-uploads` | ✅ | Inline images in posts |
| `attachments` | ❌ | Private file attachments (paid tier) |

**Image optimization:** Use Next.js `<Image>` with Supabase CDN URLs. Configure `supabase.co` in `next.config.js` remotePatterns.

---

## ✏️ Rich Text Editor — Tiptap

### Libraries
```bash
npm install @tiptap/react @tiptap/starter-kit \
  @tiptap/extension-image @tiptap/extension-link \
  @tiptap/extension-placeholder @tiptap/extension-character-count \
  @tiptap/extension-code-block-lowlight @tiptap/extension-typography \
  @tiptap/extension-text-align @tiptap/extension-highlight \
  @tiptap/extension-subscript @tiptap/extension-superscript \
  @tiptap/extension-table @tiptap/extension-youtube \
  lowlight
```

### Toolbar Features
| Category | Features |
|---|---|
| **Text Style** | Bold, Italic, Underline, Strikethrough, Inline Code |
| **Headings** | H1 → H4 |
| **Font Size** | Custom sizes via `setFontSize()` mark |
| **Alignment** | Left, Center, Right, Justify |
| **Color** | Text color, Highlight color (color picker) |
| **Lists** | Bullet, Ordered, Task (checkbox) list |
| **Media** | Insert image (upload or URL), YouTube embed |
| **Blocks** | Blockquote, Code block (with syntax highlight), Horizontal rule, Table |
| **Links** | Insert / edit / remove hyperlink |
| **Special** | Subscript, Superscript, Typography (auto smart quotes) |

### Slash Commands (`/`)
Type `/` anywhere in the editor to trigger a command palette:
- `/heading1`, `/heading2` … `/table` … `/image` … `/youtube` … `/code`
- Styled as a floating dark panel with search

### Floating Bubble Toolbar
Selected text triggers a floating toolbar with: Bold · Italic · Link · Highlight · Comment

### Character / Word Count
Live counter in the bottom-right of the editor. Auto-calculates estimated read time.

---

## 🏠 Pages & Features

### 1. Home / Feed (`/`)
- **Hero Section:** Featured post with full-bleed cover, animated title, author chip, read-time badge
- **Trending Posts:** Horizontal scroll strip — top 5 by views this week
- **Main Feed:** Infinite scroll (or paginated) card grid
  - Card: cover thumbnail, title, excerpt, author avatar + name, date, read time, tags, reaction count
- **Sidebar:** Popular tags cloud, top writers, newsletter signup
- **Filters:** All · Latest · Popular · Following (if logged in)

### 2. Post Page (`/[slug]`)
- **Progress bar** at the top (reading progress indicator)
- **Cover image** — full-width with parallax
- **Author card** with follow button, bio, post count
- **Table of Contents** — sticky sidebar, auto-generated from headings
- **Post body** — rendered Tiptap JSON with beautiful typography
- **Code blocks** — syntax highlighted via `lowlight` / `shiki`
- **Reaction bar** — 5 emoji reactions with animated counters
- **Bookmark button** — saves to user's reading list
- **Share buttons** — Twitter/X, LinkedIn, Copy Link, Native Share API
- **Estimated read time** badge
- **Comment section** — threaded, with reply support
- **Related Posts** — 3 posts by same tags or author
- **Newsletter CTA** at bottom

### 3. Editor (`/dashboard/new`, `/dashboard/edit/[id]`)
- Split view: Editor (left) + Live preview toggle
- **Auto-save** every 30 seconds to Supabase as draft
- **Publish settings panel** (right sidebar):
  - Status: Draft / Published
  - Publish date (schedule)
  - Cover image upload (drag & drop → Supabase Storage)
  - Excerpt (auto-generated or manual)
  - Tags selector (searchable multi-select)
  - SEO: custom meta title, description, OG image
  - Toggle: Featured post
- **Slug editor** — auto-generated from title, editable
- Keyboard shortcuts displayed in footer

### 4. Dashboard (`/dashboard`)
- Stats overview: Total views, Total posts, Total reactions, Followers
- Recent posts table: title, status, views, reactions, date
- Quick actions: New Post, View Analytics, Edit Profile

### 5. Analytics (`/dashboard/analytics`)
- Views over time — line chart (Recharts)
- Top posts by views — bar chart
- Traffic sources, reactions breakdown — pie chart
- Data sourced from Supabase `post_views` log table

### 6. Search (`/search`)
- Full-text search via Supabase `pg_trgm` or `tsvector`
- Results with highlighted matches
- Filter by: tag, author, date range
- Keyboard shortcut: `⌘K` / `Ctrl+K` opens search modal from anywhere

### 7. Tag Pages (`/tag/[tag]`)
- Tag header with color accent, post count
- Paginated post grid filtered by tag

### 8. Profile Page (`/u/[username]`)
- Avatar, bio, social links
- Post grid / list
- Follower / following count

### 9. Settings (`/dashboard/settings`)
- Profile: avatar upload, display name, bio, links
- Account: email, password change
- Notifications: email preferences
- Danger zone: delete account

---

## 🔐 Authentication — Supabase Auth

| Method | Description |
|---|---|
| Email + Password | Standard sign-up / login |
| Magic Link | Passwordless email login |
| Google OAuth | One-click Google sign-in |
| GitHub OAuth | One-click GitHub sign-in |

- **Middleware** (`middleware.ts`) — protect all `/dashboard/*` routes
- **Row Level Security (RLS)** on all tables:
  - Users can only edit/delete their own posts and comments
  - Published posts are publicly readable
  - Drafts only visible to owner

---

## 🧰 Full Dependencies List

```bash
# Core
npm install next@14 react react-dom typescript

# Supabase
npm install @supabase/supabase-js @supabase/ssr

# Styling
npm install tailwindcss postcss autoprefixer
npm install clsx tailwind-merge
npm install @shadcn/ui

# Fonts
npm install @next/font

# Editor
npm install @tiptap/react @tiptap/starter-kit \
  @tiptap/extension-image @tiptap/extension-link \
  @tiptap/extension-placeholder @tiptap/extension-character-count \
  @tiptap/extension-code-block-lowlight @tiptap/extension-typography \
  @tiptap/extension-text-align @tiptap/extension-highlight \
  @tiptap/extension-table @tiptap/extension-youtube \
  @tiptap/extension-subscript @tiptap/extension-superscript \
  lowlight

# Animations
npm install framer-motion

# Charts (Analytics)
npm install recharts

# Forms
npm install react-hook-form @hookform/resolvers zod

# Date & Utilities
npm install date-fns slugify reading-time

# Icons
npm install lucide-react

# Image Upload UX
npm install react-dropzone

# Color Picker (editor)
npm install react-colorful

# OG Image Generation
npm install @vercel/og

# Toast Notifications
npm install sonner

# Markdown → HTML fallback
npm install marked

# SEO
npm install next-seo
```

---

## 🔄 Key API Routes

| Route | Method | Description |
|---|---|---|
| `/api/upload` | POST | Upload image to Supabase Storage, return public URL |
| `/api/og` | GET | Generate Open Graph image (Next/OG) |
| `/api/views/[slug]` | POST | Increment view count |
| `/api/revalidate` | POST | ISR on-demand revalidation (webhook from Supabase) |

---

## ⚡ Performance & SEO

- **ISR (Incremental Static Regeneration)** for post pages — `revalidate: 60`
- **Dynamic OG images** per post via `/api/og` using `@vercel/og`
- `next-seo` for meta tags, Twitter card, structured data (JSON-LD for `Article`)
- Image lazy loading + blur placeholder via Supabase Storage transform API
- Lighthouse target: **Performance ≥ 95, SEO = 100, Accessibility ≥ 90**

---

## 🌐 Supabase Edge Functions (Optional Enhancements)

| Function | Trigger | Purpose |
|---|---|---|
| `send-welcome-email` | Auth signup | Welcome email via Resend |
| `notify-subscribers` | Post published | Newsletter email blast |
| `generate-excerpt` | Post insert | Auto AI excerpt with Claude API |
| `moderate-comment` | Comment insert | Basic spam check |

---

## 🗺️ Implementation Phases

### Phase 1 — Foundation (Week 1–2)
- [ ] Next.js project setup with TypeScript + Tailwind
- [ ] Supabase project: schema, RLS policies, storage buckets
- [ ] Auth (email + Google OAuth)
- [ ] Space design system: colors, fonts, components
- [ ] Layout: Navbar, Footer, Sidebar

### Phase 2 — Core Editor & Publishing (Week 3–4)
- [ ] Tiptap editor with full toolbar
- [ ] Image upload to Supabase Storage
- [ ] Auto-save drafts
- [ ] Publish flow with cover, tags, SEO settings
- [ ] Post page with ToC, reactions, sharing

### Phase 3 — Feed & Discovery (Week 5)
- [ ] Home feed with infinite scroll
- [ ] Featured posts hero
- [ ] Tag pages
- [ ] Search (full-text)
- [ ] Bookmarks

### Phase 4 — Social & Comments (Week 6)
- [ ] Threaded comment system
- [ ] Follow / unfollow authors
- [ ] Notifications (Supabase Realtime)
- [ ] Profile pages

### Phase 5 — Analytics & Polish (Week 7–8)
- [ ] Writer analytics dashboard
- [ ] Newsletter subscription + Edge Function
- [ ] Dynamic OG images
- [ ] SEO audit
- [ ] Performance optimization
- [ ] PWA manifest

---

## 🛡️ Security Checklist

- [ ] RLS enabled on every table — no exceptions
- [ ] File upload: validate MIME type + size limit (10MB images)
- [ ] Rate limiting on API routes (Upstash Redis / Vercel edge config)
- [ ] Sanitize Tiptap HTML output before rendering
- [ ] CSRF protection via Supabase auth cookies
- [ ] Environment variables never exposed to client (only `NEXT_PUBLIC_*` ones)

---

## 🚀 Deployment

- **Hosting:** Vercel (seamless Next.js support)
- **Database:** Supabase (managed Postgres)
- **CDN:** Supabase Storage CDN for all media
- **Domain:** Custom domain via Vercel
- **CI/CD:** GitHub → Vercel auto-deploy on `main` branch

---

*Built for the cosmos. Designed for writers.*
