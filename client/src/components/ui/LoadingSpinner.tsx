'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import Loader from './Loader';

// Every loader in the app is the level meter; these wrappers keep the
// older call sites' API (sizes and colour variants).
const SIZES = { xs: 12, sm: 16, md: 24, lg: 32, xl: 48, '2xl': 64 } as const;
const COLORS = {
  default: 'hsl(var(--ring))',
  light: '#FFFFFF',
  dark: 'hsl(var(--foreground))',
  accent: 'hsl(var(--ring))',
  gradient: 'hsl(var(--ring))',
} as const;

export type SpinnerSize = keyof typeof SIZES;
export type SpinnerVariant = keyof typeof COLORS;

export interface LoadingSpinnerProps {
  size?: SpinnerSize | null;
  variant?: SpinnerVariant | null;
  className?: string;
  label?: string;
}

export function LoadingSpinner({ size, variant, className, label }: LoadingSpinnerProps) {
  return (
    <Loader
      size={SIZES[size ?? 'md']}
      color={COLORS[variant ?? 'default']}
      className={className}
      label={label}
    />
  );
}

// Loading Card - Centered loading in a container
interface LoadingCardProps {
  text?: string;
  className?: string;
  size?: SpinnerSize;
}

export function LoadingCard({ text = 'Loading…', className, size = 'lg' }: LoadingCardProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 p-8', className)}>
      <LoadingSpinner size={size} label={text ? '' : undefined} />
      {text && (
        <p role="status" className="text-sm text-muted-foreground">
          {text}
        </p>
      )}
    </div>
  );
}

// Inline Loading - Small inline loader
interface InlineLoadingProps {
  text?: string;
  className?: string;
}

export function InlineLoading({ text, className }: InlineLoadingProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <LoadingSpinner size="sm" label={text ? '' : undefined} />
      {text && <span role="status" className="text-sm text-muted-foreground">{text}</span>}
    </div>
  );
}
