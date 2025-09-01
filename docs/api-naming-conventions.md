# API Naming Conventions - Sample Blog Post

## URL Structure

### Base Pattern
```
/api/<resource>/<identifier>/<sub-resource>

Examples:
/api/users/123
/api/toons/456/episodes
/api/episodes/789/comments
```

### RESTful Endpoints

#### Collections (Plural)
```
GET    /api/posts              # List all posts
POST   /api/posts              # Create a new post
GET    /api/posts/[slug]       # Get specific post by slug
PUT    /api/posts/[id]         # Update entire post
PATCH  /api/posts/[id]         # Partial update
DELETE /api/posts/[id]         # Delete post
```

#### Nested Resources
```
GET    /api/posts/[id]/comments           # List comments on a post
POST   /api/posts/[id]/comments           # Create comment on post
GET    /api/posts/[id]/comments/[id]      # Get specific comment
DELETE /api/posts/[id]/comments/[id]      # Delete specific comment
```

#### Actions/Operations
Use verbs for non-CRUD operations:
```
POST   /api/posts/[id]/like               # Like a post
POST   /api/posts/[id]/unlike             # Unlike a post
POST   /api/posts/[id]/view               # Record a view
POST   /api/comments/[id]/report          # Report a comment
GET    /api/user/bookmarks                # Get user bookmarks
```

## Route File Naming

### Next.js App Router Convention
```
app/
├── api/
│   ├── user/
│   │   ├── route.ts                     # /api/user
│   │   ├── [id]/
│   │   │   ├── route.ts                 # /api/user/[id]
│   │   │   └── purchases/
│   │   │       └── route.ts             # /api/user/[id]/purchases
│   │   ├── balance/
│   │   │   └── route.ts                 # /api/user/balance
│   │   └── sync/
│   │       └── route.ts                 # /api/user/sync
│   ├── toons/
│   │   ├── route.ts                     # /api/toons
│   │   └── [id]/
│   │       ├── route.ts                 # /api/toons/[id]
│   │       └── episodes/
│   │           ├── route.ts             # /api/toons/[id]/episodes
│   │           └── [episodeNumber]/
│   │               └── route.ts         # /api/toons/[id]/episodes/[episodeNumber]
│   └── webhooks/
│       └── stripe/
│           └── route.ts                 # /api/webhooks/stripe
```

## HTTP Methods

### Method Usage
- `GET` - Retrieve resources (safe, idempotent)
- `POST` - Create new resources or perform actions
- `PUT` - Replace entire resource (idempotent)
- `PATCH` - Partial update (idempotent)
- `DELETE` - Remove resource (idempotent)
- `OPTIONS` - Get allowed methods (CORS preflight)

### Examples
```typescript
// GET - Retrieve data
export async function GET(request: NextRequest) {
  const data = await prisma.toon.findMany();
  return NextResponse.json(data);
}

// POST - Create resource
export async function POST(request: NextRequest) {
  const body = await request.json();
  const created = await prisma.toon.create({ data: body });
  return NextResponse.json(created, { status: 201 });
}

// PATCH - Partial update
export async function PATCH(request: NextRequest) {
  const body = await request.json();
  const updated = await prisma.toon.update({ 
    where: { id }, 
    data: body 
  });
  return NextResponse.json(updated);
}

// DELETE - Remove resource
export async function DELETE(request: NextRequest) {
  await prisma.toon.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
}
```

## Mandatory Soft Limits & Performance Requirements

### Soft Limit Policy
All collection endpoints MUST implement soft limits to protect against:
- **DoS attacks** through large requests
- **Performance degradation** from expensive queries  
- **Resource exhaustion** on database and server
- **Poor user experience** from slow responses

