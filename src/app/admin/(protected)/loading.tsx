import { LoadingState } from '@/components/LoadingState';

export default function AdminLoading() {
  return (
    <div className="space-y-6">
      <div className="h-10 w-48 animate-pulse rounded-full bg-[#e6d3be]" />
      <LoadingState label="Loading admin workspace..." />
    </div>
  );
}
