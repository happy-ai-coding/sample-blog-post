# Database Naming Conventions - Sample Blog Post

## General Rules

### Case Convention
- **Tables**: PascalCase (e.g., `User`, `Episode`, `CoinPurchase`)
- **Columns**: camelCase (e.g., `firstName`, `episodeNumber`, `createdAt`)
- **Indexes**: snake_case with prefix (e.g., `idx_user_email`, `unq_episode_toon_number`)
- **Constraints**: snake_case with prefix (e.g., `fk_episode_toon`, `chk_price_positive`)

## Table Naming

### Singular vs Plural
Use **singular** names for tables:
```prisma
// Good
model User {
  id String @id
}

model Episode {
  id String @id
}

// Avoid
model Users {
  id String @id
}
```

### Compound Names
Use PascalCase for compound table names:
```prisma
model CoinPurchase {
  id String @id
}

model EpisodePurchase {
  id String @id
}

model UserProfile {
  id String @id
}
```

### Join Tables
For many-to-many relationships, combine both table names:
```prisma
model UserFavoriteToon {
  userId String
  toonId String
  
  @@id([userId, toonId])
}

model UserSubscription {
  userId String
  toonId String
  
  @@id([userId, toonId])
}
```

## Column Naming

### Primary Keys
Always use `id` for primary keys:
```prisma
model Toon {
  id String @id @default(cuid())
}
```

### Foreign Keys
Use the referenced table name + "Id":
```prisma
model Episode {
  id       String @id
  toonId   String
  authorId String
  
  toon   Toon @relation(fields: [toonId], references: [id])
  author User @relation(fields: [authorId], references: [id])
}
```

### Timestamps
Standard timestamp column names:
```prisma
model User {
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  deletedAt DateTime? // For soft deletes
}
```

### Boolean Fields
Use descriptive boolean names without prefixes:
```prisma
model Episode {
  isDraft     Boolean @default(false)
  isPublished Boolean @default(false)
  isFeatured  Boolean @default(false)
}
```

### Status/State Fields
Use `status` for single states, enum for multiple:
```prisma
enum ToonStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
  DELETED
}

model Toon {
  status ToonStatus @default(DRAFT)
}
```

### Count/Number Fields
Be specific about what is being counted:
```prisma
model Episode {
  episodeNumber Int
  viewCount     BigInt @default(0)
  likeCount     Int @default(0)
  commentCount  Int @default(0)
}
```

## Relationships

### One-to-Many
```prisma
model User {
  id       String @id
  toons    Toon[] @relation("UserToons")
  episodes Episode[] @relation("UserEpisodes")
}

model Toon {
  id       String @id
  authorId String
  author   User @relation("UserToons", fields: [authorId], references: [id])
  episodes Episode[]
}
```

### Many-to-Many
```prisma
model User {
  id              String @id
  purchasedEpisodes EpisodePurchase[]
  favoriteToons   UserFavoriteToon[]
}

model Episode {
  id        String @id
  purchases EpisodePurchase[]
}

model EpisodePurchase {
  id        String @id
  userId    String
  episodeId String
  user      User @relation(fields: [userId], references: [id])
  episode   Episode @relation(fields: [episodeId], references: [id])
  
  @@unique([userId, episodeId])
}
```

## Indexes

### Naming Pattern
`<prefix>_<table>_<column(s)>`

### Prefixes
- `idx_` - Regular index
- `unq_` - Unique index
- `ftx_` - Full-text index

```prisma
model User {
  email    String @unique
  username String @unique
  
  @@index([email], name: "idx_user_email")
  @@index([username], name: "idx_user_username")
}

model Episode {
  toonId        String
  episodeNumber Int
  
  @@unique([toonId, episodeNumber], name: "unq_episode_toon_number")
  @@index([toonId], name: "idx_episode_toon")
}
```

## Enums

### Naming Convention
Use PascalCase for enum names, UPPER_SNAKE_CASE for values:
```prisma
enum PaymentStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
  REFUNDED
}

enum ContentRating {
  GENERAL
  TEEN
  MATURE
  ADULT
}

enum Genre {
  ACTION
  ROMANCE
  COMEDY
  DRAMA
  FANTASY
  HORROR
  SLICE_OF_LIFE
}
```

## Common Patterns

### Audit Fields
#### Required Audit Fields for Critical Tables
The following tables MUST include audit fields for security, compliance, and debugging:
- **User-generated content**: Post, Comment, Category, Tag
- **Security-sensitive**: User, Session, LoginLog, SecurityEvent
- **Financial/important**: UserProfile, PostView, UserFollow
- **Administrative**: Any admin-managed content