### Required Implementation
```typescript
// MANDATORY for ALL collection endpoints
const PAGINATION_CONSTRAINTS = {
  DEFAULT_LIMIT: 20,      // Default items per page
  MAX_LIMIT: 100,         // Soft limit - never exceed
  MIN_LIMIT: 1,           // Minimum items per page
  MAX_PAGE: 10000,        // Prevent excessive offset queries
  MAX_SEARCH_LENGTH: 100, // Limit search query length
  QUERY_TIMEOUT: 30000,   // 30 second query timeout
};

// Example enforcement
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  
  // Apply constraints
  const limit = Math.min(
    Math.max(1, parseInt(searchParams.get('limit') || '20')),
    PAGINATION_CONSTRAINTS.MAX_LIMIT
  );
  
  const page = Math.max(1, Math.min(
    PAGINATION_CONSTRAINTS.MAX_PAGE,
    parseInt(searchParams.get('page') || '1')
  ));
  
  // ... rest of implementation
}
```

### Performance Guidelines
- **Always** use `select` to limit returned fields
- **Never** return sensitive data in collection responses
- **Always** include total count for pagination UI
- **Implement** database indexes on frequently queried fields
- **Use** connection pooling and query optimization
- **Monitor** query performance and add alerts

### Security Considerations
- **Validate** all query parameters
- **Sanitize** search inputs to prevent injection
- **Rate limit** expensive endpoints
- **Log** suspicious query patterns
- **Implement** query complexity analysis for GraphQL-style requests

## Query Parameters

### Naming Convention
Use lowercase with underscores for multi-word parameters:
```
# MANDATORY: All collection endpoints must include pagination with enforced limits
/api/posts?page=1&limit=20&sort_by=created_at&order=desc
/api/posts?category=tech&status=published&tag=nextjs&limit=50
/api/comments?include_deleted=false&with_replies=true&page=2&limit=25

# ENFORCED LIMITS (Security & Performance Requirements):
# - Default limit: 20 items per request
# - Maximum limit: 100 items per request (soft limit)
# - Always return pagination metadata
# - Never allow unlimited queries
```

### Common Parameters
```typescript
// Pagination (MANDATORY for all collection endpoints)
page: number        // Page number (1-based, default: 1)
limit: number       // Items per page (default: 20, max: 100)
offset: number      // Skip N items (alternative to page-based)

// Sorting
sort_by: string     // Field to sort by (default: 'createdAt')
order: 'asc'|'desc' // Sort direction (default: 'desc')

// Filtering
status: string      // Filter by status
category: string    // Filter by category
tag: string         // Filter by tag
search: string      // Search query (max length: 100 chars)

// Inclusion (Limited to prevent N+1 queries)
include: string[]   // Include relations (max 3 relations)
fields: string[]    // Select specific fields (recommended for performance)

// Security & Performance Constraints
// - page: min 1, max 10000 (to prevent excessive offset queries)
// - limit: min 1, max 100 (enforced soft limit)
// - search: max 100 characters, sanitized input
// - Complex filters: limited to prevent expensive queries
```

### Implementation Example with Mandatory Soft Limits
```typescript
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  
  // Parse and validate parameters with security constraints
  const page = Math.max(1, Math.min(10000, parseInt(searchParams.get('page') || '1')));
  const requestedLimit = parseInt(searchParams.get('limit') || '20');
  const sortBy = searchParams.get('sort_by') || 'createdAt';
  const order = (searchParams.get('order') || 'desc') as 'asc' | 'desc';
  
  // MANDATORY: Enforce soft limits for security and performance
  const DEFAULT_LIMIT = 20;
  const MAX_LIMIT = 100; // Soft limit - never exceed this
  const MIN_LIMIT = 1;
  
  const limit = Math.min(Math.max(MIN_LIMIT, requestedLimit), MAX_LIMIT);
  const offset = (page - 1) * limit;
  
  // Validate sort field to prevent SQL injection
  const allowedSortFields = ['createdAt', 'updatedAt', 'title', 'publishedAt'];
  const safeSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  
  // Execute query with enforced constraints
  const [data, total] = await Promise.all([
    prisma.post.findMany({
      skip: offset,
      take: limit,
      orderBy: { [safeSortBy]: order },
      // Always select specific fields for performance
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        createdAt: true,
        updatedAt: true,
        publishedAt: true,
        status: true,
        author: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        category: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        },
        _count: {
          select: {
            comments: true,
            likes: true
          }
        }
      }
    }),
    // Count with same filters for accurate pagination
    prisma.post.count()
  ]);
  
  const totalPages = Math.ceil(total / limit);
  
  // Return with comprehensive pagination metadata
  return NextResponse.json({
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
      nextPage: page < totalPages ? page + 1 : null,
      prevPage: page > 1 ? page - 1 : null,
      // Security & Performance Metadata
      limitCapped: requestedLimit > MAX_LIMIT,
      maxLimitAllowed: MAX_LIMIT,
      defaultLimit: DEFAULT_LIMIT
    },
    meta: {
      requestTime: new Date().toISOString(),
      resultsCount: data.length,
      queryTime: '< 100ms', // Add actual timing if needed
      sortBy: safeSortBy,
      sortOrder: order
    }
  });
}
```

