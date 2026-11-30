import * as React from 'react';
import { cn } from '@/shared/lib/utils';

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      'flex h-10 w-full rounded-xl border border-[#D9DADC] bg-white px-3.5 py-2 text-sm text-[#2B2D31] placeholder:text-[#2B2D31]/45 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC93C] focus-visible:border-[#2B2D31] disabled:cursor-not-allowed disabled:opacity-50',
      className,
    )}
    {...props}
  />
));
Input.displayName = 'Input';

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn('text-xs font-semibold tracking-wide text-[#2B2D31]/80 uppercase', className)}
    {...props}
  />
));
Label.displayName = 'Label';
