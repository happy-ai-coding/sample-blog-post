import Link from 'next/link';
import { Button } from '@/shared/components/ui/Button';
import { Header } from '@/features/layout/components/Header';
import { FileText, Users, Shield, Palette } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      <Header />
      
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <h1 className="text-4xl sm:text-6xl font-bold text-gray-900 dark:text-white mb-6">
              Welcome to{' '}
              <span className="text-primary-600 dark:text-primary-400">
                Sample Blog
              </span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto">
              A modern blog platform built with Next.js 15+ featuring authentication, 
              role-based access, rich content management, and beautiful responsive design.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/blog">
                <Button size="lg" className="w-full sm:w-auto">
                  Explore Blog Posts
                </Button>
              </Link>
              <Link href="/auth/signin">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Powerful Features
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Everything you need to create and manage a modern blog
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Role-Based Access */}
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-primary-600 dark:text-primary-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Role-Based Access
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Three user roles: Reader, Writer, and Admin with appropriate permissions
              </p>
            </div>

            {/* Rich Content Editor */}
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Rich Editor
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Advanced text editor with formatting, images, and auto-save functionality
              </p>
            </div>

            {/* User Management */}
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                User Management
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Complete CRUD operations for user accounts and profile management
              </p>
            </div>

            {/* Dark Mode */}
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Palette className="w-8 h-8 text-orange-600 dark:text-orange-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Theme Support
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Beautiful light and dark themes with system preference detection
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Credentials */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-8">
            <h3 className="text-2xl font-bold text-blue-900 dark:text-blue-100 mb-4">
              Try It Out
            </h3>
            <p className="text-blue-800 dark:text-blue-200 mb-6">
              Use these demo credentials to explore different user roles:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Admin Account
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Full system access
                </p>
                <div className="text-xs space-y-1">
                  <div><strong>Username:</strong> admin</div>
                  <div><strong>Password:</strong> P@$w0rd</div>
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Writer Account
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Create and manage posts
                </p>
                <div className="text-xs space-y-1">
                  <div><strong>Username:</strong> writer</div>
                  <div><strong>Password:</strong> Writer123!</div>
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Reader Account
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Read and comment on posts
                </p>
                <div className="text-xs space-y-1">
                  <div><strong>Username:</strong> reader</div>
                  <div><strong>Password:</strong> Reader123!</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-400">
              © 2024 Sample Blog. Built with Next.js 15, TypeScript, and Tailwind CSS.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}