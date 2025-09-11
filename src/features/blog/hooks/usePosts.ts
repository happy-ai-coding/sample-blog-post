'use client';

import { useState, useEffect, useCallback } from 'react';
import { PostService, PostListOptions, PostListResponse } from '../services/postService';

interface UsePostsResult {
  posts: any[];
  loading: boolean;
  error: string | null;
  pagination: PostListResponse['pagination'] | null;
  refetch: () => Promise<void>;
}

export function usePosts(options: PostListOptions = {}): UsePostsResult {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PostListResponse['pagination'] | null>(null);

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await PostService.getPosts(options);
      
      setPosts(response.data);
      setPagination(response.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching posts:', err);
    } finally {
      setLoading(false);
    }
  }, [options]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const refetch = useCallback(async () => {
    await fetchPosts();
  }, [fetchPosts]);

  return {
    posts,
    loading,
    error,
    pagination,
    refetch,
  };
}