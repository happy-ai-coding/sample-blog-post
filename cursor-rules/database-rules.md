# Database Rules & Naming Conventions - Sample Blog Post

## General Naming Rules

### Case Conventions
- **Tables**: PascalCase singular (`User`, `Post`, `Comment`, `Category`)
- **Columns**: camelCase (`firstName`, `episodeNumber`, `createdAt`)
- **Primary Keys**: Always use `id`
- **Foreign Keys**: Referenced table name + "Id" (`postId`, `authorId`, `categoryId`)
- **Indexes**: snake_case with prefix (`idx_user_email`, `unq_post_slug`)
- **Constraints**: snake_case with prefix (`fk_post_author`, `chk_price_positive`)

## Table Naming Standards

### Singular vs Plural
Always use **singular** names for tables:
```prisma
// ✅ Good
model User {
  id String @id @default(cuid())
}

model Post {
  id String @id @default(cuid())
}

model Comment {
  id String @id @default(cuid())
}

// ❌ Avoid
model Users {
  id String @id @default(cuid())
}
```

### Compound Names
Use PascalCase for compound table names:
```prisma
model PostCategory {
  id String @id @default(cuid())
}

model UserProfile {
  id String @id @default(cuid())
}

model PostView {
  id String @id @default(cuid())
}

model CommentLike {
  id String @id @default(cuid())
}
```

### Join Tables (Many-to-Many)
Combine both table names in alphabetical order:
```prisma
model PostTag {
  postId String
  tagId  String
  
  post Post @relation(fields: [postId], references: [id])
  tag  Tag  @relation(fields: [tagId], references: [id])
  
  @@id([postId, tagId])
  @@map("post_tags") // Optional: map to snake_case table name
}

model UserFollower {
  followerId String
  followingId String
  
  follower  User @relation("UserFollowers", fields: [followerId], references: [id])
  following User @relation("UserFollowing", fields: [followingId], references: [id])
  
  @@id([followerId, followingId])
}
```

## Column Naming Standards

### Primary Keys
Always use `id` for primary keys:
```prisma
model Post {
  id String @id @default(cuid())
}

model User {
  id String @id @default(cuid())
}
```

### Foreign Keys
Use referenced table name + "Id":
```prisma
model Post {
  id         String @id @default(cuid())
  authorId   String  // References User.id
  categoryId String? // Optional reference to Category.id
  
  author   User      @relation(fields: [authorId], references: [id])
  category Category? @relation(fields: [categoryId], references: [id])
}

model Comment {
  id       String @id @default(cuid())
  postId   String
  authorId String
  parentId String? // Self-reference for nested comments
  
  post   Post     @relation(fields: [postId], references: [id])
  author User     @relation(fields: [authorId], references: [id])
  parent Comment? @relation("CommentReplies", fields: [parentId], references: [id])
  replies Comment[] @relation("CommentReplies")
}
```

### Timestamp Fields
Standard timestamp column names:
```prisma
model Post {
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  publishedAt DateTime?
  deletedAt   DateTime? // For soft deletes
}
```

### Boolean Fields
Use descriptive boolean names (avoid prefixes like `is_` or `has_`):
```prisma
model Post {
  published Boolean @default(false)
  featured  Boolean @default(false)
  pinned    Boolean @default(false)
}

model User {
  verified      Boolean @default(false)
  emailVerified Boolean @default(false)
  active        Boolean @default(true)
}
```

### Status/State Fields
Use `status` for single states with enums:
```prisma
enum PostStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
  DELETED
}

enum CommentStatus {
  PENDING
  APPROVED
  REJECTED
  SPAM
}

model Post {
  status PostStatus @default(DRAFT)
}

model Comment {
  status CommentStatus @default(PENDING)
}
```

### Count/Number Fields
Be specific about what is being counted:
```prisma
model Post {
  viewCount    BigInt @default(0)
  likeCount    Int    @default(0)
  commentCount Int    @default(0)
  shareCount   Int    @default(0)
}

model User {
  postCount     Int @default(0)
  followerCount Int @default(0)
  followingCount Int @default(0)
}
```

## MANDATORY Audit Fields

### Basic Audit Fields (Required for ALL models)
```prisma
model AuditableModel {
  id        String   @id @default(cuid())
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // For user-generated content
  createdBy String?
  updatedBy String?
  
  // For soft-delete functionality
  deletedAt DateTime?
  deletedBy String?
  
  // Relations for audit trail
  creator User? @relation("CreatedBy", fields: [createdBy], references: [id])
  updater User? @relation("UpdatedBy", fields: [updatedBy], references: [id])
  deleter User? @relation("DeletedBy", fields: [deletedBy], references: [id])
}
```

