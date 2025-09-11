import { PrismaClient, Role, PostStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create admin user with default credentials
  const adminPassword = await bcrypt.hash('P@$w0rd', 12);
  
  const adminUser = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@example.com',
      name: 'Administrator',
      role: Role.ADMIN,
      password: adminPassword,
      isFirstLogin: true,
      bio: 'System Administrator',
    },
  });

  console.log(`✅ Admin user created: ${adminUser.username}`);

  // Create sample categories
  const categories = [
    {
      name: 'Technology',
      slug: 'technology',
      description: 'Latest trends and insights in technology',
    },
    {
      name: 'Programming',
      slug: 'programming',
      description: 'Coding tutorials and best practices',
    },
    {
      name: 'Web Development',
      slug: 'web-development',
      description: 'Frontend and backend development topics',
    },
    {
      name: 'Design',
      slug: 'design',
      description: 'UI/UX and graphic design insights',
    },
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
  }

  console.log('✅ Categories created');

  // Create sample tags
  const tags = [
    { name: 'Next.js', slug: 'nextjs' },
    { name: 'React', slug: 'react' },
    { name: 'TypeScript', slug: 'typescript' },
    { name: 'JavaScript', slug: 'javascript' },
    { name: 'CSS', slug: 'css' },
    { name: 'Node.js', slug: 'nodejs' },
    { name: 'Database', slug: 'database' },
    { name: 'API', slug: 'api' },
  ];

  for (const tag of tags) {
    await prisma.tag.upsert({
      where: { slug: tag.slug },
      update: {},
      create: tag,
    });
  }

  console.log('✅ Tags created');

  // Create sample writer user
  const writerPassword = await bcrypt.hash('Writer123!', 12);
  const writerUser = await prisma.user.upsert({
    where: { username: 'writer' },
    update: {},
    create: {
      username: 'writer',
      email: 'writer@example.com',
      name: 'Content Writer',
      role: Role.WRITER,
      password: writerPassword,
      isFirstLogin: false,
      bio: 'Passionate about sharing knowledge through writing',
    },
  });

  console.log(`✅ Writer user created: ${writerUser.username}`);

  // Create sample reader user
  const readerPassword = await bcrypt.hash('Reader123!', 12);
  const readerUser = await prisma.user.upsert({
    where: { username: 'reader' },
    update: {},
    create: {
      username: 'reader',
      email: 'reader@example.com',
      name: 'Blog Reader',
      role: Role.READER,
      password: readerPassword,
      isFirstLogin: false,
      bio: 'Love reading and learning new things',
    },
  });

  console.log(`✅ Reader user created: ${readerUser.username}`);

  // Create sample blog post
  const techCategory = await prisma.category.findUnique({
    where: { slug: 'technology' },
  });

  const reactTag = await prisma.tag.findUnique({
    where: { slug: 'react' },
  });

  const nextjsTag = await prisma.tag.findUnique({
    where: { slug: 'nextjs' },
  });

  if (techCategory && reactTag && nextjsTag) {
    const samplePost = await prisma.post.create({
      data: {
        title: 'Getting Started with Next.js 15',
        slug: 'getting-started-with-nextjs-15',
        content: `# Getting Started with Next.js 15

Next.js 15 brings exciting new features and improvements to the React ecosystem. In this post, we'll explore the key features and how to get started.

## What's New in Next.js 15

- **Turbopack**: Faster development builds
- **Improved App Router**: Better performance and developer experience
- **Enhanced Image Optimization**: Better loading and performance
- **React 19 Support**: Latest React features

## Getting Started

To create a new Next.js 15 project:

\`\`\`bash
npx create-next-app@latest my-app
cd my-app
npm run dev
\`\`\`

This will set up a new Next.js project with all the latest features and best practices.

## Key Features

### App Router
The App Router provides a new way to organize your application with better performance and developer experience.

### Turbopack
Turbopack is the new bundler for Next.js, providing faster builds and hot reloads.

### Server Components
Server Components allow you to render components on the server, reducing client-side JavaScript.

## Conclusion

Next.js 15 is a significant upgrade that brings performance improvements and new features. Start exploring these features in your next project!`,
        excerpt: 'Discover the new features and improvements in Next.js 15, including Turbopack, enhanced App Router, and React 19 support.',
        status: PostStatus.PUBLISHED,
        publishedAt: new Date(),
        categoryId: techCategory.id,
        authorId: writerUser.id,
        metaTitle: 'Getting Started with Next.js 15 - Complete Guide',
        metaDescription: 'Learn about Next.js 15 new features including Turbopack, improved App Router, and React 19 support with practical examples.',
        tags: {
          create: [
            { tagId: reactTag.id },
            { tagId: nextjsTag.id },
          ],
        },
      },
    });

    console.log(`✅ Sample post created: ${samplePost.title}`);
  }

  console.log('🎉 Database seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });