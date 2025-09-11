#!/usr/bin/env tsx

import { writeFileSync } from 'fs';
import { join } from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface RSSItem {
  title: string;
  description: string;
  link: string;
  guid: string;
  pubDate: string;
  author: string;
  category?: string;
}

function generateRSSFeed(items: RSSItem[], config: {
  title: string;
  description: string;
  link: string;
  language?: string;
  copyright?: string;
  managingEditor?: string;
  webMaster?: string;
}) {
  const {
    title,
    description,
    link,
    language = 'en-us',
    copyright = '',
    managingEditor = '',
    webMaster = '',
  } = config;

  const buildDate = new Date().toUTCString();

  const itemsXml = items.map(item => `
    <item>
      <title><![CDATA[${item.title}]]></title>
      <description><![CDATA[${item.description}]]></description>
      <link>${item.link}</link>
      <guid isPermaLink="true">${item.guid}</guid>
      <pubDate>${item.pubDate}</pubDate>
      <author><![CDATA[${item.author}]]></author>
      ${item.category ? `<category><![CDATA[${item.category}]]></category>` : ''}
    </item>
  `).join('');

  return `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title><![CDATA[${title}]]></title>
    <description><![CDATA[${description}]]></description>
    <link>${link}</link>
    <language>${language}</language>
    <copyright><![CDATA[${copyright}]]></copyright>
    <managingEditor><![CDATA[${managingEditor}]]></managingEditor>
    <webMaster><![CDATA[${webMaster}]]></webMaster>
    <lastBuildDate>${buildDate}</lastBuildDate>
    <atom:link href="${link}/rss.xml" rel="self" type="application/rss+xml"/>
    ${itemsXml}
  </channel>
</rss>`;
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function truncateText(text: string, maxLength: number = 300): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).replace(/\s+\S*$/, '') + '...';
}

async function generateRSS() {
  try {
    console.log('🚀 Generating RSS feed...');

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'Sample Blog';

    // Fetch published posts
    const posts = await prisma.post.findMany({
      where: {
        status: 'PUBLISHED',
        deletedAt: null,
      },
      take: 50, // Latest 50 posts
      orderBy: {
        publishedAt: 'desc',
      },
      include: {
        author: {
          select: {
            name: true,
            username: true,
            email: true,
          },
        },
        category: {
          select: {
            name: true,
          },
        },
      },
    });

    // Convert posts to RSS items
    const rssItems: RSSItem[] = posts
      .filter(post => post.publishedAt)
      .map(post => {
        const description = post.excerpt 
          ? truncateText(stripHtml(post.excerpt))
          : truncateText(stripHtml(post.content));

        return {
          title: post.title,
          description,
          link: `${siteUrl}/blog/${post.slug}`,
          guid: `${siteUrl}/blog/${post.slug}`,
          pubDate: new Date(post.publishedAt!).toUTCString(),
          author: `${post.author.email || ''} (${post.author.name || post.author.username})`,
          category: post.category?.name,
        };
      });

    // Generate RSS XML
    const rssXml = generateRSSFeed(rssItems, {
      title: siteName,
      description: 'Latest articles and insights from our blog',
      link: siteUrl,
      language: 'en-us',
      copyright: `© ${new Date().getFullYear()} ${siteName}`,
      managingEditor: 'editor@sampleblog.com',
      webMaster: 'webmaster@sampleblog.com',
    });

    // Write RSS file
    const rssPath = join(process.cwd(), 'public', 'rss.xml');
    writeFileSync(rssPath, rssXml, 'utf8');

    // Generate JSON feed as well
    const jsonFeed = {
      version: 'https://jsonfeed.org/version/1',
      title: siteName,
      description: 'Latest articles and insights from our blog',
      home_page_url: siteUrl,
      feed_url: `${siteUrl}/feed.json`,
      language: 'en',
      items: rssItems.map(item => ({
        id: item.guid,
        url: item.link,
        title: item.title,
        content_html: item.description,
        date_published: new Date(item.pubDate).toISOString(),
        author: {
          name: item.author.replace(/.*\(|\)/g, ''),
        },
        tags: item.category ? [item.category] : [],
      })),
    };

    const jsonPath = join(process.cwd(), 'public', 'feed.json');
    writeFileSync(jsonPath, JSON.stringify(jsonFeed, null, 2), 'utf8');

    console.log(`✅ RSS feed generated with ${rssItems.length} items`);
    console.log(`📄 XML RSS: ${rssPath}`);
    console.log(`📄 JSON Feed: ${jsonPath}`);

  } catch (error) {
    console.error('❌ Error generating RSS feed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script if called directly
if (require.main === module) {
  generateRSS();
}

export { generateRSS };