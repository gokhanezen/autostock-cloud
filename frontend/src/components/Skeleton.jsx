// Loading skeleton bileşenleri
export function SkeletonBox({ className = '' }) {
  return <div className={`animate-pulse bg-gray-200 dark:bg-gray-700 rounded-xl ${className}`} />;
}

export function VehicleCardSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
      <SkeletonBox className="h-44 rounded-none" />
      <div className="p-4 space-y-3">
        <SkeletonBox className="h-5 w-3/4" />
        <SkeletonBox className="h-4 w-1/2" />
        <SkeletonBox className="h-6 w-1/3" />
        <div className="flex gap-2 pt-1">
          <SkeletonBox className="h-8 w-20" />
          <SkeletonBox className="h-8 w-20" />
          <SkeletonBox className="h-8 w-20" />
        </div>
      </div>
    </div>
  );
}

export function TableRowSkeleton({ cols = 4 }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <SkeletonBox className="h-4 w-full" />
        </td>
      ))}
    </tr>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 animate-pulse">
      <SkeletonBox className="h-10 w-10 mb-4" />
      <SkeletonBox className="h-7 w-16 mb-2" />
      <SkeletonBox className="h-4 w-24" />
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="flex flex-col items-center justify-center h-full py-32 gap-4">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      <p className="text-sm text-gray-400 dark:text-gray-500">Yükleniyor...</p>
    </div>
  );
}