## Request/Response Format

### Request Headers
```typescript
// Common headers
{
  'Content-Type': 'application/json',
  'Authorization': 'Bearer <token>',
  'X-Request-ID': 'uuid',
  'Accept-Language': 'th'
}
```

### Request Body
```typescript
// Create/Update resource
{
  "title": "New Episode",
  "content": "Episode content",
  "images": ["url1", "url2"],
  "price": 10
}

// Action request
{
  "episodeId": "123",
  "amount": 10,
  "method": "coins"
}
```

### Success Response
```typescript
// Single resource
{
  "id": "123",
  "title": "Toon Title",
  "createdAt": "2024-01-01T00:00:00Z"
}

// Collection with pagination
{
  "data": [...],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "hasMore": true
  }
}

// Action response
{
  "success": true,
  "message": "Purchase completed",
  "data": {
    "purchaseId": "456",
    "remainingBalance": 90
  }
}
```

### Error Response
```typescript
// Standard error format
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": {
    "field": "Additional information"
  }
}

// Validation errors
{
  "error": "Validation failed",
  "code": "VALIDATION_ERROR",
  "errors": [
    {
      "field": "title",
      "message": "Title is required"
    },
    {
      "field": "limit",
      "message": "Limit must be between 1 and 100"
    }
  ]
}

// Soft limit exceeded (HTTP 400)
{
  "error": "Request limit exceeded",
  "code": "LIMIT_EXCEEDED",
  "details": {
    "requestedLimit": 500,
    "maxAllowed": 100,
    "message": "Request has been capped to maximum allowed limit"
  },
  "suggestion": "Use pagination to retrieve more results"
}

// Rate limit exceeded (HTTP 429)
{
  "error": "Too many requests",
  "code": "RATE_LIMIT_EXCEEDED",
  "details": {
    "retryAfter": 60,
    "limit": 100,
    "window": "15 minutes"
  }
}

// Query timeout (HTTP 408)
{
  "error": "Request timeout",
  "code": "QUERY_TIMEOUT",
  "details": {
    "timeoutMs": 30000,
    "suggestion": "Reduce query complexity or add more specific filters"
  }
}
```

## Status Codes

### Success Codes
- `200 OK` - Successful GET, PUT, PATCH
- `201 Created` - Successful POST creating resource
- `204 No Content` - Successful DELETE
- `206 Partial Content` - Partial data returned

### Client Error Codes
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Authenticated but not authorized
- `404 Not Found` - Resource doesn't exist
- `409 Conflict` - Conflict with current state
- `422 Unprocessable Entity` - Validation failed
- `429 Too Many Requests` - Rate limit exceeded

### Server Error Codes
- `500 Internal Server Error` - General server error
- `502 Bad Gateway` - External service error
- `503 Service Unavailable` - Service temporarily down
- `504 Gateway Timeout` - External service timeout

## API Versioning

### URL Versioning (Not currently used)
```
/api/v1/toons
/api/v2/toons
```

### Header Versioning (Recommended for future)
```typescript
headers: {
  'API-Version': '2024-01-01'
}
```

## Special Endpoints

### Webhooks
```
/api/webhooks/stripe           # Stripe payment webhooks
/api/webhooks/cloudinary       # Cloudinary upload webhooks
```

### Health Checks
```
/api/health                    # Service health
/api/health/db                 # Database health
/api/health/external           # External services health
```

