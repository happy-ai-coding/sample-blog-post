# CLAUDE.md - Sample Blog Post Project Documentation

## Project Overview
Sample Blog Post is a modern, performant blog platform built with Next.js 15+ featuring a clean, minimalist design with support for Markdown content, categories, tags, and SEO optimization.

## Tech Stack
- **Framework**: Next.js 15.5+ (App Router with Turbopack)
- **Runtime**: React 19.1+ 
- **Language**: TypeScript 5+
- **Database**: PostgreSQL with Prisma ORM 6.13+
- **Authentication**: NextAuth.js 5.0+ (Auth.js)
- **Content**: MDX for rich content authoring
- **Styling**: Tailwind CSS 4.0+ with CSS Variables
- **State Management**: React hooks and context
- **Development**: Turbopack for faster dev builds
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

## Design Patterns & Architecture

### 1. Feature-Based Architecture
Organize code by business domain rather than technical layers. Each feature is self-contained with its own components, services, and hooks.

```
features/
├── auth/                   # Authentication domain
│   ├── components/         # Auth-specific components
│   ├── hooks/             # Auth-specific hooks
│   └── services/          # Auth business logic
├── blog/                  # Blog content domain
│   ├── components/        # Blog-specific components
│   ├── hooks/             # Blog-specific hooks
│   └── services/          # Blog business logic
└── comments/              # Comment system domain
    ├── components/
    ├── hooks/
    └── services/
```

**Benefits:**
- Clear separation of concerns by business domain
- Easier to maintain and test individual features
- Team members can work on different features independently
- Easier to remove or refactor entire features

### 2. Service Layer Pattern
Separate business logic from UI components using service classes. Services handle data fetching, processing, and API communication.

```typescript
// features/blog/services/postService.ts
export class PostService {
  static async getPosts(options: PostListOptions): Promise<PostListResponse> {
    const response = await fetch('/api/posts', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch posts');
    }
    
    return response.json();
  }
  
  static async getPostBySlug(slug: string): Promise<Post> {
    // Business logic for fetching single post
    const response = await fetch(`/api/posts/${slug}`);
    return response.json();
  }
  
  static async createPost(postData: CreatePostData): Promise<Post> {
    // Business logic for creating posts
    return await this.apiCall('/api/posts', 'POST', postData);
  }
  
  private static async apiCall(url: string, method: string, data?: any) {
    // Common API handling logic
  }
}
```

### 3. Custom Hooks Pattern
Encapsulate stateful logic and side effects in reusable custom hooks. Keep components focused on rendering.

```typescript
// features/blog/hooks/usePosts.ts
export function usePosts(options: PostListOptions = {}) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  
  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await PostService.getPosts(options);
      
      setPosts(response.data);
      setPagination(response.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [options]);
  
  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);
  
  const refetch = useCallback(() => {
    fetchPosts();
  }, [fetchPosts]);
  
  return {
    posts,
    loading,
    error,
    pagination,
    refetch
  };
}

// Usage in component
function PostList() {
  const { posts, loading, error, refetch } = usePosts({ limit: 10 });
  
  if (loading) return <PostListSkeleton />;
  if (error) return <ErrorMessage message={error} onRetry={refetch} />;
  
  return (
    <div>
      {posts.map(post => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
```

### 4. Component Composition Pattern
Build complex UIs from smaller, reusable components. Use composition over inheritance.

```typescript
// Composition example for blog post display
function PostDetail({ slug }: { slug: string }) {
  const { post, loading, error } = usePost(slug);
  
  if (loading) return <PostDetailSkeleton />;
  if (error) return <ErrorBoundary error={error} />;
  
  return (
    <article>
      <PostHeader 
        title={post.title}
        author={post.author}
        publishedAt={post.publishedAt}
        category={post.category}
      />
      
      <PostContent content={post.content} />
      
      <PostFooter>
        <PostTags tags={post.tags} />
        <PostActions 
          postId={post.id}
          onLike={handleLike}
          onShare={handleShare}
        />
      </PostFooter>
      
      <PostComments postId={post.id} />
    </article>
  );
}
```

### 5. Provider Pattern
Use React Context and providers for global state management and dependency injection.

