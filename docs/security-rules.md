# Security Rules - Sample Blog Post
*Aligned with OWASP Top 10 2021*

## Overview
This document outlines security best practices following the OWASP Top 10 security risks for web applications. Each section addresses specific vulnerabilities and provides implementation guidelines for the blog platform.

---

## A01:2021 – Broken Access Control

### Authentication Requirements
```typescript
// Always verify authentication in API routes
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user) {
    return NextResponse.json(
      { error: 'Authentication required' },
      { status: 401 }
    );
  }
}
```

### Authorization Checks
```typescript
// Verify resource ownership before allowing operations
const post = await prisma.post.findUnique({
  where: { id: postId },
  include: { author: true }
});

if (!post) {
  return NextResponse.json({ error: 'Post not found' }, { status: 404 });
}

if (post.author.id !== session.user.id) {
  return NextResponse.json({ error: 'Access denied' }, { status: 403 });
}
```

### Role-Based Access Control (RBAC)
```typescript
// Check user permissions for admin actions
const hasAdminRole = await prisma.user.findFirst({
  where: { 
    id: session.user.id,
    role: { in: ['ADMIN', 'MODERATOR'] }
  }
});

if (!hasAdminRole && action.requiresAdmin) {
  return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
}
```

### Prevent Direct Object References
```typescript
// Use UUIDs instead of sequential IDs in URLs
// Good: /api/posts/cuid-abc123xyz
// Bad: /api/posts/1, /api/posts/2

// Validate user can access specific resource
const userPost = await prisma.post.findFirst({
  where: {
    id: postId,
    OR: [
      { authorId: session.user.id },
      { status: 'PUBLISHED' },
      { 
        collaborators: {
          some: { userId: session.user.id }
        }
      }
    ]
  }
});
```

---

## A02:2021 – Cryptographic Failures

### Secure Password Storage
```typescript
// Use bcrypt for password hashing (if not using OAuth)
import bcrypt from 'bcryptjs';

const hashPassword = async (password: string) => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

const verifyPassword = async (password: string, hash: string) => {
  return await bcrypt.compare(password, hash);
};
```

### Environment Variable Security
```bash
# .env.local - Never commit to version control
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="long-random-string-min-32-chars"
NEXTAUTH_URL="https://yourdomain.com"

# Use different keys per environment
ENCRYPTION_KEY_DEV="dev-key-32-chars"
ENCRYPTION_KEY_PROD="prod-key-32-chars"
```

### Sensitive Data Encryption
```typescript
// Encrypt sensitive user data at rest
import crypto from 'crypto';

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY!;
const ALGORITHM = 'aes-256-gcm';

export const encrypt = (text: string): string => {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipher(ALGORITHM, ENCRYPTION_KEY);
  cipher.setAAD(Buffer.from('additional-data'));
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  return iv.toString('hex') + ':' + authTag.toString('hex') + ':' + encrypted;
};
```

### HTTPS Enforcement
```typescript
// middleware.ts - Force HTTPS in production
export function middleware(request: NextRequest) {
  if (process.env.NODE_ENV === 'production' && 
      request.headers.get('x-forwarded-proto') !== 'https') {
    return NextResponse.redirect(
      `https://${request.headers.get('host')}${request.nextUrl.pathname}`
    );
  }
}
```

---

## A03:2021 – Injection

### SQL Injection Prevention
```typescript
// Always use Prisma's parameterized queries
// SECURE - Prisma handles parameterization
const posts = await prisma.post.findMany({
  where: {
    title: { contains: searchTerm },
    status: 'PUBLISHED'
  }
});

// NEVER use raw SQL with user input
// DANGEROUS - Vulnerable to SQL injection
// const query = `SELECT * FROM posts WHERE title LIKE '%${userInput}%'`;
```

### NoSQL Injection Prevention
```typescript
// Validate and sanitize MongoDB-style queries
const validateMongoQuery = (query: any) => {
  // Prevent NoSQL injection operators
  const dangerousOperators = ['$where', '$regex', '$eval', '$expr'];
  
  const containsDangerousOp = (obj: any): boolean => {
    if (typeof obj === 'object' && obj !== null) {
      for (const key in obj) {
        if (dangerousOperators.includes(key) || containsDangerousOp(obj[key])) {
          return true;
        }
      }
    }
    return false;
  };
  
  return !containsDangerousOp(query);
};
```

### Command Injection Prevention
```typescript
// Never execute user input as shell commands
// DANGEROUS
// const result = exec(`ls ${userProvidedPath}`);

