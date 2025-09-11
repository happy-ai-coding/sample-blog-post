// App Configuration
export const APP_CONFIG = {
  name: 'Sample Blog',
  description: 'A modern blog platform built with Next.js',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  version: '1.0.0',
} as const;

// Theme Configuration
export const THEME_CONFIG = {
  primaryColor: '#07DA65',
  colors: {
    primary: {
      50: '#f0fdf4',
      100: '#dcfce7',
      200: '#bbf7d0',
      300: '#86efac',
      400: '#4ade80',
      500: '#07DA65',
      600: '#16a34a',
      700: '#15803d',
      800: '#166534',
      900: '#14532d',
    }
  }
} as const;

// User Roles
export const USER_ROLES = {
  READER: 'READER',
  WRITER: 'WRITER',
  ADMIN: 'ADMIN',
} as const;

// Post Status
export const POST_STATUS = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  ARCHIVED: 'ARCHIVED',
} as const;

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 12,
  MAX_PAGE_SIZE: 50,
  POSTS_PER_PAGE: 10,
  COMMENTS_PER_PAGE: 20,
} as const;

// API Routes
export const API_ROUTES = {
  AUTH: {
    SIGNIN: '/api/auth/signin',
    SIGNOUT: '/api/auth/signout',
    CHANGE_PASSWORD: '/api/auth/change-password',
  },
  POSTS: {
    BASE: '/api/posts',
    BY_SLUG: (slug: string) => `/api/posts/${slug}`,
  },
  USERS: {
    BASE: '/api/users',
    BY_ID: (id: string) => `/api/users/${id}`,
  },
  SEARCH: '/api/search',
} as const;

// Navigation
export const NAVIGATION = {
  MAIN: [
    { name: 'Home', href: '/', requireAuth: false },
    { name: 'Blog', href: '/blog', requireAuth: false },
    { name: 'About', href: '/about', requireAuth: false },
    { name: 'Contact', href: '/contact', requireAuth: false },
  ],
  AUTHENTICATED: [
    { name: 'Dashboard', href: '/dashboard', roles: ['WRITER', 'ADMIN'] },
    { name: 'Write', href: '/write', roles: ['WRITER', 'ADMIN'] },
    { name: 'Users', href: '/users', roles: ['ADMIN'] },
  ],
} as const;

// File Upload
export const UPLOAD_CONFIG = {
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'text/plain'],
} as const;

// SEO
export const SEO_CONFIG = {
  DEFAULT_TITLE: 'Sample Blog - Your Gateway to Knowledge',
  DEFAULT_DESCRIPTION: 'Discover articles, tutorials, and insights on web development, technology, and more.',
  DEFAULT_KEYWORDS: ['blog', 'technology', 'web development', 'nextjs', 'react', 'typescript'],
  TWITTER_HANDLE: '@sampleblog',
  OG_IMAGE: '/images/og-default.jpg',
} as const;

// Validation Rules
export const VALIDATION = {
  PASSWORD: {
    MIN_LENGTH: 8,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBERS: true,
    REQUIRE_SYMBOLS: true,
  },
  POST: {
    TITLE_MIN_LENGTH: 3,
    TITLE_MAX_LENGTH: 200,
    EXCERPT_MAX_LENGTH: 300,
    CONTENT_MIN_LENGTH: 100,
  },
  USER: {
    USERNAME_MIN_LENGTH: 3,
    USERNAME_MAX_LENGTH: 30,
    NAME_MAX_LENGTH: 100,
    BIO_MAX_LENGTH: 500,
  },
} as const;

// Cache Keys
export const CACHE_KEYS = {
  POSTS: 'posts',
  POST_BY_SLUG: (slug: string) => `post:${slug}`,
  USER: (id: string) => `user:${id}`,
  CATEGORIES: 'categories',
  TAGS: 'tags',
  STATS: 'stats',
} as const;

// Time Constants
export const TIME = {
  ONE_SECOND: 1000,
  ONE_MINUTE: 60 * 1000,
  ONE_HOUR: 60 * 60 * 1000,
  ONE_DAY: 24 * 60 * 60 * 1000,
  ONE_WEEK: 7 * 24 * 60 * 60 * 1000,
  ONE_MONTH: 30 * 24 * 60 * 60 * 1000,
} as const;

// Auto-save
export const AUTO_SAVE = {
  INTERVAL: 30000, // 30 seconds
  DEBOUNCE_DELAY: 2000, // 2 seconds
} as const;

// Search
export const SEARCH_CONFIG = {
  MIN_QUERY_LENGTH: 2,
  MAX_RESULTS: 50,
  DEBOUNCE_DELAY: 300,
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  UNAUTHORIZED: 'You are not authorized to perform this action',
  NOT_FOUND: 'The requested resource was not found',
  VALIDATION_FAILED: 'Validation failed',
  SERVER_ERROR: 'An internal server error occurred',
  NETWORK_ERROR: 'Network error occurred',
  INVALID_CREDENTIALS: 'Invalid credentials provided',
  PASSWORD_TOO_WEAK: 'Password does not meet security requirements',
  USERNAME_TAKEN: 'Username is already taken',
  EMAIL_TAKEN: 'Email is already registered',
  SLUG_TAKEN: 'A post with this slug already exists',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  POST_CREATED: 'Post created successfully',
  POST_UPDATED: 'Post updated successfully',
  POST_DELETED: 'Post deleted successfully',
  POST_PUBLISHED: 'Post published successfully',
  USER_CREATED: 'User created successfully',
  USER_UPDATED: 'User updated successfully',
  PASSWORD_CHANGED: 'Password changed successfully',
  SETTINGS_SAVED: 'Settings saved successfully',
} as const;