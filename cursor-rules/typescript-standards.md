# TypeScript & Coding Standards - Sample Blog Post

## TypeScript Configuration

### Strict Mode Requirements
```json
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "noImplicitReturns": true,
    "noImplicitThis": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true
  }
}
```

## Naming Conventions

### Components
```typescript
// PascalCase for React components
export default function PostCard() {}
export default function CommentForm() {}
export default function UserProfileModal() {}

// Component files should match component names
// PostCard.tsx, CommentForm.tsx, UserProfileModal.tsx
```

### Functions & Hooks
```typescript
// camelCase for functions
function formatDate(date: Date): string {}
function calculateReadingTime(content: string): number {}

// camelCase for custom hooks (must start with 'use')
export function usePosts() {}
export function useComments() {}
export function useLocalStorage() {}

// camelCase for utility functions
export function debounce() {}
export function throttle() {}
```

### Constants
```typescript
// UPPER_SNAKE_CASE for constants
const MAX_UPLOAD_SIZE = 5 * 1024 * 1024; // 5MB
const API_ENDPOINTS = {
  POSTS: '/api/posts',
  COMMENTS: '/api/comments',
  AUTH: '/api/auth'
} as const;

const DEFAULT_PAGINATION = {
  LIMIT: 20,
  MAX_LIMIT: 100
} as const;
```

### Interfaces & Types
```typescript
// PascalCase for interfaces and types
interface PostData {
  id: string;
  title: string;
  content: string;
}

type PublishStatus = 'draft' | 'published' | 'archived';
type UserRole = 'admin' | 'editor' | 'author' | 'reader';

// Use 'I' prefix for interfaces if needed for disambiguation
interface IPostService {
  getPosts(): Promise<Post[]>;
}

// Use 'T' prefix for generic type parameters
interface Repository<TEntity> {
  findById(id: string): Promise<TEntity | null>;
}
```

### Enums
```typescript
// PascalCase for enum names, UPPER_SNAKE_CASE for values
enum PostStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED'
}

enum UserRole {
  ADMIN = 'ADMIN',
  EDITOR = 'EDITOR',
  AUTHOR = 'AUTHOR',
  READER = 'READER'
}
```

## File Naming Conventions

### Components
```
components/PostCard.tsx           # React components - PascalCase
components/CommentForm.tsx
components/ui/Button.tsx
```

### Hooks
```
hooks/usePosts.ts                 # Custom hooks - camelCase
hooks/useAuth.ts
hooks/useLocalStorage.ts
```

### Services & Utils
```
services/postService.ts           # Services - camelCase
services/authService.ts
utils/formatDate.ts               # Utilities - camelCase
utils/validation.ts
```

### Pages & API Routes
```
pages/profile/index.tsx           # Pages - lowercase
api/user/[id]/route.ts           # API routes - lowercase
app/blog/[slug]/page.tsx         # App router - lowercase
```

## Type Safety Rules

### 1. Avoid `any` Type
```typescript
// ❌ Bad - using any
function processData(data: any): any {
  return data.someProperty;
}

// ✅ Good - using proper types
interface ProcessableData {
  someProperty: string;
}

function processData(data: ProcessableData): string {
  return data.someProperty;
}

// ✅ Good - using generics when type is unknown
function processData<T>(data: T): T {
  return data;
}
```

### 2. Explicit Return Types
```typescript
// ✅ Always define return types for functions
function formatDate(date: Date): string {
  return date.toLocaleDateString();
}

async function fetchPosts(): Promise<Post[]> {
  const response = await fetch('/api/posts');
  return response.json();
}

// ✅ For complex return types
type PostWithStats = Post & {
  stats: {
    views: number;
    likes: number;
    comments: number;
  };
};

function enrichPostWithStats(post: Post): PostWithStats {
  return {
    ...post,
    stats: {
      views: 0,
      likes: 0,
      comments: 0
    }
  };
}
```

### 3. Prefer Interfaces over Types
```typescript
// ✅ Good - use interfaces for object shapes
interface PostData {
  id: string;
  title: string;
  content: string;
  author: AuthorData;
}

interface AuthorData {
  id: string;
  name: string;
  email: string;
}

// ✅ Use types for unions, primitives, and computed types
type Status = 'loading' | 'success' | 'error';
type PostKeys = keyof PostData;
type PartialPost = Partial<PostData>;
```

### 4. Use Utility Types
```typescript
// Leverage TypeScript utility types
type CreatePostData = Omit<PostData, 'id' | 'createdAt' | 'updatedAt'>;
type UpdatePostData = Partial<Pick<PostData, 'title' | 'content' | 'status'>>;

interface PostResponse {
  data: PostData;
  meta: {
    total: number;
    page: number;
  };
}

// Extract types from existing interfaces
type PostMeta = PostResponse['meta'];
```

## Component Structure Template

