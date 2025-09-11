# Cursor Rules Documentation

This directory contains comprehensive development standards and guidelines for the Sample Blog Post project.

## 📋 Documentation Index

### Core Standards
1. **[Project Overview](./project-overview.md)** - Project structure, tech stack, environment setup, and quick start guide
2. **[Architecture Patterns](./architecture-patterns.md)** - Design patterns, architectural decisions, and code organization strategies
3. **[TypeScript Standards](./typescript-standards.md)** - TypeScript conventions, naming rules, and coding standards
4. **[API Conventions](./api-conventions.md)** - RESTful API patterns, security requirements, and response formats
5. **[Database Rules](./database-rules.md)** - Database naming conventions, audit requirements, and safety rules
6. **[Security Guidelines](./security-guidelines.md)** - OWASP Top 10 compliance, security practices, and implementation guides
7. **[Performance Guide](./performance-guide.md)** - Performance optimization strategies and Core Web Vitals targets
8. **[Styling Standards](./styling-standards.md)** - Tailwind CSS conventions, design system, and component styling

## 🎯 Key Principles

### 1. Security First
- OWASP Top 10 compliance
- Mandatory input validation and sanitization
- Comprehensive audit logging
- Rate limiting and authentication on all endpoints

### 2. Performance Optimized  
- Core Web Vitals targets (LCP < 2.5s, FID < 100ms, CLS < 0.1)
- Image optimization with Next.js Image component
- Database query optimization with proper indexing
- Caching strategies for API responses

### 3. Type Safety
- TypeScript strict mode always enabled
- No `any` types unless absolutely necessary
- Explicit return types for all functions
- Comprehensive interface definitions

### 4. Accessibility & UX
- WCAG AA compliance
- Keyboard navigation support
- Screen reader friendly components
- Responsive design with mobile-first approach

### 5. Maintainable Architecture
- Feature-based code organization
- Consistent naming conventions
- Comprehensive documentation
- Error boundaries and graceful error handling

## 🚨 Critical Safety Rules

### Database Operations
**NEVER use these DANGEROUS commands:**
```bash
npx prisma db push --force-reset  # ❌ DANGEROUS - Destroys data
npx prisma migrate reset          # ❌ DANGEROUS - Destroys data  
npx prisma db seed --force        # ❌ DANGEROUS - Can corrupt data
```

**SAFE commands only:**
```bash
npx prisma migrate dev            # ✅ Safe for development
npx prisma migrate deploy         # ✅ Safe for production
npx prisma db push               # ✅ Safe without reset flags
npx prisma generate              # ✅ Always safe
```

### Mandatory Requirements
- **Audit Fields**: All models must have createdAt, updatedAt, createdBy, updatedBy
- **Soft Deletes**: Use deletedAt, deletedBy, deletedReason instead of hard deletes
- **Input Validation**: All API endpoints must validate input with Zod schemas
- **Rate Limiting**: All endpoints must implement appropriate rate limits
- **Security Logging**: All security events must be logged with proper context

## 🛠️ Development Workflow

### 1. Before Starting Development
- [ ] Read the relevant documentation files
- [ ] Understand the architecture patterns being used
- [ ] Review security guidelines for your feature
- [ ] Check performance requirements

### 2. During Development
- [ ] Follow TypeScript standards and naming conventions
- [ ] Implement proper error handling and boundaries
- [ ] Add comprehensive input validation
- [ ] Include audit fields in database models
- [ ] Write accessible and responsive UI components

### 3. Before Deployment
- [ ] Run security audit (`npm run audit`)
- [ ] Check TypeScript compilation (`npm run type-check`)
- [ ] Verify performance targets are met
- [ ] Test accessibility features
- [ ] Review database migrations for safety

## 📚 Quick References

### Component Template
```typescript
'use client'; // Only if needed

// Organized imports: React → Third-party → Internal → Relative
import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { Button } from '@/shared/components/ui/Button';

interface ComponentProps {
  title: string;
  onClose: () => void;
}

export default function ComponentName({ title, onClose }: ComponentProps) {
  // Hooks, effects, handlers, then render
  return (
    <div className="bg-white dark:bg-gray-900">
      {/* Proper JSX with Tailwind classes */}
    </div>
  );
}
```

### API Route Template
```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';

const querySchema = z.object({
  page: z.coerce.number().min(1).max(10000).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

export async function GET(request: NextRequest) {
  // 1. Authentication
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }
  
  // 2. Input validation
  const { searchParams } = request.nextUrl;
  const { page, limit } = querySchema.parse(Object.fromEntries(searchParams));
  
  // 3. Database query with proper selection
  const data = await prisma.model.findMany({
    select: { /* specific fields only */ },
    skip: (page - 1) * limit,
    take: limit,
  });
  
  // 4. Return formatted response
  return NextResponse.json({ data, pagination: { page, limit } });
}
```

### Database Model Template
```prisma
model ExampleModel {
  id String @id @default(cuid())
  
  // Business fields
  name    String
  content String?
  
  // Mandatory audit fields
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  createdBy String?
  updatedBy String?
  
  // Soft delete fields
  deletedAt DateTime?
  deletedBy String?
  
  // Relations with audit
  creator User? @relation("ExampleCreatedBy", fields: [createdBy], references: [id])
  updater User? @relation("ExampleUpdatedBy", fields: [updatedBy], references: [id])
  deleter User? @relation("ExampleDeletedBy", fields: [deletedBy], references: [id])
  
  // Proper indexing
  @@index([createdBy])
  @@index([deletedAt])
}
```

## 🔗 External Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [OWASP Top 10](https://owasp.org/Top10/)
- [Web Content Accessibility Guidelines (WCAG)](https://www.w3.org/WAI/WCAG21/quickref/)
- [Core Web Vitals](https://web.dev/vitals/)

---

**Remember**: These standards exist to ensure we build a secure, performant, and maintainable blog platform. When in doubt, refer to the detailed documentation files or ask for clarification.
