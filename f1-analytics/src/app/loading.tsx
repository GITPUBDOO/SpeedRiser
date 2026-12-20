export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-6 pt-2 sm:px-6">
      {/* 540px Hero Skeleton */}
      <div className="glass overflow-hidden rounded-[28px] lg:grid lg:h-[calc(100svh-84px)] lg:min-h-[540px] lg:max-h-[780px] lg:grid-cols-5">
        <div className="flex flex-col justify-center gap-4 p-8 lg:col-span-2">
          <div className="shimmer-line h-5 w-36 rounded-full" />
          <div className="shimmer-line h-12 w-full rounded-xl" />
          <div className="shimmer-line h-12 w-4/5 rounded-xl" />
          <div className="shimmer-line mt-2 h-4 w-full rounded-lg" />
          <div className="shimmer-line h-4 w-5/6 rounded-lg" />
          <div className="mt-4 flex gap-3">
            <div className="shimmer-line h-11 w-36 rounded-xl" />
            <div className="shimmer-line h-11 w-32 rounded-xl" />
          </div>
        </div>
        <div className="shimmer-line min-h-[260px] lg:col-span-3 lg:h-full" />
      </div>

      {/* Card Grid Skeleton */}
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="glass rounded-2xl p-6">
            <div className="shimmer-line h-4 w-24 rounded-full" />
            <div className="shimmer-line mt-4 h-6 w-3/4 rounded-lg" />
            <div className="shimmer-line mt-3 h-16 w-full rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}

