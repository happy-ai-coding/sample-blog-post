import type { Metadata } from 'next';

interface SeoConfig {
  title: string;
  description: string;
  keywords?: string[];
  image?: string;
  url?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  section?: string;
  tags?: string[];
}

const defaultConfig = {
  siteName: 'Sample Blog',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  defaultImage: '/images/og-default.jpg',
  twitterHandle: '@sampleblog',
};

export function generateMetadata(config: SeoConfig): Metadata {
  const {
    title,
    description,
    keywords = [],
    image,
    url,
    type = 'website',
    publishedTime,
    modifiedTime,
    authors = [],
    section,
    tags = [],
  } = config;

  const fullTitle = title.includes(defaultConfig.siteName) 
    ? title 
    : `${title} | ${defaultConfig.siteName}`;

  const fullUrl = url ? `${defaultConfig.siteUrl}${url}` : defaultConfig.siteUrl;
  const ogImage = image ? `${defaultConfig.siteUrl}${image}` : `${defaultConfig.siteUrl}${defaultConfig.defaultImage}`;

  const metadata: Metadata = {
    title: fullTitle,
    description,
    keywords: keywords.join(', '),
    authors: authors.map(author => ({ name: author })),
    openGraph: {
      title: fullTitle,
      description,
      url: fullUrl,
      siteName: defaultConfig.siteName,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      type,
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [ogImage],
      creator: defaultConfig.twitterHandle,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };

  // Add article-specific metadata
  if (type === 'article') {
    metadata.openGraph = {
      ...metadata.openGraph,
      type: 'article',
      publishedTime,
      modifiedTime,
      authors: authors,
      section,
      tags,
    };
  }

  return metadata;
}

export function generateJsonLd(config: SeoConfig & { content?: string }) {
  const {
    title,
    description,
    url,
    image,
    publishedTime,
    modifiedTime,
    authors = [],
    content,
  } = config;

  const fullUrl = url ? `${defaultConfig.siteUrl}${url}` : defaultConfig.siteUrl;
  const ogImage = image ? `${defaultConfig.siteUrl}${image}` : `${defaultConfig.siteUrl}${defaultConfig.defaultImage}`;

  if (content) {
    // Article structured data
    return {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: title,
      description,
      image: ogImage,
      url: fullUrl,
      datePublished: publishedTime,
      dateModified: modifiedTime || publishedTime,
      author: authors.map(author => ({
        '@type': 'Person',
        name: author,
      })),
      publisher: {
        '@type': 'Organization',
        name: defaultConfig.siteName,
        logo: {
          '@type': 'ImageObject',
          url: `${defaultConfig.siteUrl}/logo.png`,
        },
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': fullUrl,
      },
    };
  }

  // Website structured data
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: defaultConfig.siteName,
    description,
    url: defaultConfig.siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${defaultConfig.siteUrl}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function generateRobotsTxt(): string {
  return `User-agent: *
Allow: /

Sitemap: ${defaultConfig.siteUrl}/sitemap.xml`;
}

export function generateSitemap(urls: Array<{ url: string; lastModified?: Date; changeFrequency?: string; priority?: number }>): string {
  const urlEntries = urls.map(({ url, lastModified, changeFrequency = 'weekly', priority = 0.5 }) => {
    const fullUrl = `${defaultConfig.siteUrl}${url}`;
    const lastMod = lastModified ? lastModified.toISOString() : new Date().toISOString();
    
    return `  <url>
    <loc>${fullUrl}</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>${changeFrequency}</changefreq>
    <priority>${priority}</priority>
  </url>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>`;
}