### Enhanced Audit Fields (Security-Sensitive Tables)
For tables like `User`, `Post`, `Comment`, and admin actions:
```prisma
model SecurityAuditModel {
  id        String   @id @default(cuid())
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  createdBy String?
  updatedBy String?
  
  // Enhanced audit fields for security
  createdIp    String?   // IP address of creator
  updatedIp    String?   // IP address of updater
  userAgent    String?   // Browser/client information
  sessionId    String?   // Session that made the change
  changeReason String?   // Optional reason for change
  
  // Soft delete with full audit trail
  deletedAt     DateTime?
  deletedBy     String?
  deletedIp     String?
  deletedReason String?
  
  // JSON field for additional metadata
  auditMetadata Json? @default("{}")
  
  // Relations
  creator User? @relation("CreatedBy", fields: [createdBy], references: [id])
  updater User? @relation("UpdatedBy", fields: [updatedBy], references: [id])
  deleter User? @relation("DeletedBy", fields: [deletedBy], references: [id])
}
```

## Blog-Specific Model Examples

### User Model with Security Audit
```prisma
model User {
  id    String   @id @default(cuid())
  email String   @unique
  name  String?
  avatar String?
  bio   String?
  role  UserRole @default(READER)
  
  // Standard audit fields
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Enhanced audit for user security
  lastLoginAt      DateTime?
  lastLoginIp      String?
  lastActiveAt     DateTime?
  emailVerifiedAt  DateTime?
  
  // Account security audit
  passwordChangedAt   DateTime?
  failedLoginAttempts Int      @default(0)
  lockedUntil         DateTime?
  
  // Soft delete with reason
  deletedAt     DateTime?
  deletedReason String? // "user_request", "violation", "admin_action"
  
  // Relations
  posts         Post[]     @relation("UserPosts")
  comments      Comment[]  @relation("UserComments")
  postLikes     PostLike[]
  commentLikes  CommentLike[]
  followers     UserFollower[] @relation("UserFollowing")
  following     UserFollower[] @relation("UserFollowers")
  
  // Audit relations
  createdPosts   Post[] @relation("PostCreatedBy")
  updatedPosts   Post[] @relation("PostUpdatedBy")
  deletedPosts   Post[] @relation("PostDeletedBy")
  
  @@index([email, deletedAt])
  @@index([lastActiveAt])
  @@index([deletedAt])
}

enum UserRole {
  ADMIN
  EDITOR
  AUTHOR
  READER
}
```

### Post Model with Content Audit
```prisma
model Post {
  id          String     @id @default(cuid())
  title       String
  slug        String     @unique
  content     String
  excerpt     String?
  coverImage  String?
  status      PostStatus @default(DRAFT)
  
  // Standard audit fields
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  createdBy String
  updatedBy String?
  
  // Content-specific audit
  publishedAt     DateTime?
  publishedBy     String?
  lastEditedAt    DateTime?
  revisionCount   Int       @default(0)
  
  // SEO and analytics audit
  viewCount       BigInt    @default(0)
  likeCount       Int       @default(0)
  commentCount    Int       @default(0)
  shareCount      Int       @default(0)
  lastViewedAt    DateTime?
  
  // Moderation audit
  moderatedAt     DateTime?
  moderatedBy     String?
  moderationNotes String?
  flagCount       Int       @default(0)
  
  // Soft delete
  deletedAt DateTime?
  deletedBy String?
  
  // Relations
  authorId   String
  categoryId String?
  
  author    User      @relation("UserPosts", fields: [authorId], references: [id])
  category  Category? @relation(fields: [categoryId], references: [id])
  
  // Audit relations
  creator    User  @relation("PostCreatedBy", fields: [createdBy], references: [id])
  editor     User? @relation("PostUpdatedBy", fields: [updatedBy], references: [id])
  publisher  User? @relation("PostPublishedBy", fields: [publishedBy], references: [id])
  moderator  User? @relation("PostModeratedBy", fields: [moderatedBy], references: [id])
  deleter    User? @relation("PostDeletedBy", fields: [deletedBy], references: [id])
  
  // Content relations
  tags     PostTag[]
  comments Comment[]
  likes    PostLike[]
  views    PostView[]
  
  @@index([authorId])
  @@index([categoryId])
  @@index([status, publishedAt])
  @@index([slug, deletedAt])
  @@index([deletedAt])
}

enum PostStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
  DELETED
}
```