### Standard Component Structure
```typescript
'use client'; // Only if needed (client components)

// 1. React/Next.js imports
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

// 2. Third-party library imports
import { useUser } from '@clerk/nextjs';
import { toast } from 'sonner';

// 3. Internal imports (absolute paths)
import { PostService } from '@/features/blog/services/postService';
import { formatDate } from '@/shared/utils/formatDate';
import { Button } from '@/shared/components/ui/Button';

// 4. Relative imports
import './ComponentName.css';

// 5. Types/Interfaces
interface ComponentProps {
  title: string;
  onClose: () => void;
  variant?: 'default' | 'large';
  className?: string;
}

// 6. Component
export default function ComponentName({ 
  title, 
  onClose, 
  variant = 'default',
  className 
}: ComponentProps) {
  // 7. Hooks (in order of dependency)
  const router = useRouter();
  const { user } = useUser();
  const [state, setState] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // 8. Effects
  useEffect(() => {
    // Effect logic
  }, []);
  
  // 9. Callbacks and handlers
  const handleClick = useCallback(() => {
    // Handler logic
  }, []);
  
  const handleSubmit = useCallback(async (data: FormData) => {
    try {
      setLoading(true);
      setError(null);
      
      await PostService.createPost(data);
      toast.success('Post created successfully');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      toast.error('Failed to create post');
    } finally {
      setLoading(false);
    }
  }, [onClose]);
  
  // 10. Early returns
  if (loading) {
    return <ComponentSkeleton />;
  }
  
  if (error) {
    return <ErrorMessage message={error} onRetry={() => setError(null)} />;
  }
  
  // 11. Main render
  return (
    <div className={cn("bg-white dark:bg-gray-900", className)}>
      <h1 className="text-2xl font-bold">{title}</h1>
      {/* Component JSX */}
    </div>
  );
}
```

### Custom Hook Structure
```typescript
// hooks/useCustomHook.ts
import { useState, useEffect, useCallback } from 'react';

interface UseCustomHookOptions {
  enabled?: boolean;
  refetchInterval?: number;
}

interface UseCustomHookReturn {
  data: DataType | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useCustomHook(
  param: string,
  options: UseCustomHookOptions = {}
): UseCustomHookReturn {
  const { enabled = true, refetchInterval } = options;
  
  const [data, setData] = useState<DataType | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const fetchData = useCallback(async () => {
    if (!enabled) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const result = await api.fetchData(param);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [param, enabled]);
  
  useEffect(() => {
    fetchData();
  }, [fetchData]);
  
  // Auto-refetch interval
  useEffect(() => {
    if (!refetchInterval || !enabled) return;
    
    const interval = setInterval(fetchData, refetchInterval);
    return () => clearInterval(interval);
  }, [fetchData, refetchInterval, enabled]);
  
  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);
  
  return {
    data,
    loading,
    error,
    refetch
  };
}
```

## Code Quality Standards

### 1. JSDoc Comments
```typescript
/**
 * Calculate the estimated reading time for a given text
 * @param text - The text content to analyze
 * @param wordsPerMinute - Average reading speed (default: 200 WPM)
 * @returns Reading time in minutes, rounded up to nearest minute
 * 
 * @example
 * ```typescript
 * const readingTime = calculateReadingTime("Hello world...", 200);
 * console.log(readingTime); // 1
 * ```
 */
function calculateReadingTime(text: string, wordsPerMinute: number = 200): number {
  const wordCount = text.trim().split(/\s+/).length;
  return Math.ceil(wordCount / wordsPerMinute);
}

/**
 * Custom hook for managing posts with pagination and filtering
 * @param options - Configuration options for fetching posts
 * @returns Object containing posts data, loading state, and utility functions
 */
export function usePosts(options: PostListOptions = {}): UsePostsReturn {
  // Implementation
}
```

### 2. Error Handling
```typescript
// ✅ Proper error handling with specific error types
class ValidationError extends Error {
  constructor(
    message: string,
    public field: string,
    public code: string
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

class NetworkError extends Error {
  constructor(
    message: string,
    public status: number,
    public statusText: string
  ) {
    super(message);
    this.name = 'NetworkError';
  }
}

// Service with proper error handling
export class PostService {
  static async createPost(data: CreatePostData): Promise<Post> {
    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new NetworkError(
          'Failed to create post',
          response.status,
          response.statusText
        );
      }
      
      return response.json();
    } catch (error) {
      // Re-throw known errors
      if (error instanceof NetworkError) {
        throw error;
      }
      
      // Wrap unknown errors
      throw new Error(
        error instanceof Error ? error.message : 'Unknown error occurred'
      );
    }
  }
}
```

### 3. State Management
```typescript
// ✅ Prefer specific state over general objects
function PostForm() {
  // Good - specific state variables
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // ❌ Avoid - general state object
  // const [state, setState] = useState({
  //   title: '',
  //   content: '',
  //   loading: false,
  //   error: null
  // });
}

// ✅ Use reducers for complex state
interface PostFormState {
  title: string;
  content: string;
  tags: string[];
  loading: boolean;
  error: string | null;
  isDirty: boolean;
}

type PostFormAction =
  | { type: 'SET_TITLE'; payload: string }
  | { type: 'SET_CONTENT'; payload: string }
  | { type: 'ADD_TAG'; payload: string }
  | { type: 'REMOVE_TAG'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'RESET_FORM' };

function postFormReducer(state: PostFormState, action: PostFormAction): PostFormState {
  switch (action.type) {
    case 'SET_TITLE':
      return { ...state, title: action.payload, isDirty: true };
    case 'SET_CONTENT':
      return { ...state, content: action.payload, isDirty: true };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'RESET_FORM':
      return initialState;
    default:
      return state;
  }
}
```

