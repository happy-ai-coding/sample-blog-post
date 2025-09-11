'use client';

import { useState, useEffect, useCallback } from 'react';
import { PostService } from '../services/postService';

interface UsePostResult {
  post: any | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function usePost(slug: string): UsePostResult {
  const [post, setPost] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPost = useCallback(async () => {
    if (!slug) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const postData = await PostService.getPostBySlug(slug);
      setPost(postData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch post');
      console.error('Error fetching post:', err);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchPost();
  }, [fetchPost]);

  const refetch = useCallback(async () => {
    await fetchPost();
  }, [fetchPost]);

  return {
    post,
    loading,
    error,
    refetch,
  };
}