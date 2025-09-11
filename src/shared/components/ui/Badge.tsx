'use client';

import { forwardRef, HTMLAttributes } from 'react';
import { clsx } from 'clsx';

interface BadgeProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'success' | 'warning' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
}

export const Badge = forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = 'default', size = 'md', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={clsx(
          'inline-flex items-center rounded-full font-medium',
          {
            // Variants
            'bg-primary-100 text-primary-800 dark:bg-primary-900/20 dark:text-primary-400':
              variant === 'default',
            'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300':
              variant === 'secondary',
            'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400':
              variant === 'success',
            'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400':
              variant === 'warning',
            'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400':
              variant === 'danger',
            'border border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300':
              variant === 'outline',
            // Sizes
            'px-2 py-0.5 text-xs': size === 'sm',
            'px-2.5 py-1 text-sm': size === 'md',
            'px-3 py-1.5 text-base': size === 'lg',
          },
          className
        )}
        {...props}
      />
    );
  }
);

Badge.displayName = 'Badge';