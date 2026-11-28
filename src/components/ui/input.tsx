import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'h-12 w-full rounded-xl border-2 border-line bg-white px-3 font-mono text-lg text-ink placeholder:text-muted',
        className,
      )}
      {...props}
    />
  );
}
