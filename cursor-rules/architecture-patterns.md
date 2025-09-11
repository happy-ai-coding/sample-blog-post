# Architecture Patterns - Sample Blog Post

## 1. Feature-Based Architecture

### Overview
จัดระเบียบโค้ดตาม business domain แทนการแบ่งตาม technical layers เพื่อให้โค้ดมีความเป็นระเบียบและง่ายต่อการบำรุงรักษา

### Structure
```
src/
├── features/           # Feature-based modules
│   ├── auth/          # Authentication domain
│   │   ├── components/
│   │   ├── hooks/
│   │   └── services/
│   ├── blog/          # Blog content domain
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── repositories/
│   ├── comments/      # Comment system domain
│   │   ├── components/
│   │   ├── hooks/
│   │   └── services/
│   └── search/        # Search functionality
│       ├── components/
│       ├── hooks/
│       └── services/
└── shared/            # Shared resources
    ├── components/    # Common UI components
    ├── hooks/         # Common hooks
    ├── services/      # Shared services
    ├── types/         # TypeScript types
    └── utils/         # Utility functions
```

### Benefits
- **Clear separation of concerns** by business domain
- **Easier to maintain and test** individual features
- **Team collaboration** - members can work on different features independently
- **Easier to remove or refactor** entire features
- **Better code organization** and discoverability

## 2. Service Layer Pattern

### Purpose
แยก business logic จาก UI components เพื่อให้โค้ดมีความยืดหยุ่นและทดสอบได้ง่าย

### Implementation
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
    const response = await fetch(`/api/posts/${slug}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch post: ${slug}`);
    }
    return response.json();
  }
  
  static async createPost(postData: CreatePostData): Promise<Post> {
    return await this.apiCall('/api/posts', 'POST', postData);
  }
  
  static async updatePost(id: string, postData: UpdatePostData): Promise<Post> {
    return await this.apiCall(`/api/posts/${id}`, 'PATCH', postData);
  }
  
  static async deletePost(id: string): Promise<void> {
    await this.apiCall(`/api/posts/${id}`, 'DELETE');
  }
  
  private static async apiCall(url: string, method: string, data?: any) {
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: data ? JSON.stringify(data) : undefined,
    });
    
    if (!response.ok) {
      throw new Error(`API call failed: ${method} ${url}`);
    }
    
    return method === 'DELETE' ? undefined : response.json();
  }
}
```

### Benefits
- **Centralized business logic**
- **Reusable across components**
- **Easy to test independently**
- **Consistent API handling**

## 3. Custom Hooks Pattern

### Purpose
เก็บ stateful logic และ side effects ใน reusable hooks เพื่อให้ components มุ่งเน้นการ render

### Implementation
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
  
  const createPost = useCallback(async (postData: CreatePostData) => {
    try {
      const newPost = await PostService.createPost(postData);
      setPosts(prev => [newPost, ...prev]);
      return newPost;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create post');
      throw err;
    }
  }, []);
  
  return {
    posts,
    loading,
    error,
    pagination,
    refetch,
    createPost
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

### Custom Hook Guidelines
- **Start with 'use'** prefix
- **Return object with descriptive names**
- **Handle loading and error states**
- **Provide refetch/retry capabilities**
- **Use useCallback for functions**

## 4. Component Composition Pattern

### Purpose
สร้าง UI ที่ซับซ้อนจากส่วนประกอบเล็กๆ ที่สามารถนำกลับมาใช้ได้

### Implementation
```typescript
// Composition example for blog post display
function PostDetail({ slug }: { slug: string }) {
  const { post, loading, error } = usePost(slug);
  
  if (loading) return <PostDetailSkeleton />;
  if (error) return <ErrorBoundary error={error} />;
  
  return (
    <article className="max-w-4xl mx-auto">
      <PostHeader 
        title={post.title}
        author={post.author}
        publishedAt={post.publishedAt}
        category={post.category}
        readingTime={post.readingTime}
      />
      
      <PostContent content={post.content} />
      
      <PostFooter>
        <PostTags tags={post.tags} />
        <PostActions 
          postId={post.id}
          onLike={handleLike}
          onShare={handleShare}
          onBookmark={handleBookmark}
        />
      </PostFooter>
      
      <PostComments postId={post.id} />
      <RelatedPosts categoryId={post.categoryId} currentPostId={post.id} />
    </article>
  );
}

// Individual components
function PostHeader({ title, author, publishedAt, category, readingTime }) {
  return (
    <header className="mb-8">
      <CategoryBadge category={category} />
      <h1 className="text-4xl font-bold mt-4 mb-4">{title}</h1>
      <div className="flex items-center text-gray-600">
        <AuthorAvatar author={author} />
        <span className="mx-2">•</span>
        <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
        <span className="mx-2">•</span>
        <span>{readingTime} min read</span>
      </div>
    </header>
  );
}
```

### Composition Benefits
- **Highly reusable components**
- **Easy to test individual parts**
- **Flexible layout arrangements**
- **Better separation of concerns**

## 5. Provider Pattern

### Purpose
ใช้ React Context สำหรับ global state management และ dependency injection

### Implementation
```typescript
// shared/contexts/AuthContext.tsx
interface AuthContextValue {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // Initialize authentication state
    const initAuth = async () => {
      try {
        const session = await getSession();
        setUser(session?.user || null);
      } catch (error) {
        console.error('Auth initialization failed:', error);
      } finally {
        setLoading(false);
      }
    };
    
