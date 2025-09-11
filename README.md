# Sample Blog - Modern Blog Platform

A comprehensive blog platform built with Next.js 15+ featuring authentication, role-based access control, rich content management, and beautiful responsive design.

## 🚀 Features

### Core Functionality
- **Three User Roles**: Reader, Writer, and Admin with appropriate permissions
- **Rich Blog Management**: Complete CRUD operations for blog posts
- **Advanced Text Editor**: Rich text editing with formatting and image support
- **User Management**: Full user account management and profile system
- **Authentication & Security**: Secure login with forced password change for new users

### Design & User Experience  
- **Theme Support**: Beautiful light/dark mode with system preference detection
- **Responsive Design**: Works perfectly on all devices and screen sizes
- **Green Primary Color**: Uses #07DA65 as the main brand color
- **Modern UI**: Clean, minimalist design with smooth animations

### Technical Features
- **Auto-save Drafts**: Automatic saving of work in progress
- **Search & Filtering**: Advanced search and filtering capabilities
- **Pagination**: Efficient content pagination
- **Statistics Dashboard**: Analytics for writers and administrators
- **Confirmation Dialogs**: User-friendly confirmations for important actions

## 🛠️ Tech Stack

- **Framework**: Next.js 15.5+ with App Router and Turbopack
- **Runtime**: React 19.1+
- **Language**: TypeScript 5+
- **Database**: PostgreSQL with Prisma ORM 6.13+
- **Authentication**: NextAuth.js 5.0+ (Auth.js)
- **Styling**: Tailwind CSS 4.0+ with CSS Variables
- **Rich Text**: TipTap editor with extensions
- **State Management**: React hooks and context
- **Form Handling**: React Hook Form with Zod validation
- **Notifications**: React Hot Toast

## 📋 Prerequisites

- Node.js 18.0.0 or higher
- PostgreSQL database
- npm or yarn package manager

## 🎯 Quick Start

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd sample-blog-post
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env.local
   ```
   
   Update `.env.local` with your database URL and secrets:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/blog_db"
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key-here"
   ```

3. **Database Setup**
   ```bash
   npm run db:push
   npm run db:seed
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

   Visit `http://localhost:3000` to see your blog!

## 👥 Demo Accounts

The application comes with pre-configured demo accounts:

### Admin Account
- **Username**: `admin`  
- **Password**: `P@$w0rd`
- **Permissions**: Full system access, user management, all posts

### Writer Account  
- **Username**: `writer`
- **Password**: `Writer123!`
- **Permissions**: Create/edit own posts, dashboard access

### Reader Account
- **Username**: `reader`
- **Password**: `Reader123!`  
- **Permissions**: Read posts, comment, view profiles

> **Note**: The admin account will require a password change on first login for security.

## 🔐 User Roles & Permissions

### Reader
- ✅ Read published blog posts
- ✅ Search and filter content
- ✅ View author profiles
- ✅ Comment on posts
- ❌ Cannot create or edit content

### Writer  
- ✅ All Reader permissions
- ✅ Create and edit own blog posts
- ✅ Upload images for posts
- ✅ Save drafts and publish
- ✅ View personal dashboard
- ❌ Cannot manage other users

### Admin
- ✅ All Writer permissions  
- ✅ Manage all users and posts
- ✅ Change user roles
- ✅ Access admin dashboard
- ✅ Delete any content
- ✅ System-wide statistics

## 📊 Available Scripts

```bash
npm run dev          # Development server with Turbopack
npm run build        # Production build
npm run start        # Production server
npm run lint         # Run ESLint
npm run type-check   # TypeScript checking

# Database commands
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:migrate   # Create migration
npm run db:studio    # Open Prisma Studio
npm run db:seed      # Seed database with demo data
```

## 🗂️ Project Structure

```
src/
├── app/                    # Next.js app router
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── blog/              # Blog pages
│   └── dashboard/         # Dashboard pages
│
├── features/              # Feature-based modules
│   ├── auth/              # Authentication logic
│   ├── blog/              # Blog functionality  
│   ├── user/              # User management
│   └── layout/            # Layout components
│
├── shared/                # Shared resources
│   ├── components/        # Reusable UI components
│   ├── types/             # TypeScript definitions
│   ├── utils/             # Utility functions
│   └── providers/         # React providers
│
└── styles/                # Global styles
```

## 🔒 Security Features

- **Password Policy**: Enforced strong passwords with complexity requirements
- **Role-Based Access**: Granular permissions based on user roles
- **Session Management**: Secure session handling with JWT
- **Input Validation**: Server-side validation for all inputs
- **CSRF Protection**: Built-in CSRF protection
- **SQL Injection Prevention**: Prisma ORM prevents SQL injection

## 🎨 Customization

### Changing the Primary Color
The primary color (#07DA65) is defined in:
- `tailwind.config.ts` - Tailwind color palette
- `src/app/globals.css` - CSS custom properties

### Adding New User Roles
1. Update `prisma/schema.prisma` enum
2. Run `npm run db:migrate`
3. Update middleware role checks
4. Modify UI components as needed

## 📈 Performance Features

- **Static Generation**: ISR for blog posts
- **Image Optimization**: Next.js Image component
- **Lazy Loading**: Components and images load on demand
- **Bundle Optimization**: Tree shaking and code splitting
- **Turbopack**: Faster development builds

## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Verify connection string in .env.local
# Ensure database exists and user has permissions
```

### Build Errors
```bash
# Clear Next.js cache
rm -rf .next

# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Authentication Issues  
```bash
# Verify NEXTAUTH_SECRET is set
# Check NEXTAUTH_URL matches your domain
# Ensure database schema is up to date
npm run db:push
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Prisma team for the excellent ORM
- Tailwind CSS for the utility-first CSS framework
- NextAuth.js for authentication
- All other open source contributors