### Admin Endpoints
```
/api/admin/users               # User management
/api/admin/content             # Content moderation
/api/admin/stats               # Analytics
```

## Best Practices

### 1. Use Nouns for Resources
```
// Good
/api/users
/api/episodes

// Avoid
/api/getUsers
/api/fetchEpisodes
```

### 2. Consistent Pluralization
```
// Good - Always plural for collections
/api/users
/api/toons
/api/episodes

// Avoid mixing
/api/user (for collection)
/api/toons (for collection)
```

### 3. Lowercase URLs
```
// Good
/api/coin-packages
/api/user-profiles

// Avoid
/api/CoinPackages
/api/UserProfiles
```

### 4. Use Hyphens for Multi-word Resources
```
// Good
/api/coin-purchases
/api/episode-purchases

// Avoid
/api/coin_purchases
/api/coinPurchases
```

### 5. Avoid Deep Nesting
```
// Good - Maximum 2 levels
/api/toons/123/episodes

// Avoid - Too deep
/api/users/123/toons/456/episodes/789/comments
```

### 6. Use Query Parameters for Filtering
```
// Good
/api/episodes?toonId=123&status=published

// Avoid
/api/episodes/by-toon/123/published
```

### 7. Idempotent Operations
Ensure PUT, PATCH, and DELETE are idempotent:
```typescript
// Safe to retry
export async function DELETE(request: NextRequest) {
  const deleted = await prisma.episode.deleteMany({
    where: { id }
  });
  
  // Returns 204 even if already deleted
  return new NextResponse(null, { status: 204 });
}
```

### 8. Consistent Date Format
Use ISO 8601 format for all dates:
```typescript
{
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T12:30:45.123Z"
}
```

### 9. Handle BigInt Serialization
```typescript
// Convert BigInt to string for JSON
const response = {
  ...data,
  viewCount: data.viewCount.toString()
};
```

### 10. Document API Changes
Maintain API documentation and changelog:
```markdown
## API Changelog

### 2024-01-20
- Added `price` field to Episode response
- Added `/api/episodes/[id]/purchase` endpoint
- Deprecated `/api/coins/buy` in favor of `/api/coins/purchase`
```

---

## 🚨 MANDATORY: Soft Limit Implementation Checklist

### ✅ Required for ALL Collection Endpoints
- [ ] **Default limit**: Set to 20 items per request
- [ ] **Maximum limit**: Enforce 100 items (never exceed)
- [ ] **Minimum limit**: Enforce at least 1 item
- [ ] **Page constraints**: Limit page numbers to prevent excessive offsets
- [ ] **Query validation**: Validate and sanitize all query parameters
- [ ] **Performance monitoring**: Track query execution times
- [ ] **Error handling**: Return appropriate error codes for limit violations
- [ ] **Documentation**: Document all limits in API documentation

### 🔒 Security Requirements
- [ ] **Input sanitization**: Prevent injection attacks through query parameters
- [ ] **Rate limiting**: Implement per-IP and per-user rate limits
- [ ] **Query timeouts**: Set maximum query execution time (30 seconds)
- [ ] **Resource monitoring**: Alert on expensive queries
- [ ] **Audit logging**: Log suspicious query patterns

### 📊 Performance Optimizations
- [ ] **Database indexes**: Ensure proper indexes on filtered/sorted fields
- [ ] **Field selection**: Always use `select` to limit returned data
- [ ] **Connection pooling**: Implement efficient database connection management
- [ ] **Caching**: Cache expensive queries where appropriate
- [ ] **Query optimization**: Use `Promise.all()` for parallel queries

### ⚠️ CRITICAL: What Happens Without Soft Limits
- **DoS Vulnerability**: Attackers can request unlimited data
- **Performance Degradation**: Database overload from large queries
- **Resource Exhaustion**: Server memory and CPU overload
- **Poor User Experience**: Slow response times
- **Security Risk**: Data enumeration attacks
- **Cost Increase**: Higher cloud computing costs

**REMEMBER**: Every collection endpoint without proper limits is a potential security vulnerability\!