    initAuth();
  }, []);
  
  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    try {
      const result = await signIn('credentials', { email, password });
      if (result?.user) {
        setUser(result.user);
      }
    } finally {
      setLoading(false);
    }
  }, []);
  
  const logout = useCallback(async () => {
    await signOut();
    setUser(null);
  }, []);
  
  const value = useMemo(() => ({
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user
  }), [user, login, logout, loading]);
  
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

### Provider Guidelines
- **Create typed contexts**
- **Provide custom hooks for consumption**
- **Handle loading states**
- **Memoize context values**
- **Throw errors for improper usage**

## 6. Repository Pattern

### Purpose
Abstract data access logic เพื่อให้สามารถเปลี่ยน data source ได้ง่าย

### Implementation
```typescript
// shared/repositories/BaseRepository.ts
export interface Repository<T> {
  findAll(options?: QueryOptions): Promise<T[]>;
  findById(id: string): Promise<T | null>;
  findBySlug?(slug: string): Promise<T | null>;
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
    if (options.status) params.set('status', options.status);
    
    const response = await fetch(`/api/posts?${params}`);
    if (!response.ok) throw new Error('Failed to fetch posts');
    
    const data = await response.json();
    return data.posts;
  }
  
  async findById(id: string): Promise<Post | null> {
    const response = await fetch(`/api/posts/${id}`);
    if (!response.ok) return null;
    return response.json();
  }
  
  async findBySlug(slug: string): Promise<Post | null> {
    const response = await fetch(`/api/posts/slug/${slug}`);
    if (!response.ok) return null;
    return response.json();
  }
  
  async create(data: CreatePostData): Promise<Post> {
    const response = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) throw new Error('Failed to create post');
    return response.json();
  }
  
  async update(id: string, data: UpdatePostData): Promise<Post> {
    const response = await fetch(`/api/posts/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) throw new Error('Failed to update post');
    return response.json();
  }
  
  async delete(id: string): Promise<void> {
    const response = await fetch(`/api/posts/${id}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) throw new Error('Failed to delete post');
  }
}
```

## 7. Error Boundary Pattern

### Purpose
จัดการ errors อย่างสง่างามเพื่อป้องกันไม่ให้ app crash

### Implementation
```typescript
// shared/components/ErrorBoundary.tsx
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: Error; retry: () => void }>;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }
  
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    
    // Log to error reporting service
    this.props.onError?.(error, errorInfo);
    
    this.setState({ errorInfo });
  }
  
  handleRetry = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };
  
  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback;
      return (
        <FallbackComponent 
          error={this.state.error!} 
          retry={this.handleRetry}
        />
      );
    }
    
    return this.props.children;
  }
}

// Default error fallback component
function DefaultErrorFallback({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-red-600 mb-4">Something went wrong</h2>
        <p className="text-gray-600 mb-4">{error.message}</p>
        <button 
          onClick={retry}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

// Usage
function App() {
  return (
    <ErrorBoundary 
      fallback={CustomErrorFallback}
      onError={(error, errorInfo) => {
        // Send to error reporting service
        console.error('App Error:', error, errorInfo);
      }}
    >
      <BlogLayout>
        <PostList />
      </BlogLayout>
    </ErrorBoundary>
  );
}
```

## 8. Factory Pattern

### Purpose
สร้าง objects ตาม conditions หรือ configurations

### Implementation
```typescript
// shared/factories/ComponentFactory.ts
export type ComponentType = 'post' | 'comment' | 'user' | 'category';

export class ComponentFactory {
  static createCard(type: ComponentType, data: any, options?: any) {
    switch (type) {
      case 'post':
        return <PostCard post={data} variant={options?.variant} />;
      case 'comment':
        return <CommentCard comment={data} showReplies={options?.showReplies} />;
      case 'user':
        return <UserCard user={data} showStats={options?.showStats} />;
      case 'category':
        return <CategoryCard category={data} showPostCount={options?.showPostCount} />;
      default:
        throw new Error(`Unknown component type: ${type}`);
    }
  }
  
  static createModal(type: string, props: any) {
    const modals = {
      'confirm': ConfirmModal,
      'edit-post': EditPostModal,
      'delete-comment': DeleteCommentModal,
      'user-profile': UserProfileModal,
    };
    
    const ModalComponent = modals[type as keyof typeof modals];
    if (!ModalComponent) {
      throw new Error(`Unknown modal type: ${type}`);
    }
    
    return <ModalComponent {...props} />;
  }
  
  static createForm(formType: string, initialData?: any) {
    const forms = {
      'post': PostForm,
      'comment': CommentForm,
      'contact': ContactForm,
      'newsletter': NewsletterForm,
    };
    
    const FormComponent = forms[formType as keyof typeof forms];
    if (!FormComponent) {
      throw new Error(`Unknown form type: ${formType}`);
    }
    
    return <FormComponent initialData={initialData} />;
  }
}
```

## 9. Observer Pattern

### Purpose
Implement event-driven architecture สำหรับ loose coupling ระหว่าง components

### Implementation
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
  
  once(event: string, callback: Function) {
    const onceCallback = (data: any) => {
      callback(data);
      this.off(event, onceCallback);
    };
    this.on(event, onceCallback);
  }
}

// Global event bus
export const blogEvents = new EventEmitter();

// Usage for cross-component communication
// In PostForm component
function PostForm() {
  const handleSubmit = async (post: Post) => {
    await PostService.createPost(post);
    blogEvents.emit('post:created', post);
  };
}

// In PostList component
function PostList() {
  const { posts, setPosts } = usePosts();
  
  useEffect(() => {
    const handleNewPost = (post: Post) => {
      setPosts(prev => [post, ...prev]);
    };
    
    blogEvents.on('post:created', handleNewPost);
    
    return () => {
      blogEvents.off('post:created', handleNewPost);
    };
  }, [setPosts]);
}
```

## 10. Adapter Pattern

### Purpose
แปลง interfaces ระหว่าง APIs หรือ data formats ที่แตกต่างกัน

### Implementation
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
      createdAt: new Date(externalPost.created_at),
      updatedAt: new Date(externalPost.updated_at),
      author: {
        id: externalPost.author.id,
        name: externalPost.author.display_name,
        email: externalPost.author.email,
        avatar: externalPost.author.profile_image
      },
      category: {
        id: externalPost.category.id,
        name: externalPost.category.name,
        slug: externalPost.category.slug
      },
      tags: externalPost.tags.map(tag => ({
        id: tag.id,
        name: tag.name,
        slug: tag.slug
      })),
      stats: {
        views: externalPost.view_count,
        likes: externalPost.like_count,
        comments: externalPost.comment_count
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
      category_id: post.categoryId,
      tag_ids: post.tagIds,
      published_date: post.publishedAt?.toISOString(),
      status: post.status || 'draft'
    };
  }
  
  // Adapt pagination response
  static adaptPagination(externalPagination: ExternalPagination): PaginationInfo {
    return {
      page: externalPagination.current_page,
      limit: externalPagination.per_page,
      total: externalPagination.total,
      totalPages: externalPagination.last_page,
      hasNextPage: externalPagination.current_page < externalPagination.last_page,
      hasPreviousPage: externalPagination.current_page > 1
    };
  }
}
```

## Architecture Best Practices

### 1. Dependency Injection
```typescript
// Use dependency injection for better testability
interface PostServiceInterface {
  getPosts(options: PostListOptions): Promise<PostListResponse>;
  createPost(data: CreatePostData): Promise<Post>;
}

class PostService implements PostServiceInterface {
  constructor(
    private repository: PostRepository,
    private cache: CacheService,
    private validator: ValidationService
  ) {}
  
  async getPosts(options: PostListOptions): Promise<PostListResponse> {
    const cacheKey = `posts:${JSON.stringify(options)}`;
    
    // Try cache first
    const cached = await this.cache.get(cacheKey);
    if (cached) return cached;
    
    // Validate options
    this.validator.validate(options, postListSchema);
    
    // Fetch from repository
    const result = await this.repository.findAll(options);
    
    // Cache result
    await this.cache.set(cacheKey, result, 300); // 5 minutes
    
    return result;
  }
}
```

### 2. Interface Segregation
```typescript
// Split large interfaces into smaller, focused ones
interface PostReader {
  findById(id: string): Promise<Post | null>;
  findBySlug(slug: string): Promise<Post | null>;
  findAll(options: QueryOptions): Promise<Post[]>;
}

interface PostWriter {
  create(data: CreatePostData): Promise<Post>;
  update(id: string, data: UpdatePostData): Promise<Post>;
  delete(id: string): Promise<void>;
}

interface PostRepository extends PostReader, PostWriter {}
```

### 3. Single Responsibility
```typescript
// Each class/function should have one reason to change
class PostValidator {
  validateCreateData(data: CreatePostData): ValidationResult {
    // Only validation logic
  }
}

class PostTransformer {
  transformForDisplay(post: Post): DisplayPost {
    // Only transformation logic
  }
}

class PostService {
  constructor(
    private repository: PostRepository,
    private validator: PostValidator,
    private transformer: PostTransformer
  ) {}
  
  async createPost(data: CreatePostData): Promise<DisplayPost> {
    // Orchestrate the process
    const validationResult = this.validator.validateCreateData(data);
    if (!validationResult.isValid) {
      throw new ValidationError(validationResult.errors);
    }
    
    const post = await this.repository.create(data);
    return this.transformer.transformForDisplay(post);
  }
}
```

Remember: Choose patterns based on your actual needs. Don't over-engineer simple features, but use these patterns when they provide clear benefits in terms of maintainability, testability, and scalability.
