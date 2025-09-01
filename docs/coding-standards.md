# Coding Standards - Sample Blog Post

## TypeScript Standards

### General Rules
1. **Strict Mode**: Always use TypeScript strict mode
2. **Type Safety**: Avoid `any` type unless absolutely necessary
3. **Explicit Return Types**: Define return types for functions
4. **Interface over Type**: Prefer interfaces for object shapes

### Naming Conventions
```typescript
// Components - PascalCase
export default function PostCard() {}
export default function CommentForm() {}

// Functions/Hooks - camelCase
function formatDate() {}
export function usePosts() {}
export function useComments() {}

// Constants - UPPER_SNAKE_CASE
const MAX_UPLOAD_SIZE = 20000000;

// Interfaces/Types - PascalCase with 'I' or 'T' prefix optional
interface PostData {}
type PublishStatus = 'draft' | 'published' | 'archived';

// Enums - PascalCase with UPPER_SNAKE_CASE values
enum Status {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED'
}
```

### File Naming
```
components/PostCard.tsx       # React components - PascalCase
hooks/usePosts.ts             # Hooks - camelCase
services/postService.ts       # Services - camelCase
utils/formatDate.ts            # Utilities - camelCase
pages/profile/index.tsx        # Pages - lowercase
api/user/[id]/route.ts        # API routes - lowercase
```

## React/Next.js Standards

### Component Structure
```typescript
'use client'; // Only if needed

// 1. Imports (organized)
import { useState, useEffect } from 'react';
import { Box, Typography } from '@mui/material';
import { useUser } from '@clerk/nextjs';

// 2. Types/Interfaces
interface ComponentProps {
  title: string;
  onClose: () => void;
}

// 3. Component
export default function ComponentName({ title, onClose }: ComponentProps) {
  // 4. Hooks
  const [state, setState] = useState('');
  const { user } = useUser();
  
  // 5. Effects
  useEffect(() => {
    // Effect logic
  }, []);
  
  // 6. Handlers
  const handleClick = () => {
    // Handler logic
  };
  
  // 7. Render
  return (
    <Box>
      {/* JSX */}
    </Box>
  );
}
```

### Hook Rules
1. Custom hooks must start with 'use'
2. Call hooks at the top level only
3. Call hooks from React functions only

### State Management
```typescript
// Prefer specific state over general objects
// Good
const [loading, setLoading] = useState(false);
const [error, setError] = useState<string | null>(null);

// Avoid
const [state, setState] = useState({ loading: false, error: null });

// Use reducers for complex state
const [state, dispatch] = useReducer(reducer, initialState);
```

## Styling Standards

### Tailwind CSS Usage
```typescript
// Use Tailwind classes for styling
<div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white p-4 mb-6">
  Content
</div>

// Responsive design with Tailwind
<div className="w-full md:w-1/2 hidden sm:block">
  Responsive content
</div>
```

### Dark Mode Support
```typescript
// Use Tailwind dark mode classes
<div className="bg-white dark:bg-gray-900">
  <h1 className="text-gray-900 dark:text-white">Title</h1>
  <p className="text-gray-600 dark:text-gray-300">Content</p>
</div>

// Custom CSS variables for complex theming
const theme = {
  colors: {
    primary: 'var(--color-primary)',
    secondary: 'var(--color-secondary)',
    background: 'var(--color-background)',
    text: 'var(--color-text)',
  }
};
```

## API Standards

### Response Format
```typescript
// Success response
{
  "data": {},
  "message": "Success"
}

// Error response
{
  "error": "Error message",
  "code": "ERROR_CODE"
}

// List response with pagination
{
  "data": [],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "hasMore": true
  }
}
```

### Error Handling
```typescript
try {
  // Implementation
  return NextResponse.json({ data });
} catch (error) {
  console.error('Descriptive error message:', error);
  return NextResponse.json(
    { error: 'User-friendly message' },
    { status: 500 }
  );
}
```

### Status Codes
- `200` - OK
- `201` - Created
- `204` - No Content
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

## Database/Prisma Standards

### Query Optimization
```typescript
// Include only needed fields
const episodes = await prisma.episode.findMany({
  select: {
    id: true,
    title: true,
    episodeNumber: true,
    price: true
  }
});

// Use transactions for multiple operations
await prisma.$transaction([
  prisma.episode.create({ data }),
  prisma.toon.update({ where, data })
]);
```

### BigInt Handling
```typescript
// Convert BigInt to string for JSON
const transformed = {
  ...data,
  viewCount: data.viewCount.toString()
};
```

## Code Quality

### Comments
```typescript
// Use JSDoc for functions
/**
 * Calculate the total price including bonus coins
 * @param basePrice - Base price in THB
 * @param bonusRate - Bonus percentage (0-100)
 * @returns Total price with bonus
 */
function calculateTotalPrice(basePrice: number, bonusRate: number): number {
  // Implementation comments only when necessary
  return basePrice * (1 + bonusRate / 100);
}
```

### Error Messages
```typescript
// User-facing messages in Thai
throw new Error('ไม่พบข้อมูลผู้ใช้');

// System logs in English
console.error('User not found in database');
```

### Imports Organization
```typescript
// 1. React/Next imports
import { useState } from 'react';
import { useRouter } from 'next/navigation';

// 2. Third-party libraries
import { useUser } from '@clerk/nextjs';
import { Box, Typography } from '@mui/material';

// 3. Internal imports - absolute paths
import { PostService } from '@/features/blog/services/postService';
import { formatDate } from '@/shared/utils/formatDate';

// 4. Relative imports
import './styles.css';
```

## Performance Best Practices

### Image Optimization
```typescript
// Use Next.js Image component
import Image from 'next/image';

<Image
  src={imageUrl}
  alt={description}
  width={800}
  height={600}
  sizes="(max-width: 768px) 100vw, 50vw"
  priority={isAboveFold}
/>
```

### Memoization
```typescript
// Memoize expensive computations
const expensiveValue = useMemo(() => 
  computeExpensiveValue(deps), [deps]
);

// Memoize callbacks
const handleClick = useCallback(() => {
  // Handler logic
}, [dependencies]);
```

### Lazy Loading
```typescript
// Lazy load components
const HeavyComponent = lazy(() => import('./HeavyComponent'));

// Lazy load images with Intersection Observer
const [shouldLoad, setShouldLoad] = useState(false);
```

## Testing Guidelines

### Test File Naming
```
ComponentName.test.tsx
functionName.test.ts
api.test.ts
```

### Test Structure
```typescript
describe('ComponentName', () => {
  it('should render correctly', () => {
    // Test implementation
  });
  
  it('should handle user interaction', () => {
    // Test implementation
  });
});
```