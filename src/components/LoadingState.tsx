export function LoadingState({ label = 'Loading projects...' }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="space-y-6">
      <span className="sr-only">{label}</span>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="clay-card animate-pulse rounded-[28px] p-5"
          >
            <div className="aspect-[16/10] w-full rounded-[20px] bg-[#ead9c6]" />
            <div className="mt-5 h-3 w-20 rounded-full bg-[#e6d3be]" />
            <div className="mt-3 h-6 w-2/3 rounded-full bg-[#e1cbb4]" />
            <div className="mt-3 h-3 w-full rounded-full bg-[#ead9c6]" />
            <div className="mt-2 h-3 w-5/6 rounded-full bg-[#ead9c6]" />
            <div className="mt-6 flex items-center justify-between border-t border-[#927f6d]/15 pt-4">
              <div className="h-3 w-24 rounded-full bg-[#ead9c6]" />
              <div className="h-8 w-28 rounded-full bg-[#e9c8a6]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
