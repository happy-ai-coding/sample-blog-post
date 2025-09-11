import { auth } from '@/features/auth/lib/auth';
import { redirect } from 'next/navigation';
import { ServerDashboardService } from '@/features/dashboard/services/serverDashboardService';
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/components/ui/Card';
import { Header } from '@/features/layout/components/Header';
import { FileText, Users, Eye, MessageCircle, TrendingUp } from 'lucide-react';


export default async function DashboardPage() {
  const session = await auth();

  if (!session || session.user.role === 'READER') {
    redirect('/');
  }

  const stats = await ServerDashboardService.getStats(session.user.id, session.user.role);
  const recentPosts = await ServerDashboardService.getRecentPosts(session.user.id, session.user.role);
  const isAdmin = session.user.role === 'ADMIN';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Dashboard
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Welcome back, {session.user.name || session.user.username}!
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Posts */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Total Posts
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {stats.posts.total}
                  </p>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-full">
                  <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Published Posts */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Published
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {stats.posts.published}
                  </p>
                </div>
                <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-full">
                  <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Total Views */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Total Views
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {stats.posts.totalViews}
                  </p>
                </div>
                <div className="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-full">
                  <Eye className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Total Comments or Users */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {isAdmin ? 'Total Users' : 'Comments'}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {isAdmin ? stats.users?.total : stats.comments?.total}
                  </p>
                </div>
                <div className="p-3 bg-orange-100 dark:bg-orange-900/20 rounded-full">
                  {isAdmin ? (
                    <Users className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                  ) : (
                    <MessageCircle className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Posts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Posts</CardTitle>
            </CardHeader>
            <CardContent>
              {recentPosts.length > 0 ? (
                <div className="space-y-4">
                  {recentPosts.map((post) => (
                    <div
                      key={post.id}
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {post.title}
                        </p>
                        <div className="flex items-center space-x-4 mt-1">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              post.status === 'PUBLISHED'
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                                : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                            }`}
                          >
                            {post.status}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {post._count.views} views
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {post._count.comments} comments
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 dark:text-gray-400">
                  No posts yet. Create your first post to get started!
                </p>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <a
                  href="/write"
                  className="flex items-center p-3 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
                >
                  <FileText className="w-5 h-5 mr-3" />
                  Write New Post
                </a>
                
                {stats.posts.draft > 0 && (
                  <a
                    href="/dashboard/drafts"
                    className="flex items-center p-3 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 rounded-lg hover:bg-yellow-100 dark:hover:bg-yellow-900/30 transition-colors"
                  >
                    <FileText className="w-5 h-5 mr-3" />
                    View Drafts ({stats.posts.draft})
                  </a>
                )}
                
                {isAdmin && (
                  <a
                    href="/admin/users"
                    className="flex items-center p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                  >
                    <Users className="w-5 h-5 mr-3" />
                    Manage Users
                  </a>
                )}
                
                <a
                  href="/profile"
                  className="flex items-center p-3 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <Users className="w-5 h-5 mr-3" />
                  Edit Profile
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}