// SAFE - Use libraries with safe APIs
import path from 'path';
import fs from 'fs/promises';

const readSafeFile = async (filename: string) => {
  // Validate filename
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
    throw new Error('Invalid filename');
  }
  
  const safePath = path.join(process.cwd(), 'safe-directory', filename);
  return await fs.readFile(safePath, 'utf8');
};
```

---

## A04:2021 – Insecure Design

### Secure Authentication Flow
```typescript
// Implement secure password reset with tokens
export const initiatePasswordReset = async (email: string) => {
  const user = await prisma.user.findUnique({ where: { email } });
  
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    
    await prisma.passwordResetToken.create({
      data: {
        token: await bcrypt.hash(token, 10),
        userId: user.id,
        expires
      }
    });
    
    // Send email with plain token (not hashed)
    await sendPasswordResetEmail(email, token);
  }
  
  // Always return success to prevent email enumeration
  return { success: true };
};
```

### Rate Limiting Strategy
```typescript
// Implement progressive rate limiting
const rateLimitConfig = {
  login: { windowMs: 15 * 60 * 1000, max: 5 },     // 5 attempts per 15min
  register: { windowMs: 60 * 60 * 1000, max: 3 },  // 3 attempts per hour
  api: { windowMs: 15 * 60 * 1000, max: 100 },     // 100 requests per 15min
  password_reset: { windowMs: 60 * 60 * 1000, max: 3 } // 3 per hour
};

// Implement account lockout after failed attempts
const handleFailedLogin = async (userId: string) => {
  const user = await prisma.user.update({
    where: { id: userId },
    data: { failedLoginAttempts: { increment: 1 } }
  });
  
  if (user.failedLoginAttempts >= 5) {
    await prisma.user.update({
      where: { id: userId },
      data: { 
        lockedUntil: new Date(Date.now() + 30 * 60 * 1000) // 30min lockout
      }
    });
  }
};
```

---

## A05:2021 – Security Misconfiguration

### Security Headers
```typescript
// next.config.js - Comprehensive security headers
const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' https://vercel.live",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https: blob:",
      "connect-src 'self' https://api.github.com",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'"
    ].join('; ')
  },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }
];
```

### Environment Configuration
```typescript
// Validate required environment variables at startup
const requiredEnvVars = [
  'DATABASE_URL',
  'NEXTAUTH_SECRET',
  'NEXTAUTH_URL'
];

export const validateEnvironment = () => {
  const missing = requiredEnvVars.filter(name => !process.env[name]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
  
  // Validate sensitive data isn't in client bundle
  if (typeof window !== 'undefined') {
    const clientVars = Object.keys(process.env).filter(key => 
      key.startsWith('NEXT_PUBLIC_')
    );
    
    const sensitivePatterns = [/secret/i, /key/i, /token/i, /password/i];
    const dangerous = clientVars.filter(key =>
      sensitivePatterns.some(pattern => pattern.test(key))
    );
    
    if (dangerous.length > 0) {
      console.warn('Potentially sensitive environment variables exposed to client:', dangerous);
    }
  }
};
```

### Default Security Settings
```typescript
// Set secure defaults for all configurations
export const securityDefaults = {
  session: {
    strategy: 'jwt' as const,
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 24 * 60 * 60,   // 24 hours
  },
  cookies: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax' as const,
  },
  database: {
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  }
};
```

---

## A06:2021 – Vulnerable and Outdated Components

### Dependency Management
```json
// package.json - Use exact versions for security-critical packages
{
  "dependencies": {
    "next": "15.1.0",
    "react": "19.0.0",
    "next-auth": "5.0.0-beta.25",
    "@prisma/client": "6.13.0"
  },
  "scripts": {
    "audit": "npm audit --audit-level high",
    "audit-fix": "npm audit fix",
    "security-check": "npm audit && npm outdated"
  }
}
```

### Automated Security Scanning
```yaml
# .github/workflows/security.yml
name: Security Scan
on: [push, pull_request]

jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm audit --audit-level high
      - run: npx @snyk/cli test
```

### Regular Updates Strategy
```bash
# Weekly dependency update check
npm outdated
npm update
npm audit fix

# Check for known vulnerabilities
npx audit-ci --config audit-ci.json
```

---

## A07:2021 – Identification and Authentication Failures

### Strong Authentication
```typescript
// NextAuth.js configuration with security best practices
export const authOptions: AuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    })
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  jwt: {
    secret: process.env.NEXTAUTH_SECRET,
    encode: async ({ secret, token }) => {
      const jwtClaims = {
        ...token,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60), // 24 hours
      };
      return jwt.sign(jwtClaims, secret, { algorithm: 'HS256' });
    }
  },
  callbacks: {
    async session({ session, token }) {
      // Add additional security checks
      if (token.lastActivity && 
          Date.now() - (token.lastActivity as number) > 24 * 60 * 60 * 1000) {
        throw new Error('Session expired due to inactivity');
      }
      
      return {
        ...session,
        user: {
          ...session.user,
          id: token.sub,
          role: token.role
        }
      };
    }
  }
};
```

### Session Management
```typescript
// Implement secure session handling
export const sessionSecurity = {
  // Rotate session tokens
  rotateToken: async (token: string) => {
    const decoded = jwt.decode(token) as any;
    if (Date.now() - decoded.iat * 1000 > 24 * 60 * 60 * 1000) {
      // Force re-authentication after 24 hours
      throw new Error('Session requires renewal');
    }
  },
  
  // Detect concurrent sessions
  checkConcurrentSessions: async (userId: string, currentToken: string) => {
    const activeSessions = await redis.smembers(`user:${userId}:sessions`);
    if (activeSessions.length > 3) {
      // Limit to 3 concurrent sessions
      await redis.srem(`user:${userId}:sessions`, activeSessions[0]);
    }
    await redis.sadd(`user:${userId}:sessions`, currentToken);
  }
};
```

---

## A08:2021 – Software and Data Integrity Failures

### Input Validation and Sanitization
```typescript
// Comprehensive input validation using Zod
import { z } from 'zod';

const createPostSchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .max(200, 'Title too long')
    .regex(/^[a-zA-Z0-9\s\-_.,!?()]+$/, 'Invalid characters in title'),
  
  content: z.string()
    .min(10, 'Content too short')
    .max(50000, 'Content too long'),
    
  slug: z.string()
    .min(1, 'Slug is required')
    .max(100, 'Slug too long')
    .regex(/^[a-z0-9\-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
    
  tags: z.array(z.string().max(50)).max(10, 'Too many tags'),
  
  categoryId: z.string().uuid('Invalid category ID'),
  
  publishedAt: z.date().optional(),
});

