import React from 'react';

export function SkeletonBox({ className = '' }) {
  return <div className={`rounded-xl skeleton-shimmer ${className}`} />;
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-2">
          <SkeletonBox className="h-7 w-56" />
          <SkeletonBox className="h-4 w-72" />
        </div>
        <SkeletonBox className="h-10 w-36" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="card-surface p-5 space-y-3">
            <SkeletonBox className="h-4 w-24" />
            <SkeletonBox className="h-8 w-20" />
            <SkeletonBox className="h-3 w-32" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="card-surface p-5 space-y-4">
              <div className="flex justify-between">
                <SkeletonBox className="h-5 w-16 rounded-full" />
                <SkeletonBox className="h-5 w-24 rounded-full" />
              </div>
              <SkeletonBox className="h-6 w-3/4" />
              <SkeletonBox className="h-4 w-full" />
              <SkeletonBox className="h-2.5 w-full rounded-full" />
            </div>
          ))}
        </div>
        <div className="card-surface p-5 space-y-4">
          <SkeletonBox className="h-5 w-40" />
          <SkeletonBox className="h-32 w-full" />
          <SkeletonBox className="h-4 w-48" />
        </div>
      </div>
    </div>
  );
}

export function TimelineSkeleton() {
  return (
    <div className="space-y-6">
      <SkeletonBox className="h-5 w-36" />
      <div className="card-surface p-6 space-y-4">
        <SkeletonBox className="h-7 w-2/3" />
        <SkeletonBox className="h-4 w-1/2" />
        <SkeletonBox className="h-3 w-full rounded-full" />
      </div>
      <div className="space-y-4 pl-6">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="card-surface p-5 space-y-2.5">
            <SkeletonBox className="h-5 w-1/2" />
            <SkeletonBox className="h-4 w-3/4" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AnalyticsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="card-surface p-5 space-y-3">
            <SkeletonBox className="h-4 w-28" />
            <SkeletonBox className="h-8 w-20" />
            <SkeletonBox className="h-3 w-36" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-surface p-6">
          <SkeletonBox className="h-64 w-full" />
        </div>
        <div className="card-surface p-6">
          <SkeletonBox className="h-64 w-full" />
        </div>
      </div>
    </div>
  );
}
