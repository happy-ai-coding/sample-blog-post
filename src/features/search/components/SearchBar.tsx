'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, Loader2, FileText, User, Tag, Folder } from 'lucide-react';
import { Input } from '@/shared/components/ui/Input';
import Link from 'next/link';

interface SearchResult {
  posts?: Array<{
    id: string;
    title: string;
    slug: string;
    excerpt?: string;
    author: {
      name?: string;
      username: string;
    };
  }>;
  users?: Array<{
    id: string;
    name?: string;
    username: string;
    avatar?: string;
    role: string;
  }>;
  tags?: Array<{
    id: string;
    name: string;
    slug: string;
    _count: {
      posts: number;
    };
  }>;
  categories?: Array<{
    id: string;
    name: string;
    slug: string;
    _count: {
      posts: number;
    };
  }>;
}

export function SearchBar() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult>({});
  const [isLoading, setIsLoading] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Close search when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Keyboard shortcut to open search (Cmd/Ctrl + K)
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        setIsOpen(true);
        setTimeout(() => inputRef.current?.focus(), 100);
      }
      
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Debounced search
  const performSearch = useCallback(async (searchQuery: string) => {
    if (searchQuery.length < 2) {
      setResults({});
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
      if (response.ok) {
        const data = await response.json();
        setResults(data);
      }
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      performSearch(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, performSearch]);

  const handleResultClick = () => {
    setIsOpen(false);
    setQuery('');
    setResults({});
  };

  const hasResults = 
    (results.posts && results.posts.length > 0) ||
    (results.users && results.users.length > 0) ||
    (results.tags && results.tags.length > 0) ||
    (results.categories && results.categories.length > 0);

  return (
    <div ref={searchRef} className="relative">
      {/* Search Button */}
      <button
        onClick={() => {
          setIsOpen(true);
          setTimeout(() => inputRef.current?.focus(), 100);
        }}
        className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
      >
        <Search className="h-4 w-4" />
        <span className="hidden sm:inline">Search</span>
        <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 text-xs font-semibold text-gray-500 bg-gray-200 dark:bg-gray-700 dark:text-gray-400 rounded">
          ⌘K
        </kbd>
      </button>

      {/* Search Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setIsOpen(false)} />
          
          <div className="relative w-full max-w-2xl bg-white dark:bg-gray-900 rounded-lg shadow-xl">
            {/* Search Input */}
            <div className="flex items-center p-4 border-b border-gray-200 dark:border-gray-700">
              <Search className="h-5 w-5 text-gray-400 mr-3" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search posts, users, tags..."
                className="flex-1 bg-transparent text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 outline-none"
              />
              {isLoading && <Loader2 className="h-5 w-5 text-gray-400 animate-spin" />}
              <button
                onClick={() => {
                  setIsOpen(false);
                  setQuery('');
                  setResults({});
                }}
                className="ml-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Search Results */}
            {query.length >= 2 && (
              <div className="max-h-96 overflow-y-auto">
                {!hasResults && !isLoading && (
                  <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                    No results found for "{query}"
                  </div>
                )}

                {/* Posts */}
                {results.posts && results.posts.length > 0 && (
                  <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">
                      Posts
                    </h3>
                    <div className="space-y-2">
                      {results.posts.map((post) => (
                        <Link
                          key={post.id}
                          href={`/blog/${post.slug}`}
                          onClick={handleResultClick}
                          className="flex items-start space-x-3 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                        >
                          <FileText className="h-4 w-4 text-gray-400 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                              {post.title}
                            </p>
                            {post.excerpt && (
                              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                {post.excerpt}
                              </p>
                            )}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Users */}
                {results.users && results.users.length > 0 && (
                  <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">
                      Users
                    </h3>
                    <div className="space-y-2">
                      {results.users.map((user) => (
                        <Link
                          key={user.id}
                          href={`/profile/${user.username}`}
                          onClick={handleResultClick}
                          className="flex items-center space-x-3 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                        >
                          <User className="h-4 w-4 text-gray-400" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {user.name || user.username}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              @{user.username} · {user.role}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tags */}
                {results.tags && results.tags.length > 0 && (
                  <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">
                      Tags
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {results.tags.map((tag) => (
                        <Link
                          key={tag.id}
                          href={`/tags/${tag.slug}`}
                          onClick={handleResultClick}
                          className="inline-flex items-center space-x-1 px-3 py-1 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full text-sm transition-colors"
                        >
                          <Tag className="h-3 w-3 text-gray-400" />
                          <span className="text-gray-700 dark:text-gray-300">
                            {tag.name}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            ({tag._count.posts})
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Categories */}
                {results.categories && results.categories.length > 0 && (
                  <div className="p-4">
                    <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase mb-2">
                      Categories
                    </h3>
                    <div className="space-y-2">
                      {results.categories.map((category) => (
                        <Link
                          key={category.id}
                          href={`/categories/${category.slug}`}
                          onClick={handleResultClick}
                          className="flex items-center space-x-3 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                        >
                          <Folder className="h-4 w-4 text-gray-400" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {category.name}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {category._count.posts} posts
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}