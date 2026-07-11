import React from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

/**
 * Reusable Loading Spinner component
 */
export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = 'md', text }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className="flex items-center justify-center gap-3">
      <div className={`border-2 border-blue-600 border-t-transparent rounded-full animate-spin ${sizeClasses[size]}`} />
      {text && <span className="text-sm text-slate-600">{text}</span>}
    </div>
  );
};