### Comment Model with Moderation Audit
```prisma
model Comment {
  id      String        @id @default(cuid())
  content String
  status  CommentStatus @default(PENDING)
  
  // Standard audit fields
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  createdBy String
  updatedBy String?
  
  // Comment-specific audit
  approvedAt      DateTime?
  approvedBy      String?
  rejectedAt      DateTime?
  rejectedBy      String?
  rejectionReason String?
  
  // Spam prevention audit
  createdIp    String?
  userAgent    String?
  flaggedCount Int     @default(0)
  spamScore    Float?  // Automated spam detection score
  
  // Soft delete
  deletedAt DateTime?
  deletedBy String?
  
  // Relations
  postId   String
  parentId String? // For nested comments
  
  post     Post     @relation(fields: [postId], references: [id])
  author   User     @relation("UserComments", fields: [createdBy], references: [id])
  parent   Comment? @relation("CommentReplies", fields: [parentId], references: [id])
  replies  Comment[] @relation("CommentReplies")
  
  // Audit relations
  approver User? @relation("CommentApprovedBy", fields: [approvedBy], references: [id])
  rejector User? @relation("CommentRejectedBy", fields: [rejectedBy], references: [id])
  deleter  User? @relation("CommentDeletedBy", fields: [deletedBy], references: [id])
  
  likes CommentLike[]
  
  @@index([postId, status])
  @@index([createdBy])
  @@index([createdIp]) // For spam detection
  @@index([status, createdAt])
  @@index([parentId])
}

enum CommentStatus {
  PENDING
  APPROVED
  REJECTED
  SPAM
}
```

### Category & Tag Models
```prisma
model Category {
  id          String @id @default(cuid())
  name        String @unique
  slug        String @unique
  description String?
  color       String? // Hex color for UI
  icon        String? // Icon name or URL
  
  // Standard audit fields
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  createdBy String?
  updatedBy String?
  
  // Soft delete
  deletedAt DateTime?
  deletedBy String?
  
  // Relations
  posts Post[]
  
  // Audit relations
  creator User? @relation("CategoryCreatedBy", fields: [createdBy], references: [id])
  updater User? @relation("CategoryUpdatedBy", fields: [updatedBy], references: [id])
  deleter User? @relation("CategoryDeletedBy", fields: [deletedBy], references: [id])
  
  @@index([slug, deletedAt])
}

model Tag {
  id          String @id @default(cuid())
  name        String @unique
  slug        String @unique
  description String?
  color       String? // Hex color for UI
  
  // Standard audit fields
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  createdBy String?
  updatedBy String?
  
  // Soft delete
  deletedAt DateTime?
  deletedBy String?
  
  // Relations
  posts PostTag[]
  
  // Audit relations
  creator User? @relation("TagCreatedBy", fields: [createdBy], references: [id])
  updater User? @relation("TagUpdatedBy", fields: [updatedBy], references: [id])
  deleter User? @relation("TagDeletedBy", fields: [deletedBy], references: [id])
  
  @@index([slug, deletedAt])
}

// Junction table for Post-Tag many-to-many
model PostTag {
  postId String
  tagId  String
  
  // Audit fields for tracking when tags were added/removed
  createdAt DateTime @default(now())
  createdBy String?
  
  post    Post @relation(fields: [postId], references: [id], onDelete: Cascade)
  tag     Tag  @relation(fields: [tagId], references: [id], onDelete: Cascade)
  creator User? @relation("PostTagCreatedBy", fields: [createdBy], references: [id])
  
  @@id([postId, tagId])
  @@index([postId])
  @@index([tagId])
}
```

