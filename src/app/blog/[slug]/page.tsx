import { notFound } from 'next/navigation';
import { ServerBlogService } from '@/features/blog/services/serverBlogService';
import { Header } from '@/features/layout/components/Header';
import { Badge } from '@/shared/components/ui/Badge';
import { Calendar, User, Eye, MessageCircle, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}


export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await ServerBlogService.getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = post.category?.id
    ? await ServerBlogService.getRelatedPosts(post.category.id, post.id)
    : [];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <Header />
      
      <article className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Back link */}
        <div className="mb-8">
          <Link
            href="/blog"
            className="inline-flex items-center text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Blog
          </Link>
        </div>

        {/* Post header */}
        <header className="mb-8">
          {post.category && (
            <Badge variant="secondary" className="mb-4">
              <Link href={`/blog?category=${post.category.slug}`}>
                {post.category.name}
              </Link>
            </Badge>
          )}
          
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="text-xl text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
              {post.excerpt}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center">
              <User className="w-4 h-4 mr-2" />
              <Link 
                href={`/profile/${post.author.username}`}
                className="hover:text-primary-600 dark:hover:text-primary-400"
              >
                {post.author.name || post.author.username}
              </Link>
            </div>
            
            <div className="flex items-center">
              <Calendar className="w-4 h-4 mr-2" />
              {format(new Date(post.publishedAt!), 'MMMM d, yyyy')}
            </div>
            
            <div className="flex items-center">
              <Eye className="w-4 h-4 mr-2" />
              {post._count.views} views
            </div>
            
            <div className="flex items-center">
              <MessageCircle className="w-4 h-4 mr-2" />
              {post._count.comments} comments
            </div>
          </div>
        </header>

        {/* Cover image */}
        {post.coverImage && (
          <div className="mb-8">
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-64 sm:h-96 object-cover rounded-lg shadow-lg"
            />
          </div>
        )}

        {/* Post content */}
        <div className="prose prose-lg dark:prose-invert max-w-none mb-8">
          <div 
            className="quill-content"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        </div>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Tags
            </h3>
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Link
                  key={tag.id}
                  href={`/blog?tag=${tag.slug}`}
                  className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full text-sm hover:bg-primary-100 dark:hover:bg-primary-900/20 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                >
                  #{tag.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Author bio */}
        <div className="border-t border-gray-200 dark:border-gray-700 pt-8 mb-8">
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0">
              {post.author.avatar ? (
                <img
                  src={post.author.avatar}
                  alt={post.author.name || post.author.username}
                  className="w-16 h-16 rounded-full"
                />
              ) : (
                <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-primary-600 dark:text-primary-400" />
                </div>
              )}
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {post.author.name || post.author.username}
              </h3>
              {post.author.bio && (
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  {post.author.bio}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Related posts */}
        {relatedPosts.length > 0 && (
          <div className="border-t border-gray-200 dark:border-gray-700 pt-8">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Related Posts
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedPosts.map((relatedPost) => (
                <article
                  key={relatedPost.id}
                  className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                    <Link
                      href={`/blog/${relatedPost.slug}`}
                      className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                    >
                      {relatedPost.title}
                    </Link>
                  </h4>
                  {relatedPost.excerpt && (
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">
                      {relatedPost.excerpt}
                    </p>
                  )}
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {format(new Date(relatedPost.publishedAt!), 'MMM d, yyyy')} · {' '}
                    {relatedPost.author.name || relatedPost.author.username}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </article>

    </div>
  );
}