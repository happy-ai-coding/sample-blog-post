# Project Overview - Sample Blog Post

## About the Project
Sample Blog Post เป็น modern blog platform ที่สร้างด้วย Next.js 15+ พร้อมระบบการจัดการเนื้อหาแบบ MDX และการออกแบบที่สะอาด minimalist

## Tech Stack

### Core Technologies
- **Framework**: Next.js 15.5+ (App Router with Turbopack)
- **Runtime**: React 19.1+
- **Language**: TypeScript 5+ (Strict mode เสมอ)
- **Database**: PostgreSQL with Prisma ORM 6.13+
- **Authentication**: NextAuth.js 5.0+ (Auth.js)

### Content & Styling
- **Content**: MDX for rich content authoring
- **Styling**: Tailwind CSS 4.0+ with CSS Variables
- **State Management**: React hooks and context
- **Development**: Turbopack for faster dev builds

### Additional Services
- **Deployment**: Vercel
- **Search**: Built-in full-text search with PostgreSQL
- **Analytics**: Google Analytics / Vercel Analytics

## Project Structure

```
sample-blog-post/
├── src/
│   ├── app/                    # Next.js app router pages
│   │   ├── api/                # API routes
│   │   │   ├── posts/          # Posts CRUD operations
│   │   │   ├── auth/           # Authentication endpoints
│   │   │   └── search/         # Search functionality
│   │   ├── (auth)/             # Auth pages (sign-in, sign-up)
│   │   ├── blog/               # Blog listing and detail pages
│   │   │   ├── [slug]/         # Individual blog post pages
│   │   │   └── page.tsx        # Blog listing page
│   │   ├── categories/         # Category pages
│   │   ├── tags/               # Tag pages
│   │   ├── about/              # About page
│   │   ├── contact/            # Contact page
│   │   ├── layout.tsx          # Root layout
│   │   └── page.tsx            # Home page
│   │
│   ├── features/               # Feature-based modules
│   │   ├── auth/               # Authentication logic
│   │   │   ├── components/     # LoginForm, RegisterForm
│   │   │   └── hooks/          # useAuth, useSession
│   │   ├── blog/               # Blog functionality
│   │   │   ├── components/     # PostCard, PostList, PostDetail
│   │   │   ├── services/       # postService
│   │   │   └── hooks/          # usePosts, usePost
│   │   ├── comments/           # Comment system
│   │   │   ├── components/     # CommentForm, CommentList
│   │   │   └── services/       # commentService
│   │   ├── search/             # Search functionality
│   │   │   ├── components/     # SearchBar, SearchResults
│   │   │   └── hooks/          # useSearch
│   │   └── layout/             # Layout components
│   │       └── components/     # Header, Footer, Navigation, Sidebar
│   │
│   ├── shared/                 # Shared resources
│   │   ├── components/         # Common UI components
│   │   │   ├── ui/             # Button, Card, Input, etc.
│   │   │   └── mdx/            # MDX components
│   │   ├── constants/          # App constants
│   │   ├── contexts/           # React contexts
│   │   ├── hooks/              # Common hooks
│   │   ├── types/              # TypeScript types
│   │   └── utils/              # Utility functions
│   │       ├── date.ts         # Date formatting utilities
│   │       ├── markdown.ts     # Markdown processing
│   │       └── seo.ts          # SEO utilities
│   │
│   └── styles/                 # Global styles
│       ├── globals.css         # Global CSS with Tailwind
│       └── typography.css      # Typography styles
│
├── content/                    # MDX content files
│   ├── posts/                  # Blog posts in MDX
│   └── pages/                  # Static pages in MDX
│
├── prisma/
│   ├── schema.prisma           # Database schema
│   └── migrations/             # Database migrations
│
├── public/                     # Static files
│   ├── images/                 # Blog images
│   └── fonts/                  # Custom fonts
│
└── scripts/                    # Build/deployment scripts
    └── generate-rss.ts         # RSS feed generation
```

## Key Features

### Content Management
- MDX support for rich content authoring
- Categories and tags system
- SEO-friendly slugs
- Featured posts capability
- Draft/Published status