### Analytics & Tracking Models
```prisma
model PostView {
  id String @id @default(cuid())
  
  // Standard audit fields
  createdAt DateTime @default(now())
  
  // View tracking
  postId    String
  userId    String? // Null for anonymous views
  ipAddress String?
  userAgent String?
  referrer  String?
  
  // Relations
  post Post @relation(fields: [postId], references: [id], onDelete: Cascade)
  user User? @relation(fields: [userId], references: [id])
  
  @@index([postId, createdAt])
  @@index([userId, createdAt])
  @@index([ipAddress, createdAt])
}

model PostLike {
  id String @id @default(cuid())
  
  // Standard audit fields
  createdAt DateTime @default(now())
  
  // Like tracking
  postId String
  userId String
  
  // Relations
  post Post @relation(fields: [postId], references: [id], onDelete: Cascade)
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@unique([postId, userId]) // User can only like a post once
  @@index([postId])
  @@index([userId])
}

model CommentLike {
  id String @id @default(cuid())
  
  // Standard audit fields
  createdAt DateTime @default(now())
  
  // Like tracking
  commentId String
  userId    String
  
  // Relations
  comment Comment @relation(fields: [commentId], references: [id], onDelete: Cascade)
  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@unique([commentId, userId]) // User can only like a comment once
  @@index([commentId])
  @@index([userId])
}
```

### Admin & Security Models
```prisma
model AdminActionLog {
  id         String @id @default(cuid())
  action     String // "user_ban", "post_delete", "comment_approve"
  targetType String // "User", "Post", "Comment"
  targetId   String // ID of affected entity
  reason     String
  details    Json?  // Additional action details
  
  // Full audit trail
  createdAt DateTime @default(now())
  createdBy String   // Admin user ID
  createdIp String?
  sessionId String?
  userAgent String?
  
  // Impact tracking
  severity   String?  // "LOW", "MEDIUM", "HIGH", "CRITICAL"
  reversible Boolean @default(true)
  
  // Relations
  admin User @relation("AdminActions", fields: [createdBy], references: [id])
  
  @@index([targetType, targetId])
  @@index([createdBy, createdAt])
  @@index([action, severity])
}

model SecurityEventLog {
  id          String @id @default(cuid())
  eventType   String // "failed_login", "suspicious_activity", "account_locked"
  severity    String // "LOW", "MEDIUM", "HIGH", "CRITICAL"
  description String
  metadata    Json?  // Additional event data
  
  // Event context
  createdAt DateTime @default(now())
  userId    String?
  ipAddress String?
  userAgent String?
  
  // Investigation tracking
  investigated   Boolean   @default(false)
  investigatedBy String?
  investigatedAt DateTime?
  resolution     String? // "false_positive", "resolved", "ongoing"
  
  // Relations
  user         User? @relation("SecurityEvents", fields: [userId], references: [id])
  investigator User? @relation("SecurityInvestigations", fields: [investigatedBy], references: [id])
  
  @@index([eventType, severity])
  @@index([userId, createdAt])
  @@index([ipAddress, createdAt])
  @@index([investigated])
}
```

## Index Naming & Strategy

### Naming Pattern
`<prefix>_<table>_<column(s)>`

### Prefixes
- `idx_` - Regular index for performance
- `unq_` - Unique index for constraints
- `ftx_` - Full-text search index

### Index Examples
```prisma
model Post {
  // Regular indexes
  @@index([authorId], name: "idx_post_author")
  @@index([categoryId], name: "idx_post_category")
  @@index([status, publishedAt], name: "idx_post_status_published")
  @@index([createdAt], name: "idx_post_created")
  @@index([deletedAt], name: "idx_post_deleted")
  
  // Unique indexes
  @@unique([slug, deletedAt], name: "unq_post_slug_active")
  
  // Composite indexes for common queries
  @@index([status, categoryId, publishedAt], name: "idx_post_status_category_published")
  @@index([authorId, status, createdAt], name: "idx_post_author_status_created")
}

model User {
  @@unique([email], name: "unq_user_email")
  @@index([lastActiveAt], name: "idx_user_last_active")
  @@index([deletedAt], name: "idx_user_deleted")
  @@index([role, deletedAt], name: "idx_user_role_active")
}
```

## Enum Conventions

### Naming
- Enum names: PascalCase
- Enum values: UPPER_SNAKE_CASE

### Examples
```prisma
enum UserRole {
  ADMIN
  EDITOR
  AUTHOR
  READER
}

enum PostStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
  DELETED
}

enum CommentStatus {
  PENDING
  APPROVED
  REJECTED
  SPAM
}

enum ContentRating {
  GENERAL
  TEEN
  MATURE
  ADULT
}

enum NotificationType {
  COMMENT_REPLY
  POST_LIKE
  USER_FOLLOW
  POST_MENTION
  SYSTEM_ALERT
}
```

## Data Types & Constraints

