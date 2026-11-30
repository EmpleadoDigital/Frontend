import * as React from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/shared/lib/utils';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  className,
}: ModalProps) {
  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-[#2B2D31]/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />
      <div
        className={cn(
          'relative z-10 w-full max-w-lg rounded-2xl border border-[#D9DADC] bg-white p-6 shadow-2xl animate-ed-scale-in',
          className,
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[#2B2D31]/60 transition-colors hover:bg-[#D9DADC]/40 hover:text-[#2B2D31] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
        {title && (
          <div className="mb-4 pr-8">
            <h2 className="text-lg font-bold text-[#2B2D31]">{title}</h2>
            {description && (
              <p className="mt-1 text-sm text-[#2B2D31]/70">{description}</p>
            )}
          </div>
        )}
        {children}
      </div>
    </div>,
    document.body,
  );
}