### Performance
- Static generation with ISR for blog posts
- Image optimization with Next.js Image component
- Lazy loading for comments and images
- Bundle optimization with dynamic imports
- Turbopack for faster development

### SEO & Accessibility
- Dynamic meta tags and Open Graph support
- Structured data (JSON-LD) for articles
- XML sitemap and RSS feed generation
- WCAG AA compliance
- Semantic HTML and ARIA labels
- Keyboard navigation support

### Security
- OWASP Top 10 compliance
- Authentication with NextAuth.js
- Input validation and sanitization
- Rate limiting
- Security headers
- Audit logging

## Environment Variables

```bash
# Required environment variables
DATABASE_URL=                    # PostgreSQL connection string
NEXTAUTH_SECRET=                 # min 32 characters random string
NEXTAUTH_URL=                    # Application URL
GOOGLE_CLIENT_ID=                # Google OAuth client ID
GOOGLE_CLIENT_SECRET=            # Google OAuth client secret
GITHUB_CLIENT_ID=                # GitHub OAuth client ID (optional)
GITHUB_CLIENT_SECRET=            # GitHub OAuth client secret (optional)
NEXT_PUBLIC_SITE_URL=            # Public site URL for metadata
NEXT_PUBLIC_GA_ID=               # Google Analytics ID (optional)
```

## Development Commands

```bash
# Development
npm run dev          # Development server (with Turbopack)
npm run build        # Production build
npm run start        # Production server
npm run lint         # ESLint
npm run type-check   # TypeScript checking

# Database (SAFE commands only)
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database (NO --force-reset)
npm run db:migrate   # Create migration
npm run db:studio    # Prisma Studio
npm run db:seed      # Seed database with sample data

# Content commands
npm run content:validate  # Validate MDX content
npm run rss:generate      # Generate RSS feed

# Security & Quality
npm run audit        # Security audit
npm run security-check # Check for vulnerabilities
```

## Database Schema Overview

### Key Models
- **User**: Authentication and profile information
- **Post**: Blog posts with metadata and content
- **Category**: Post categorization system
- **Tag**: Post tagging system
- **Comment**: User comments on posts
- **View**: Post view tracking for analytics

### Audit Requirements
All models must include:
- `createdAt`, `updatedAt` timestamps
- `createdBy`, `updatedBy` for user tracking
- `deletedAt`, `deletedBy` for soft deletes
- Enhanced audit fields for security-sensitive tables

## Development Workflow

### Branch Strategy
- `main` - Production branch
- `develop` - Development branch
- `feature/*` - Feature branches
- `content/*` - Content update branches
- `fix/*` - Bug fix branches

### Commit Convention
```
<type>(<scope>): <subject>

Types: feat, fix, docs, content, perf, refactor
Scopes: blog, auth, comments, search, seo

Examples:
feat(blog): add related posts section
fix(comments): resolve duplicate comment submission
content(blog): add new post about Next.js 15
```

## Content Management

### MDX Front Matter Standard
```yaml
---
title: "Post Title"
description: "Post description for SEO"
date: "2024-01-01"
author: "Author Name"
category: "Technology"
tags: ["nextjs", "react", "typescript"]
image: "/images/post-cover.jpg"
published: true
featured: false
---
```

### Categories & Tags
- **Categories**: Main topic classification (single per post)
- **Tags**: Multiple topic identifiers for detailed classification
- Both support SEO-friendly slugs and metadata

## Quick Start Guide

```bash
# 1. Install dependencies
npm install

# 2. Setup environment variables
cp .env.example .env.local
# Edit .env.local with your values

# 3. Setup database
npm run db:push

# 4. Seed database (optional)
npm run db:seed

# 5. Start development server
npm run dev
```

## Production Deployment

### Pre-deployment Checklist
- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] Security headers configured
- [ ] HTTPS enforced
- [ ] Analytics configured
- [ ] Error monitoring setup
- [ ] Performance monitoring active
- [ ] Backup strategy implemented

### Performance Targets
- **Lighthouse Score**: 95+ for all metrics
- **Core Web Vitals**: All green
- **Time to First Byte**: < 200ms
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1

Remember: This is a modern, secure, and performant blog platform. Always prioritize security, performance, and user experience in every implementation decision.
