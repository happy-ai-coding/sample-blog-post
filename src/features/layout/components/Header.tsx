'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useState } from 'react';
import {
  Menu,
  X,
  User,
  Settings,
  LogOut,
  PenTool,
  Users,
  BarChart3,
  FileText,
  Home,
} from 'lucide-react';
import { Button } from '@/shared/components/ui/Button';
import { ThemeToggle } from '@/shared/components/ui/ThemeToggle';
import { SearchBar } from '@/features/search/components/SearchBar';

interface NavItem {
  name: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  roles?: string[];
}

const navigationItems: NavItem[] = [
  { name: 'Home', href: '/', icon: Home },
  { name: 'Blog', href: '/blog', icon: FileText },
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '/contact' },
];

const authenticatedItems: NavItem[] = [
  { name: 'Dashboard', href: '/dashboard', icon: BarChart3, roles: ['WRITER', 'ADMIN'] },
  { name: 'Write', href: '/write', icon: PenTool, roles: ['WRITER', 'ADMIN'] },
  { name: 'Users', href: '/admin/users', icon: Users, roles: ['ADMIN'] },
];

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { data: session } = useSession();
  const pathname = usePathname();

  const canAccess = (roles?: string[]) => {
    if (!roles || !session?.user) return true;
    return roles.includes(session.user.role);
  };

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/' });
  };

  return (
    <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">B</span>
              </div>
              <span className="font-bold text-xl text-gray-900 dark:text-white">
                Sample Blog
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    pathname === item.href
                      ? 'text-primary-600 bg-primary-50 dark:text-primary-400 dark:bg-primary-900/20'
                      : 'text-gray-600 hover:text-primary-600 dark:text-gray-300 dark:hover:text-primary-400'
                  }`}
                >
                  {Icon && <Icon className="w-4 h-4" />}
                  <span>{item.name}</span>
                </Link>
              );
            })}

            {session && (
              <>
                {authenticatedItems
                  .filter((item) => canAccess(item.roles))
                  .map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                          pathname === item.href
                            ? 'text-primary-600 bg-primary-50 dark:text-primary-400 dark:bg-primary-900/20'
                            : 'text-gray-600 hover:text-primary-600 dark:text-gray-300 dark:hover:text-primary-400'
                        }`}
                      >
                        {Icon && <Icon className="w-4 h-4" />}
                        <span>{item.name}</span>
                      </Link>
                    );
                  })}
              </>
            )}
          </nav>

          {/* Right side items */}
          <div className="flex items-center space-x-4">
            {/* Search bar */}
            <SearchBar />

            {/* Theme toggle */}
            <ThemeToggle />

            {/* User menu or sign in */}
            {session ? (
              <div className="relative">
                <div className="flex items-center space-x-3">
                  <span className="hidden sm:block text-sm text-gray-700 dark:text-gray-300">
                    {session.user.name || session.user.username}
                  </span>
                  <div className="flex items-center space-x-2">
                    <Link href="/profile">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-9 w-9 px-0"
                        aria-label="Profile"
                      >
                        <User className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-9 w-9 px-0"
                      onClick={handleSignOut}
                      aria-label="Sign out"
                    >
                      <LogOut className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link href="/auth/signin">
                  <Button variant="outline" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link href="/auth/signup">
                  <Button size="sm">
                    Sign Up
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden h-9 w-9 px-0"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 dark:border-gray-700 py-4">
            <div className="space-y-2">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-base font-medium transition-colors ${
                      pathname === item.href
                        ? 'text-primary-600 bg-primary-50 dark:text-primary-400 dark:bg-primary-900/20'
                        : 'text-gray-600 hover:text-primary-600 dark:text-gray-300 dark:hover:text-primary-400'
                    }`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {Icon && <Icon className="w-5 h-5" />}
                    <span>{item.name}</span>
                  </Link>
                );
              })}

              {session && (
                <>
                  <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
                  {authenticatedItems
                    .filter((item) => canAccess(item.roles))
                    .map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={`flex items-center space-x-2 px-3 py-2 rounded-md text-base font-medium transition-colors ${
                            pathname === item.href
                              ? 'text-primary-600 bg-primary-50 dark:text-primary-400 dark:bg-primary-900/20'
                              : 'text-gray-600 hover:text-primary-600 dark:text-gray-300 dark:hover:text-primary-400'
                          }`}
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          {Icon && <Icon className="w-5 h-5" />}
                          <span>{item.name}</span>
                        </Link>
                      );
                    })}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}