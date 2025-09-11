import { Suspense } from 'react';
import { ServerBlogService } from '@/features/blog/services/serverBlogService';
import { type BlogListOptions } from '@/features/blog/services/blogService';
import { Header } from '@/features/layout/components/Header';
import { Card, CardContent } from '@/shared/components/ui/Card';
import { Badge } from '@/shared/components/ui/Badge';
import { Button } from '@/shared/components/ui/Button';
import Link from 'next/link';
import { Calendar, User, Eye, Filter, Grid, List } from 'lucide-react';
import { format } from 'date-fns';

interface BlogPageParams {
  searchParams: Promise<{
    page?: string;
    category?: string;
    tag?: string;
    search?: string;
    sort?: 'newest' | 'oldest' | 'popular';
  }>;
}

export default async function BlogPage({ searchParams }: BlogPageParams) {
  const params = await searchParams;
  
  const options: BlogListOptions = {
    page: params.page ? parseInt(params.page) : 1,
    category: params.category,
    tag: params.tag,
    search: params.search,
    sort: params.sort,
  };
  
  const { posts, categories, pagination } = await ServerBlogService.getBlogPosts(options);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Blog Posts
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Discover articles, tutorials, and insights from our community
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar with filters */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="space-y-6">
              {/* Categories */}
              {categories.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                    Categories
                  </h3>
                  <div className="space-y-2">
                    <Link
                      href="/blog"
                      className={`block px-3 py-2 rounded-md text-sm transition-colors ${
                        !params?.category
                          ? 'bg-primary-100 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                          : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                    >
                      All Posts
                    </Link>
                    {categories.map((category) => (
                      <Link
                        key={category.id}
                        href={`/blog?category=${category.slug}`}
                        className={`flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors ${
                          params?.category === category.slug
                            ? 'bg-primary-100 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800'
                        }`}
                      >
                        <span>{category.name}</span>
                        <span className="text-xs">({category._count.posts})</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Sort Options */}
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                  Sort by
                </h3>
                <div className="space-y-2">
                  {[
                    { key: 'newest', label: 'Newest First' },
                    { key: 'oldest', label: 'Oldest First' },
                    { key: 'popular', label: 'Most Popular' },
                  ].map((option) => (
                    <Link
                      key={option.key}
                      href={`/blog?${new URLSearchParams({
                        ...params,
                        sort: option.key,
                      }).toString()}`}
                      className={`block px-3 py-2 rounded-md text-sm transition-colors ${
                        params?.sort === option.key || (!params?.sort && option.key === 'newest')
                          ? 'bg-primary-100 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                          : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                    >
                      {option.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Main content */}
          <div className="flex-1">
            {/* Results header */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {pagination.total} {pagination.total === 1 ? 'post' : 'posts'} found
                {params?.category && ` in ${params.category}`}
                {params?.search && ` for "${params.search}"`}
              </p>
            </div>

            {/* Blog posts grid */}
            {posts.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8 mb-8">
                  {posts.map((post) => (
                    <Card key={post.id} className="hover:shadow-lg transition-shadow min-h-[320px]">
                      <CardContent className="p-8">
                        <div className="space-y-5">
                          {/* Category badge */}
                          {post.category && (
                            <Badge variant="secondary" className="text-xs">
                              {post.category.name}
                            </Badge>
                          )}

                          {/* Title */}
                          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                            <Link 
                              href={`/blog/${post.slug}`}
                              className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                            >
                              {post.title}
                            </Link>
                          </h2>

                          {/* Excerpt */}
                          {post.excerpt && (
                            <p className="text-gray-600 dark:text-gray-300 text-base line-clamp-4">
                              {post.excerpt}
                            </p>
                          )}

                          {/* Meta information */}
                          <div className="flex items-center justify-between text-base text-gray-500 dark:text-gray-400">
                            <div className="flex items-center space-x-5">
                              <div className="flex items-center">
                                <User className="w-5 h-5 mr-2" />
                                {post.author.name || post.author.username}
                              </div>
                              <div className="flex items-center">
                                <Calendar className="w-5 h-5 mr-2" />
                                {post.publishedAt && format(new Date(post.publishedAt), 'MMM d, yyyy')}
                              </div>
                            </div>
                            <div className="flex items-center">
                              <Eye className="w-5 h-5 mr-2" />
                              {post._count.views}
                            </div>
                          </div>

                          {/* Read more link */}
                          <Link
                            href={`/blog/${post.slug}`}
                            className="inline-flex items-center text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 text-base font-medium"
                          >
                            Read more →
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-center space-x-2">
                    {pagination.page > 1 && (
                      <Link
                        href={`/blog?${new URLSearchParams({
                          ...params,
                          page: (pagination.page - 1).toString(),
                        }).toString()}`}
                        className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        Previous
                      </Link>
                    )}

                    <span className="px-3 py-2 text-sm text-gray-700 dark:text-gray-300">
                      Page {pagination.page} of {pagination.totalPages}
                    </span>

                    {pagination.page < pagination.totalPages && (
                      <Link
                        href={`/blog?${new URLSearchParams({
                          ...params,
                          page: (pagination.page + 1).toString(),
                        }).toString()}`}
                        className="px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        Next
                      </Link>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <div className="max-w-md mx-auto">
                  <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-8 h-8 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    No posts found
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">
                    Try adjusting your filters or search terms.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}