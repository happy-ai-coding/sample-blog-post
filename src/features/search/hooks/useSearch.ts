'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useDebounce } from '@/shared/hooks/useDebounce';

interface SearchResult {
  type: 'post' | 'user' | 'category' | 'tag';
  id: string;
  title: string;
  description?: string;
  url: string;
  image?: string;
  metadata?: Record<string, any>;
}

interface SearchResponse {
  results: SearchResult[];
  total: number;
  query: string;
}

interface UseSearchOptions {
  debounceMs?: number;
  minQueryLength?: number;
  types?: Array<'post' | 'user' | 'category' | 'tag'>;
}

interface UseSearchResult {
  query: string;
  setQuery: (query: string) => void;
  results: SearchResult[];
  total: number;
  loading: boolean;
  error: string | null;
  clearResults: () => void;
}

export function useSearch(options: UseSearchOptions = {}): UseSearchResult {
  const {
    debounceMs = 300,
    minQueryLength = 2,
    types = ['post', 'user', 'category', 'tag'],
  } = options;

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const debouncedQuery = useDebounce(query, debounceMs);

  const searchParams = useMemo(() => {
    const params = new URLSearchParams();
    if (debouncedQuery) params.set('q', debouncedQuery);
    if (types.length > 0) params.set('types', types.join(','));
    return params;
  }, [debouncedQuery, types]);

  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery || searchQuery.length < minQueryLength) {
      setResults([]);
      setTotal(0);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/search?${searchParams}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Search failed');
      }

      const data: SearchResponse = await response.json();
      setResults(data.results);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search error');
      setResults([]);
      setTotal(0);
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  }, [searchParams, minQueryLength]);

  useEffect(() => {
    performSearch(debouncedQuery);
  }, [debouncedQuery, performSearch]);

  const clearResults = useCallback(() => {
    setQuery('');
    setResults([]);
    setTotal(0);
    setError(null);
  }, []);

  return {
    query,
    setQuery,
    results,
    total,
    loading,
    error,
    clearResults,
  };
}

// Hook for global search with keyboard shortcut
export function useGlobalSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const search = useSearch();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Cmd+K or Ctrl+K to open search
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        setIsOpen(true);
      }
      
      // Escape to close search
      if (event.key === 'Escape') {
        setIsOpen(false);
        search.clearResults();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [search]);

  return {
    ...search,
    isOpen,
    setIsOpen,
    openSearch: () => setIsOpen(true),
    closeSearch: () => {
      setIsOpen(false);
      search.clearResults();
    },
  };
}