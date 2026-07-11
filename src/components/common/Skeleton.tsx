import React from 'react';

interface SkeletonProps {
  className?: string;
  count?: number;
}

/**
 * Reusable Skeleton loader component
 */
export const Skeleton: React.FC<SkeletonProps> = ({ className = '', count = 1 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`bg-slate-200 rounded-lg animate-pulse ${className}`}
          style={{ aspectRatio: '16 / 9' }}
        />
      ))}
    </>
  );
};