### 4. Import Organization
```typescript
// 1. React/Next.js imports
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

// 2. Third-party libraries (alphabetically)
import { useUser } from '@clerk/nextjs';
import { toast } from 'sonner';
import { z } from 'zod';

// 3. Internal imports with absolute paths (alphabetically)
import { Button } from '@/shared/components/ui/Button';
import { PostService } from '@/features/blog/services/postService';
import { formatDate } from '@/shared/utils/formatDate';
import { useAuth } from '@/features/auth/hooks/useAuth';

// 4. Relative imports
import './ComponentName.css';
import { LocalComponent } from './LocalComponent';
```

### 5. Performance Optimizations
```typescript
// ✅ Memoize expensive computations
const PostList = ({ posts, searchTerm }: PostListProps) => {
  const filteredPosts = useMemo(() => {
    if (!searchTerm) return posts;
    
    return posts.filter(post =>
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.content.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [posts, searchTerm]);
  
  return (
    <div>
      {filteredPosts.map(post => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
};

// ✅ Memoize callbacks to prevent unnecessary re-renders
const PostCard = ({ post, onLike, onShare }: PostCardProps) => {
  const handleLike = useCallback(() => {
    onLike(post.id);
  }, [post.id, onLike]);
  
  const handleShare = useCallback(() => {
    onShare(post.url);
  }, [post.url, onShare]);
  
  return (
    <article>
      <h2>{post.title}</h2>
      <Button onClick={handleLike}>Like</Button>
      <Button onClick={handleShare}>Share</Button>
    </article>
  );
};

// ✅ Memoize expensive component renders
const PostCard = memo(({ post }: PostCardProps) => {
  return (
    <article>
      <h2>{post.title}</h2>
      <p>{post.excerpt}</p>
    </article>
  );
});
```

## Testing Guidelines

### Type-Safe Testing
```typescript
// Define test types
interface MockPost extends Post {
  __isMock: true;
}

const createMockPost = (overrides: Partial<Post> = {}): MockPost => ({
  id: 'mock-id',
  title: 'Mock Post',
  content: 'Mock content',
  slug: 'mock-post',
  createdAt: new Date(),
  updatedAt: new Date(),
  __isMock: true,
  ...overrides
});

// Type-safe test utilities
const renderWithProviders = (
  ui: React.ReactElement,
  options: RenderOptions = {}
) => {
  const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
    return (
      <AuthProvider>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </AuthProvider>
    );
  };
  
  return render(ui, { wrapper: AllTheProviders, ...options });
};

// Test with proper types
describe('PostCard', () => {
  it('should render post title and content', () => {
    const mockPost = createMockPost({
      title: 'Test Post',
      content: 'Test content'
    });
    
    renderWithProviders(<PostCard post={mockPost} />);
    
    expect(screen.getByText('Test Post')).toBeInTheDocument();
    expect(screen.getByText('Test content')).toBeInTheDocument();
  });
});
```

## Common Patterns & Best Practices

### 1. Conditional Types
```typescript
// Create conditional types for better type safety
type ApiResponse<T> = {
  data: T;
  error: null;
  loading: false;
} | {
  data: null;
  error: string;
  loading: false;
} | {
  data: null;
  error: null;
  loading: true;
};

// Usage
function useApiData<T>(url: string): ApiResponse<T> {
  // Implementation
}
```

### 2. Discriminated Unions
```typescript
// Use discriminated unions for better type narrowing
type LoadingState = {
  status: 'loading';
};

type SuccessState = {
  status: 'success';
  data: Post[];
};

type ErrorState = {
  status: 'error';
  error: string;
};

type AsyncState = LoadingState | SuccessState | ErrorState;

// Usage with type narrowing
function renderContent(state: AsyncState) {
  switch (state.status) {
    case 'loading':
      return <LoadingSpinner />;
    case 'success':
      return <PostList posts={state.data} />; // TypeScript knows data exists
    case 'error':
      return <ErrorMessage error={state.error} />; // TypeScript knows error exists
  }
}
```

### 3. Generic Constraints
```typescript
// Use generic constraints for better type safety
interface Identifiable {
  id: string;
}

function updateEntity<T extends Identifiable>(
  entities: T[],
  id: string,
  updates: Partial<T>
): T[] {
  return entities.map(entity =>
    entity.id === id ? { ...entity, ...updates } : entity
  );
}

// Usage - TypeScript ensures T has an id property
const updatedPosts = updateEntity(posts, 'post-1', { title: 'New Title' });
```

Remember: TypeScript is a tool to help you write better JavaScript. Use its features to catch errors early, improve code documentation, and enhance developer experience.
