'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ReactNode } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

// Custom components for MDX
const components = {
  // Headings
  h1: ({ children, ...props }: { children: ReactNode }) => (
    <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-6 mt-8 first:mt-0" {...props}>
      {children}
    </h1>
  ),
  h2: ({ children, ...props }: { children: ReactNode }) => (
    <h2 className="text-3xl font-semibold text-gray-900 dark:text-white mb-4 mt-8" {...props}>
      {children}
    </h2>
  ),
  h3: ({ children, ...props }: { children: ReactNode }) => (
    <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3 mt-6" {...props}>
      {children}
    </h3>
  ),
  h4: ({ children, ...props }: { children: ReactNode }) => (
    <h4 className="text-xl font-medium text-gray-900 dark:text-white mb-2 mt-4" {...props}>
      {children}
    </h4>
  ),

  // Paragraphs and text
  p: ({ children, ...props }: { children: ReactNode }) => (
    <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4" {...props}>
      {children}
    </p>
  ),
  strong: ({ children, ...props }: { children: ReactNode }) => (
    <strong className="font-semibold text-gray-900 dark:text-white" {...props}>
      {children}
    </strong>
  ),

  // Links
  a: ({ href, children, ...props }: { href?: string; children: ReactNode }) => {
    if (href?.startsWith('http')) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 underline"
          {...props}
        >
          {children}
        </a>
      );
    }
    return (
      <Link
        href={href || '#'}
        className="text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 underline"
        {...props}
      >
        {children}
      </Link>
    );
  },

  // Lists
  ul: ({ children, ...props }: { children: ReactNode }) => (
    <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 mb-4 space-y-2" {...props}>
      {children}
    </ul>
  ),
  ol: ({ children, ...props }: { children: ReactNode }) => (
    <ol className="list-decimal list-inside text-gray-700 dark:text-gray-300 mb-4 space-y-2" {...props}>
      {children}
    </ol>
  ),
  li: ({ children, ...props }: { children: ReactNode }) => (
    <li className="leading-relaxed" {...props}>
      {children}
    </li>
  ),

  // Blockquotes
  blockquote: ({ children, ...props }: { children: ReactNode }) => (
    <blockquote
      className="border-l-4 border-primary-500 pl-4 py-2 my-6 bg-primary-50 dark:bg-primary-900/10 italic text-gray-600 dark:text-gray-400"
      {...props}
    >
      {children}
    </blockquote>
  ),

  // Code
  code: ({ children, className, ...props }: { children: ReactNode; className?: string }) => {
    const match = /language-(\w+)/.exec(className || '');
    const language = match ? match[1] : '';

    if (language) {
      return (
        <SyntaxHighlighter
          style={oneDark}
          language={language}
          PreTag="div"
          className="rounded-lg !mt-0 !mb-4"
          {...props}
        >
          {String(children).replace(/\n$/, '')}
        </SyntaxHighlighter>
      );
    }

    return (
      <code
        className="bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-1.5 py-0.5 rounded text-sm font-mono"
        {...props}
      >
        {children}
      </code>
    );
  },

  pre: ({ children, ...props }: { children: ReactNode }) => (
    <pre
      className="bg-gray-900 dark:bg-gray-950 text-gray-100 p-4 rounded-lg overflow-x-auto mb-4 font-mono text-sm"
      {...props}
    >
      {children}
    </pre>
  ),

  // Images
  img: ({ src, alt, width, height, ...props }: { src?: string; alt?: string; width?: number; height?: number }) => {
    if (!src) return null;
    
    return (
      <Image
        src={src}
        alt={alt || ''}
        width={width || 800}
        height={height || 400}
        className="rounded-lg shadow-sm mb-4 w-full h-auto"
        {...props}
      />
    );
  },

  // Tables
  table: ({ children, ...props }: { children: ReactNode }) => (
    <div className="overflow-x-auto mb-4">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700" {...props}>
        {children}
      </table>
    </div>
  ),
  thead: ({ children, ...props }: { children: ReactNode }) => (
    <thead className="bg-gray-50 dark:bg-gray-800" {...props}>
      {children}
    </thead>
  ),
  tbody: ({ children, ...props }: { children: ReactNode }) => (
    <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700" {...props}>
      {children}
    </tbody>
  ),
  tr: ({ children, ...props }: { children: ReactNode }) => (
    <tr {...props}>
      {children}
    </tr>
  ),
  th: ({ children, ...props }: { children: ReactNode }) => (
    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider" {...props}>
      {children}
    </th>
  ),
  td: ({ children, ...props }: { children: ReactNode }) => (
    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100" {...props}>
      {children}
    </td>
  ),

  // Horizontal rule
  hr: (props: any) => (
    <hr className="border-0 border-t border-gray-200 dark:border-gray-700 my-8" {...props} />
  ),

  // Custom components
  Callout: ({ type = 'info', children }: { type?: 'info' | 'warning' | 'error' | 'success'; children: ReactNode }) => {
    const styles = {
      info: 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-200',
      warning: 'bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-900/20 dark:border-yellow-800 dark:text-yellow-200',
      error: 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200',
      success: 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-200',
    };

    return (
      <div className={`border-l-4 p-4 mb-4 ${styles[type]}`}>
        {children}
      </div>
    );
  },

  CodeBlock: ({ language, children }: { language: string; children: ReactNode }) => (
    <SyntaxHighlighter
      style={oneDark}
      language={language}
      PreTag="div"
      className="rounded-lg !mt-0 !mb-4"
    >
      {String(children).replace(/\n$/, '')}
    </SyntaxHighlighter>
  ),

  Tweet: ({ id }: { id: string }) => (
    <div className="flex justify-center mb-4">
      <blockquote className="twitter-tweet">
        <a href={`https://twitter.com/twitter/status/${id}`}>Loading tweet...</a>
      </blockquote>
    </div>
  ),
};

export default components;