### Common Patterns
```prisma
model Post {
  // Text fields with appropriate types
  title   String  @db.VarChar(200)
  slug    String  @db.VarChar(200)
  excerpt String? @db.VarChar(500)
  content String  @db.Text
  
  // Numeric fields
  viewCount BigInt @default(0) @db.BigInt
  likeCount Int    @default(0) @db.Integer
  
  // Decimal for precise calculations
  price Decimal? @db.Decimal(10, 2)
  
  // JSON for flexible data
  metadata      Json? @default("{}")
  searchVector  String? @db.Text // For full-text search
  
  // URLs and paths
  coverImage String? @db.VarChar(500)
  canonicalUrl String? @db.VarChar(500)
}
```

### Validation Constraints
```prisma
model User {
  email String @unique @db.VarChar(320) // Max email length
  name  String? @db.VarChar(100)
  bio   String? @db.VarChar(500)
  
  // Check constraints (PostgreSQL)
  @@map("users")
  // Add check constraints in migration files:
  // ALTER TABLE users ADD CONSTRAINT chk_email_format 
  // CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');
}
```

## Database Safety Rules

### 🚨 CRITICAL: NEVER Use These Commands
**These commands can permanently destroy data:**
- `npx prisma db push --force-reset`
- `npx prisma migrate reset`
- `npx prisma db seed --force`
- `npx prisma migrate reset --force`

### ✅ SAFE Commands Only
```bash
# Development
npx prisma migrate dev          # Create new migration (dev only)
npx prisma migrate dev --name   # Create named migration

# Production
npx prisma migrate deploy       # Deploy pending migrations
npx prisma db push             # Push schema changes (NO --force-reset)
npx prisma generate            # Generate Prisma client

# Utilities
npx prisma db studio           # Open Prisma Studio
npx prisma validate            # Validate schema
npx prisma format              # Format schema file
```

### Migration Best Practices
```bash
# 1. Always create migrations for schema changes
npx prisma migrate dev --name add_user_profile_fields

# 2. Review migration files before applying
cat prisma/migrations/*/migration.sql

# 3. Test migrations in development first
npx prisma migrate dev

# 4. Deploy to production safely
npx prisma migrate deploy

# 5. Backup database before major changes
pg_dump your_database > backup_$(date +%Y%m%d_%H%M%S).sql
```

### Schema Evolution Guidelines
```prisma
// ✅ Safe changes (non-breaking)
model User {
  // Adding optional fields
  bio String?
  avatar String?
  
  // Adding fields with defaults
  verified Boolean @default(false)
  createdAt DateTime @default(now())
}

// ⚠️ Breaking changes (require careful migration)
model User {
  // Renaming fields (requires data migration)
  // fullName String // was: firstName + lastName
  
  // Changing field types (requires data migration)
  // age Int // was: String
  
  // Making fields required (requires data migration)
  // email String // was: String?
}
```

## Prisma Schema Organization

### File Structure
```prisma
// schema.prisma organization
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// 1. Enums first
enum UserRole { ... }
enum PostStatus { ... }

// 2. Core models
model User { ... }
model Post { ... }
model Category { ... }
model Tag { ... }

// 3. Junction/relationship models
model PostTag { ... }
model UserFollower { ... }

// 4. Analytics/tracking models
model PostView { ... }
model PostLike { ... }

// 5. Admin/audit models
model AdminActionLog { ... }
model SecurityEventLog { ... }
```

### Model Property Order
```prisma
model Post {
  // 1. ID field
  id String @id @default(cuid())
  
  // 2. Core business fields
  title   String
  slug    String @unique
  content String
  status  PostStatus @default(DRAFT)
  
  // 3. Optional business fields
  excerpt    String?
  coverImage String?
  
  // 4. Numeric fields
  viewCount BigInt @default(0)
  likeCount Int    @default(0)
  
  // 5. DateTime fields
  publishedAt DateTime?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  deletedAt   DateTime?
  
  // 6. Foreign key fields
  authorId   String
  categoryId String?
  
  // 7. Relations
  author   User      @relation(fields: [authorId], references: [id])
  category Category? @relation(fields: [categoryId], references: [id])
  tags     PostTag[]
  comments Comment[]
  
  // 8. Indexes and constraints
  @@index([authorId])
  @@index([status, publishedAt])
  @@unique([slug, deletedAt])
}
```

Remember: Database design is permanent and expensive to change. Always prioritize data integrity, audit trails, and performance from the beginning.
