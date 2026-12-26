export const ProductCardSkeleton = () => (
  <div className="overflow-hidden rounded-[14px] border border-line bg-surface-card">
    <div className="aspect-square w-full skeleton-shimmer" />
    <div className="space-y-3 p-4">
      <div className="h-3 w-20 rounded skeleton-shimmer" />
      <div className="h-4 w-3/4 rounded skeleton-shimmer" />
      <div className="h-3 w-24 rounded skeleton-shimmer" />
      <div className="flex items-center justify-between pt-2">
        <div className="h-5 w-16 rounded skeleton-shimmer" />
        <div className="h-9 w-24 rounded-lg skeleton-shimmer" />
      </div>
    </div>
  </div>
);

export const ProductGridSkeleton = ({ count = 8, columns = 4 }) => {
  const cols =
    columns === 4
      ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
      : 'grid-cols-2 md:grid-cols-3';
  return (
    <div className={`grid gap-4 sm:gap-6 ${cols}`}>
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
};

export const ProductDetailSkeleton = () => (
  <div className="grid gap-10 lg:grid-cols-2">
    <div className="space-y-4">
      <div className="aspect-square w-full rounded-2xl skeleton-shimmer" />
      <div className="grid grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="aspect-square rounded-xl skeleton-shimmer" />
        ))}
      </div>
    </div>
    <div className="space-y-5">
      <div className="h-4 w-28 rounded skeleton-shimmer" />
      <div className="h-10 w-3/4 rounded skeleton-shimmer" />
      <div className="h-5 w-40 rounded skeleton-shimmer" />
      <div className="h-8 w-32 rounded skeleton-shimmer" />
      <div className="space-y-2 pt-2">
        <div className="h-4 w-full rounded skeleton-shimmer" />
        <div className="h-4 w-5/6 rounded skeleton-shimmer" />
        <div className="h-4 w-2/3 rounded skeleton-shimmer" />
      </div>
      <div className="flex gap-3 pt-4">
        <div className="h-12 w-32 rounded-lg skeleton-shimmer" />
        <div className="h-12 flex-1 rounded-lg skeleton-shimmer" />
      </div>
    </div>
  </div>
);

export const TableSkeleton = ({ rows = 5, cols = 5 }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, r) => (
      <div key={r} className="grid gap-4 rounded-xl border border-line bg-surface-card p-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {Array.from({ length: cols }).map((__, c) => (
          <div key={c} className="h-4 rounded skeleton-shimmer" />
        ))}
      </div>
    ))}
  </div>
);