```typescript
// shared/contexts/AuthContext.tsx
interface AuthContextValue {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Auth logic implementation
  
  const value = useMemo(() => ({
    user,
    login,
    logout,
    loading
  }), [user, loading]);
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
```

### 6. Repository Pattern
Abstract data access logic behind a consistent interface. Useful for switching between different data sources.

```typescript
// shared/repositories/BaseRepository.ts
export interface Repository<T> {
  findAll(options?: QueryOptions): Promise<T[]>;
  findById(id: string): Promise<T | null>;
  create(data: Partial<T>): Promise<T>;
  update(id: string, data: Partial<T>): Promise<T>;
  delete(id: string): Promise<void>;
}

// features/blog/repositories/PostRepository.ts
export class PostRepository implements Repository<Post> {
  async findAll(options: PostQueryOptions = {}): Promise<Post[]> {
    const params = new URLSearchParams();
    if (options.category) params.set('category', options.category);
    if (options.limit) params.set('limit', options.limit.toString());
    
    const response = await fetch(`/api/posts?${params}`);
    const data = await response.json();
    return data.posts;
  }
  
  async findById(id: string): Promise<Post | null> {
    const response = await fetch(`/api/posts/${id}`);
    if (!response.ok) return null;
    return response.json();
  }
  
  async create(data: CreatePostData): Promise<Post> {
    const response = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return response.json();
  }
  
  // ... other methods
}
```

### 7. Error Boundary Pattern
Handle errors gracefully at component boundaries to prevent entire app crashes.

```typescript
// shared/components/ErrorBoundary.tsx
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<
  { children: React.ReactNode; fallback?: React.ComponentType<{ error: Error }> },
  ErrorBoundaryState
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    // Log to error reporting service
  }
  
  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback;
      return <FallbackComponent error={this.state.error!} />;
    }
    
    return this.props.children;
  }
}

// Usage
function App() {
  return (
    <ErrorBoundary>
      <BlogLayout>
        <PostList />
      </BlogLayout>
    </ErrorBoundary>
  );
}
```

### 8. Factory Pattern
Create objects based on conditions or configurations, useful for dynamic component rendering.

```typescript
// shared/factories/ComponentFactory.ts
export type ComponentType = 'post' | 'comment' | 'user';

export class ComponentFactory {
  static createCard(type: ComponentType, data: any) {
    switch (type) {
      case 'post':
        return <PostCard post={data} />;
      case 'comment':
        return <CommentCard comment={data} />;
      case 'user':
        return <UserCard user={data} />;
      default:
        throw new Error(`Unknown component type: ${type}`);
    }
  }
  
  static createModal(type: string, props: any) {
    const modals = {
      'confirm': ConfirmModal,
      'edit-post': EditPostModal,
      'delete-comment': DeleteCommentModal,
    };
    
    const ModalComponent = modals[type as keyof typeof modals];
    if (!ModalComponent) {
      throw new Error(`Unknown modal type: ${type}`);
    }
    
    return <ModalComponent {...props} />;
  }
}
```

### 9. Observer Pattern
Implement event-driven architecture for loose coupling between components.

```typescript
// shared/utils/EventEmitter.ts
export class EventEmitter {
  private events: { [key: string]: Function[] } = {};
  
  on(event: string, callback: Function) {
    if (!this.events[event]) {
      this.events[event] = [];
    }
    this.events[event].push(callback);
  }
  
  off(event: string, callback: Function) {
    if (!this.events[event]) return;
    this.events[event] = this.events[event].filter(cb => cb !== callback);
  }
  
  emit(event: string, data?: any) {
    if (!this.events[event]) return;
    this.events[event].forEach(callback => callback(data));
  }
}

// Usage for cross-component communication
const blogEvents = new EventEmitter();

// In PostForm component
function PostForm() {
  const handleSubmit = (post: Post) => {
    // Save post
    blogEvents.emit('post:created', post);
  };
}

// In PostList component
function PostList() {
  useEffect(() => {
    const handleNewPost = (post: Post) => {
      // Refresh post list or add new post
      refetchPosts();
    };
    
    blogEvents.on('post:created', handleNewPost);
    
    return () => {
      blogEvents.off('post:created', handleNewPost);
    };
  }, []);
}
```

