import * as React from 'react';
import { cn } from '@/shared/lib/utils';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-[#FFC93C] text-[#2B2D31] hover:bg-[#F2B71C] font-semibold shadow-[0_4px_14px_rgba(255,201,60,0.35)] hover:shadow-[0_6px_18px_rgba(255,201,60,0.45)] border border-[#F2B71C]/60',
  secondary:
    'bg-[#2B2D31] text-white hover:bg-[#212326] font-medium shadow-sm hover:shadow-md border border-[#2B2D31]',
  outline:
    'bg-white text-[#2B2D31] border border-[#D9DADC] hover:border-[#2B2D31]/30 hover:bg-[#F6F7F9] font-medium',
  ghost:
    'bg-transparent text-[#2B2D31] hover:bg-[#D9DADC]/45 font-medium',
  danger:
    'bg-red-600 text-white hover:bg-red-700 font-medium shadow-sm border border-red-600',
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'h-8 px-3 text-xs rounded-lg',
  md: 'h-10 px-4 text-sm rounded-xl',
  lg: 'h-11 px-5 text-sm rounded-xl',
  icon: 'h-9 w-9 rounded-xl p-0',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 transition-all duration-200 ease-out active:scale-[0.97] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC93C] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 disabled:translate-y-0 cursor-pointer',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    />
  ),
);

Button.displayName = 'Button';
