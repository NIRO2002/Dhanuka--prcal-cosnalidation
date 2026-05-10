import React from 'react';

export const SkeletonLoader: React.FC<{ count?: number; className?: string }> = ({
  count = 1,
  className = 'h-12',
}) => {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`${className} bg-gray-200 rounded animate-pulse mb-4`}
        />
      ))}
    </>
  );
};

export const SkeletonCard: React.FC = () => (
  <div className="bg-white rounded-lg p-6 space-y-4 animate-pulse">
    <div className="h-6 bg-gray-200 rounded w-3/4" />
    <div className="space-y-2">
      <div className="h-4 bg-gray-200 rounded w-full" />
      <div className="h-4 bg-gray-200 rounded w-5/6" />
    </div>
    <div className="h-12 bg-gray-200 rounded" />
  </div>
);

export const SkeletonTable: React.FC<{ rows?: number; columns?: number }> = ({
  rows = 5,
  columns = 4,
}) => (
  <div className="space-y-4">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex gap-4">
        {Array.from({ length: columns }).map((_, j) => (
          <div key={j} className="flex-1 h-12 bg-gray-200 rounded animate-pulse" />
        ))}
      </div>
    ))}
  </div>
);