### 10. Adapter Pattern
Convert interfaces between different APIs or data formats.

```typescript
// shared/adapters/ApiAdapter.ts
export class ApiAdapter {
  // Convert external API response to internal format
  static adaptPost(externalPost: ExternalPost): Post {
    return {
      id: externalPost._id,
      title: externalPost.title,
      slug: externalPost.slug,
      content: externalPost.body,
      excerpt: externalPost.summary,
      publishedAt: new Date(externalPost.published_date),
      author: {
        id: externalPost.author.id,
        name: externalPost.author.display_name,
        avatar: externalPost.author.profile_image
      }
    };
  }
  
  // Convert internal format to API request format
  static adaptCreatePost(post: CreatePostData): ExternalCreatePost {
    return {
      title: post.title,
      body: post.content,
      summary: post.excerpt,
      author_id: post.authorId,
      published_date: post.publishedAt?.toISOString()
    };
  }
}
```

## Development Standards

This project follows strict development standards and conventions. Please refer to the following documentation:

- **[Coding Standards](./docs/coding-standards.md)** - TypeScript, React, and Next.js coding conventions
- **[API Naming Conventions](./docs/api-naming-conventions.md)** - RESTful API patterns and endpoint naming
- **[Database Naming Conventions](./docs/database-naming-conventions.md)** - Prisma schema and database naming standards
- **[Security Rules](./docs/security-rules.md)** - Security best practices and guidelines

## Development Workflow

### Branch Strategy
- `main` - Production branch
- `develop` - Development branch
- `feature/*` - Feature branches
- `content/*` - Content update branches
- `fix/*` - Bug fix branches

### Development Commands
```bash
npm run dev          # Development server (with Turbopack)
npm run build        # Production build
npm run start        # Production server
npm run lint         # ESLint
npm run type-check   # TypeScript checking

# Database commands
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:migrate   # Create migration
npm run db:studio    # Prisma Studio
npm run db:seed      # Seed database with sample data

# Content commands
npm run content:validate  # Validate MDX content
npm run rss:generate      # Generate RSS feed
```

### Environment Variables
```env
# .env.local
DATABASE_URL=
NEXTAUTH_URL=
NEXTAUTH_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_GA_ID=
```

## Content Management

### MDX Front Matter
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
- Categories: Main topic classification (single)
- Tags: Multiple topic identifiers for detailed classification
- Both support SEO-friendly slugs

## Key Features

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

## Commit Message Convention

### Format
```
<type>(<scope>): <subject>
```

### Common Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `content`: Blog content updates
- `perf`: Performance improvements
- `refactor`: Code refactoring

### Common Scopes
- `blog`: Blog functionality
- `auth`: Authentication
- `comments`: Comment system
- `search`: Search functionality
- `seo`: SEO improvements

### Examples
```bash
feat(blog): add related posts section
fix(comments): resolve duplicate comment submission
content(blog): add new post about Next.js 15
perf(images): implement blur placeholder for images
```

## Quick Start

```bash
# Install dependencies
npm install

# Setup database
npm run db:push

# Start development server
npm run dev
```

### Database Schema
Key models:
- User: Authentication and profile
- Post: Blog posts with metadata
- Category: Post categorization
- Tag: Post tagging
- Comment: User comments on posts
- View: Post view tracking

## ⚠️ CRITICAL DATABASE SAFETY RULES

### Database Operations Restrictions
**NEVER** use `--force-reset` or similar destructive database commands. This can permanently delete production data.

**FORBIDDEN COMMANDS:**
- `npx prisma db push --force-reset`
- `npx prisma migrate reset`
- `npx prisma db seed --force`
- Any command with `--force-reset` flag

**SAFE MIGRATION COMMANDS ONLY:**
- `npx prisma migrate dev` - Create new migration (dev only)
- `npx prisma migrate deploy` - Deploy pending migrations
- `npx prisma db push` - Push schema changes (without reset)
- `npx prisma generate` - Generate Prisma client

**Database Protection Rules:**
1. Always backup database before major schema changes
2. Use migration files for all schema changes
3. Test migrations in development environment first
4. Never reset production database without explicit user approval
5. Use `db push` only for development, not production