export const validateAndSanitizePost = (input: unknown) => {
  const validated = createPostSchema.parse(input);
  
  // Additional sanitization
  return {
    ...validated,
    title: validator.escape(validated.title),
    content: DOMPurify.sanitize(validated.content, {
      ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'blockquote', 'code', 'pre'],
      ALLOWED_ATTR: []
    }),
  };
};
```

### File Upload Security
```typescript
// Secure file upload handling
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export const validateFileUpload = (file: File): ValidationResult => {
  // Check file type
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { valid: false, error: 'Invalid file type' };
  }
  
  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'File too large' };
  }
  
  // Validate file signature (magic numbers)
  const buffer = await file.arrayBuffer();
  const uint8Array = new Uint8Array(buffer);
  
  const jpegSignature = [0xFF, 0xD8, 0xFF];
  const pngSignature = [0x89, 0x50, 0x4E, 0x47];
  
  const hasValidSignature = 
    jpegSignature.every((byte, i) => uint8Array[i] === byte) ||
    pngSignature.every((byte, i) => uint8Array[i] === byte);
    
  if (!hasValidSignature) {
    return { valid: false, error: 'Invalid file signature' };
  }
  
  return { valid: true };
};
```

### Data Integrity Checks
```typescript
// Implement checksums for critical data
export const dataIntegrity = {
  generateChecksum: (data: string): string => {
    return crypto.createHash('sha256').update(data).digest('hex');
  },
  
  verifyIntegrity: async (postId: string) => {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { content: true, checksum: true, updatedAt: true }
    });
    
    if (!post) return false;
    
    const currentChecksum = dataIntegrity.generateChecksum(post.content);
    return currentChecksum === post.checksum;
  },
  
  updateWithChecksum: async (postId: string, content: string) => {
    const checksum = dataIntegrity.generateChecksum(content);
    
    return await prisma.post.update({
      where: { id: postId },
      data: { 
        content,
        checksum,
        updatedAt: new Date()
      }
    });
  }
};
```

---

## A09:2021 – Security Logging and Monitoring Failures

### Comprehensive Logging
```typescript
// Security event logging
export const securityLogger = {
  logAuthenticationAttempt: (email: string, success: boolean, ip: string) => {
    console.log(JSON.stringify({
      event: 'AUTHENTICATION_ATTEMPT',
      timestamp: new Date().toISOString(),
      email: email,
      success: success,
      ip: ip,
      userAgent: request.headers.get('user-agent')
    }));
  },
  
  logSuspiciousActivity: (userId: string, activity: string, details: any) => {
    console.warn(JSON.stringify({
      event: 'SUSPICIOUS_ACTIVITY',
      timestamp: new Date().toISOString(),
      userId: userId,
      activity: activity,
      details: details,
      severity: 'HIGH'
    }));
  },
  
  logDataAccess: (userId: string, resource: string, action: string) => {
    console.log(JSON.stringify({
      event: 'DATA_ACCESS',
      timestamp: new Date().toISOString(),
      userId: userId,
      resource: resource,
      action: action
    }));
  }
};
```

### Monitoring and Alerting
```typescript
// Implement security monitoring
export const securityMonitoring = {
  detectAnomalies: async (userId: string) => {
    // Check for unusual login patterns
    const recentLogins = await prisma.loginLog.findMany({
      where: {
        userId: userId,
        createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      }
    });
    
    // Multiple countries in short time
    const countries = [...new Set(recentLogins.map(log => log.country))];
    if (countries.length > 2) {
      securityLogger.logSuspiciousActivity(userId, 'MULTIPLE_COUNTRIES', {
        countries: countries,
        timeframe: '24h'
      });
    }
    
    // High frequency requests
    if (recentLogins.length > 10) {
      securityLogger.logSuspiciousActivity(userId, 'HIGH_FREQUENCY_LOGINS', {
        count: recentLogins.length,
        timeframe: '24h'
      });
    }
  },
  
  checkFailedAttempts: async (ip: string) => {
    const attempts = await redis.get(`failed_attempts:${ip}`);
    if (parseInt(attempts || '0') > 10) {
      // Auto-ban IP after 10 failed attempts
      await redis.setex(`banned_ip:${ip}`, 3600, '1'); // 1 hour ban
      
      securityLogger.logSuspiciousActivity('system', 'IP_AUTO_BANNED', {
        ip: ip,
        failedAttempts: attempts
      });
    }
  }
};
```

---

## A10:2021 – Server-Side Request Forgery (SSRF)

### URL Validation
```typescript
// Prevent SSRF attacks in webhook/API calls
export const ssrfProtection = {
  validateUrl: (url: string): boolean => {
    try {
      const parsed = new URL(url);
      
      // Block private IP ranges
      const privateRanges = [
        /^10\./,
        /^172\.(1[6-9]|2\d|3[01])\./,
        /^192\.168\./,
        /^127\./,
        /^169\.254\./,  // Link-local
        /^::1$/,        // IPv6 loopback
        /^fc00:/,       // IPv6 private
        /^fe80:/        // IPv6 link-local
      ];
      
      const isPrivate = privateRanges.some(range => 
        range.test(parsed.hostname)
      );
      
      if (isPrivate) {
        securityLogger.logSuspiciousActivity('system', 'SSRF_ATTEMPT', {
          url: url,
          reason: 'Private IP range'
        });
        return false;
      }
      
      // Only allow HTTP/HTTPS
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        return false;
      }
      
      // Block metadata services
      const blockedHosts = [
        '169.254.169.254',  // AWS metadata
        'metadata.google.internal',
        '100.100.100.200'   // Alibaba metadata
      ];
      
      if (blockedHosts.includes(parsed.hostname)) {
        securityLogger.logSuspiciousActivity('system', 'SSRF_ATTEMPT', {
          url: url,
          reason: 'Metadata service access'
        });
        return false;
      }
      
      return true;
    } catch {
      return false;
    }
  },
  
  safeFetch: async (url: string, options: RequestInit = {}) => {
    if (!ssrfProtection.validateUrl(url)) {
      throw new Error('Invalid or unsafe URL');
    }
    
    // Set timeout to prevent hanging requests
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        // Limit redirects
        redirect: 'manual'
      });
      
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }
};
```

---

## Security Implementation Checklist

### Pre-deployment Security Audit
- [ ] **A01 - Access Control**
  - [ ] Authentication required on all protected routes
  - [ ] Authorization checks implemented for resource access
  - [ ] Role-based permissions configured
  - [ ] Direct object reference protection active

- [ ] **A02 - Cryptographic Failures**
  - [ ] HTTPS enforced in production
  - [ ] Strong password hashing implemented
  - [ ] Sensitive data encrypted at rest
  - [ ] Secure random number generation used

- [ ] **A03 - Injection**
  - [ ] Parameterized queries used exclusively
  - [ ] Input validation on all endpoints
  - [ ] Output encoding implemented
  - [ ] Command injection prevention active

- [ ] **A04 - Insecure Design**
  - [ ] Threat modeling completed
  - [ ] Security controls integrated into design
  - [ ] Rate limiting implemented
  - [ ] Account lockout mechanisms active

- [ ] **A05 - Security Misconfiguration**
  - [ ] Security headers configured
  - [ ] Default credentials changed
  - [ ] Unnecessary features disabled
  - [ ] Error messages sanitized

- [ ] **A06 - Vulnerable Components**
  - [ ] Dependencies up to date
  - [ ] Security scanning automated
  - [ ] Vulnerability monitoring active
  - [ ] Update process documented

- [ ] **A07 - Authentication Failures**
  - [ ] Strong authentication mechanisms
  - [ ] Session management secure
  - [ ] Password policies enforced
  - [ ] Multi-factor authentication considered

- [ ] **A08 - Data Integrity**
  - [ ] Input validation comprehensive
  - [ ] File upload restrictions active
  - [ ] Data integrity checks implemented
  - [ ] Checksums for critical data

- [ ] **A09 - Logging Failures**
  - [ ] Security events logged
  - [ ] Log monitoring configured
  - [ ] Incident response procedures documented
  - [ ] Log retention policies active

- [ ] **A10 - SSRF**
  - [ ] URL validation implemented
  - [ ] Network access restrictions active
  - [ ] Metadata service blocking enabled
  - [ ] Request timeout limits set

### Ongoing Security Maintenance
1. **Daily**: Monitor security logs and alerts
2. **Weekly**: Review failed authentication attempts
3. **Monthly**: Update dependencies and security patches  
4. **Quarterly**: Conduct penetration testing
5. **Annually**: Complete full security audit

### Incident Response
1. **Preparation**: Document response procedures
2. **Detection**: Automated monitoring and alerting
3. **Containment**: Immediate threat isolation
4. **Eradication**: Remove security threats
5. **Recovery**: Restore normal operations
6. **Lessons Learned**: Update security measures

---

## Additional Resources

- [OWASP Top 10 2021](https://owasp.org/Top10/)
- [OWASP Application Security Verification Standard](https://owasp.org/www-project-application-security-verification-standard/)
- [Next.js Security Best Practices](https://nextjs.org/docs/advanced-features/security-headers)
- [Prisma Security Guidelines](https://www.prisma.io/docs/guides/performance-and-optimization/connection-management)