#### Standard Audit Pattern
```prisma
// Base audit fields for ALL models
model AuditableModel {
  id        String   @id @default(cuid())
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Optional: Include for user-generated content
  createdBy String?
  updatedBy String?
  
  // Optional: Include for soft-delete functionality
  deletedAt DateTime?
  deletedBy String?
  
  // Relations for audit trail
  creator   User? @relation("CreatedBy", fields: [createdBy], references: [id])
  updater   User? @relation("UpdatedBy", fields: [updatedBy], references: [id])
  deleter   User? @relation("DeletedBy", fields: [deletedBy], references: [id])
}
```

#### Enhanced Audit Fields for Sensitive Tables
```prisma
// For security-sensitive tables (User, Admin actions)
model SecurityAuditModel {
  id        String   @id @default(cuid())
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  createdBy String?
  updatedBy String?
  
  // Enhanced audit fields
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
  auditMetadata Json?    @default("{}")
  
  // Relations
  creator User? @relation("CreatedBy", fields: [createdBy], references: [id])
  updater User? @relation("UpdatedBy", fields: [updatedBy], references: [id])
  deleter User? @relation("DeletedBy", fields: [deletedBy], references: [id])
}
```

### Versioning
```prisma
model Document {
  id      String @id
  version Int    @default(1)
  content String
  
  @@unique([id, version])
}
```

### Soft Deletes
```prisma
model User {
  id        String    @id
  deletedAt DateTime?
  isDeleted Boolean   @default(false)
  
  @@index([deletedAt], name: "idx_user_deleted")
}
```

### Monetary Values
Store monetary values as integers (in cents/smallest unit):
```prisma
model CoinPackage {
  id            String @id
  priceInCents  Int    // Store as 29900 for 299.00 THB
  coins         Int
  bonusCoins    Int    @default(0)
}
```

### JSON Fields
Use descriptive names for JSON fields:
```prisma
model Episode {
  id       String   @id
  images   String[] // Array of image URLs
  metadata Json?    // Optional metadata object
  settings Json     @default("{}")
}
```

## Prisma Schema Organization

### Order of Model Properties
1. ID fields
2. Scalar fields (strings, numbers, booleans)
3. DateTime fields
4. Relation fields
5. Indexes and constraints

```prisma
model Episode {
  // 1. ID
  id String @id @default(cuid())
  
  // 2. Scalars
  title         String
  episodeNumber Int
  content       String?
  images        String[]
  price         Decimal? @default(0)
  viewCount     BigInt   @default(0)
  likes         Int      @default(0)
  
  // 3. DateTimes
  publishedAt DateTime?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  
  // 4. Relations
  toonId   String
  authorId String
  toon     Toon @relation(fields: [toonId], references: [id], onDelete: Cascade)
  author   User @relation(fields: [authorId], references: [id])
  
  // 5. Indexes
  @@unique([toonId, episodeNumber])
  @@index([toonId])
  @@index([publishedAt])
}
```

## Migration Naming

### File Naming Pattern
```
YYYYMMDDHHMMSS_descriptive_name.sql

Examples:
20240101120000_initial_schema.sql
20240115143000_add_coin_system.sql
20240120090000_add_episode_pricing.sql
```

### Migration Content
```sql
-- Migration: Add coin pricing to episodes
-- Date: 2024-01-20
-- Author: System

ALTER TABLE "Episode" 
ADD COLUMN "price" DECIMAL(10, 2) DEFAULT 0;

CREATE INDEX "idx_episode_price" 
ON "Episode"("price");
```

## Best Practices

### 1. Consistency
Maintain consistent naming throughout the schema.

### 2. Avoid Reserved Words
Don't use SQL reserved words as table or column names.

### 3. Be Descriptive
Use clear, descriptive names that explain the purpose.

### 4. Avoid Abbreviations
```prisma
// Good
model UserProfile {
  firstName String
  lastName  String
}

// Avoid
model UsrProf {
  fName String
  lName String
}
```

### 5. Document Complex Fields
```prisma
model CoinPurchase {
  /// The Stripe session ID for tracking payment
  stripeSessionId String? @unique
  
  /// Total coins including bonus
  totalCoins Int
}
```

### Blog-Specific Audit Examples

#### User Table with Security Audit
```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  avatar    String?
  role      UserRole @default(USER)
  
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
  failedLoginAttempts Int @default(0)
  lockedUntil         DateTime?
  
  // Soft delete with reason
  deletedAt     DateTime?
  deletedReason String?   // "user_request", "violation", "admin_action"
  
  @@index([deletedAt])
  @@index([lastActiveAt])
  @@index([email, deletedAt])
}
```

