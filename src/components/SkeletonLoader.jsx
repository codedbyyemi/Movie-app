// src/components/SkeletonLoader.jsx
const SkeletonLoader = ({ type = "card", count = 1 }) => {
  const CardSkeleton = () => (
    <div className="animate-pulse">
      <div className="bg-gray-800 rounded-xl overflow-hidden">
        <div className="h-64 bg-gray-700" />
        <div className="p-4">
          <div className="h-4 bg-gray-700 rounded mb-2" />
          <div className="h-3 bg-gray-700 rounded w-2/3" />
        </div>
      </div>
    </div>
  );

  const RowSkeleton = () => (
    <div className="animate-pulse mb-12">
      <div className="h-8 bg-gray-800 rounded w-48 mb-6" />
      <div className="flex gap-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex-none w-44">
            <CardSkeleton />
          </div>
        ))}
      </div>
    </div>
  );

  const HeroSkeleton = () => (
    <div className="animate-pulse h-[85vh] relative">
      <div className="absolute inset-0 bg-gray-800" />
      <div className="absolute bottom-0 left-0 right-0 p-12">
        <div className="max-w-4xl">
          <div className="h-12 bg-gray-700 rounded w-3/4 mb-4" />
          <div className="h-4 bg-gray-700 rounded w-48 mb-6" />
          <div className="h-6 bg-gray-700 rounded w-2/3 mb-8" />
          <div className="flex gap-4">
            <div className="h-12 bg-gray-700 rounded w-32" />
            <div className="h-12 bg-gray-700 rounded w-40" />
          </div>
        </div>
      </div>
    </div>
  );

  const ListSkeleton = () => (
    <div className="space-y-4">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-4 bg-gray-800/50 rounded-lg">
          <div className="w-16 h-24 bg-gray-700 rounded" />
          <div className="flex-1">
            <div className="h-4 bg-gray-700 rounded w-3/4 mb-2" />
            <div className="h-3 bg-gray-700 rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );

  switch (type) {
    case "card":
      return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {[...Array(count)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      );
    case "row":
      return <RowSkeleton />;
    case "hero":
      return <HeroSkeleton />;
    case "list":
      return <ListSkeleton count={count} />;
    default:
      return <CardSkeleton />;
  }
};

export default SkeletonLoader;