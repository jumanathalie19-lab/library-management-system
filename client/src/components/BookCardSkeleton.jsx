export default function BookCardSkeleton() {
  return (
    <div className="animate-pulse rounded border bg-white p-4 shadow-sm">
      <div className="h-5 w-3/4 rounded bg-gray-200" />
      <div className="mt-2 h-4 w-1/2 rounded bg-gray-200" />
      <div className="mt-4 h-3 w-1/3 rounded bg-gray-200" />
      <div className="mt-3 h-3 w-1/4 rounded bg-gray-200" />
    </div>
  );
}