#### Post Table with Content Audit
```prisma
model Post {
  id          String     @id @default(cuid())
  title       String
  slug        String     @unique
  content     String
  excerpt     String?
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
  author    User @relation("PostAuthor", fields: [createdBy], references: [id])
  editor    User? @relation("PostEditor", fields: [updatedBy], references: [id])
  publisher User? @relation("PostPublisher", fields: [publishedBy], references: [id])
  moderator User? @relation("PostModerator", fields: [moderatedBy], references: [id])
  
  @@index([createdBy])
  @@index([status, publishedAt])
  @@index([deletedAt])
  @@index([slug, deletedAt])
}
```

#### Comment Table with Moderation Audit
```prisma
model Comment {
  id        String        @id @default(cuid())
  content   String
  status    CommentStatus @default(PENDING)
  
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
  postId String
  post   Post @relation(fields: [postId], references: [id])
  author User @relation("CommentAuthor", fields: [createdBy], references: [id])
  
  @@index([postId, status])
  @@index([createdBy])
  @@index([createdIp]) // For spam detection
  @@index([status, createdAt])
}
```

#### Admin Action Log for Governance
```prisma
model AdminActionLog {
  id         String   @id @default(cuid())
  action     String   // "user_ban", "post_delete", "comment_approve"
  targetType String   // "User", "Post", "Comment"
  targetId   String   // ID of affected entity
  reason     String
  details    Json?    // Additional action details
  
  // Full audit trail
  createdAt DateTime @default(now())
  createdBy String   // Admin user ID
  createdIp String?
  sessionId String?
  userAgent String?
  
  // Impact tracking
  severity String?    // "LOW", "MEDIUM", "HIGH", "CRITICAL"
  reversible Boolean @default(true)
  
  // Relations
  admin User @relation("AdminActions", fields: [createdBy], references: [id])
  
  @@index([targetType, targetId])
  @@index([createdBy, createdAt])
  @@index([action, severity])
}
```

#### Security Event Log
```prisma
model SecurityEventLog {
  id          String   @id @default(cuid())
  eventType   String   // "failed_login", "suspicious_activity", "account_locked"
  severity    String   // "LOW", "MEDIUM", "HIGH", "CRITICAL"
  description String
  metadata    Json?    // Additional event data
  
  // Event context
  createdAt DateTime @default(now())
  userId    String?
  ipAddress String?
  userAgent String?
  
  // Investigation tracking
  investigated   Boolean   @default(false)
  investigatedBy String?
  investigatedAt DateTime?
  resolution     String?   // "false_positive", "resolved", "ongoing"
  
  // Relations
  user         User? @relation("SecurityEvents", fields: [userId], references: [id])
  investigator User? @relation("SecurityInvestigations", fields: [investigatedBy], references: [id])
  
  @@index([eventType, severity])
  @@index([userId, createdAt])
  @@index([ipAddress, createdAt])
  @@index([investigated])
}
```

---

## 🔍 MANDATORY Audit Field Requirements

### ✅ Tables That MUST Have Full Audit Fields:
- [ ] **User** - Enhanced security audit with login tracking
- [ ] **Post** - Content lifecycle and moderation audit
- [ ] **Comment** - Moderation and spam prevention audit
- [ ] **AdminActionLog** - Complete governance trail
- [ ] **SecurityEventLog** - Security incident tracking

### 🛡️ Security-Critical Audit Fields:
- [ ] **IP Tracking**: createdIp, lastLoginIp for security analysis
- [ ] **Session Tracking**: sessionId for concurrent session management
- [ ] **User Agent**: Browser/app identification for security
- [ ] **Failure Tracking**: failedLoginAttempts, lockedUntil for brute force protection
- [ ] **Soft Delete**: deletedAt, deletedBy, deletedReason for data retention

### 📊 Analytics & Performance Audit Fields:
- [ ] **View Tracking**: viewCount, lastViewedAt for analytics
- [ ] **Content Metrics**: revisionCount, flagCount for content quality
- [ ] **Moderation Stats**: approvedBy, rejectedBy for moderation oversight

### ⚠️ Critical Reminders:
- **Never hard delete** user-generated content - always use soft deletes
- **Always track WHO** made changes with createdBy/updatedBy/deletedBy
- **Always track WHEN** with proper timestamps
- **Always track WHY** with reason fields for deletions/bans
- **Always index** audit fields used for queries and reports

**REMEMBER**: Proper audit trails are essential for debugging, security analysis, compliance, and user trust\!
