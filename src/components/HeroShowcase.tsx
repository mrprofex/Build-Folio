import { ArrowUpRight, Globe, Layers, Sparkles } from 'lucide-react';

/**
 * Decorative Claymorphism trio inspired by rounded tactile product cards,
 * rendered strictly in Buildfolio's warm cream and orange palette.
 * Contains no fake project entries or mock database records.
 */
export function HeroShowcase() {
  return (
    <div
      className="relative mx-auto w-full max-w-[560px] select-none py-4"
      aria-hidden="true"
    >
      {/* Subtle clay ambient backdrop rings */}
      <div className="pointer-events-none absolute -left-4 top-8 h-28 w-28 rounded-full bg-[#f28c38]/15 blur-2xl" />
      <div className="pointer-events-none absolute -right-4 bottom-8 h-36 w-36 rounded-full bg-[#d96b24]/15 blur-2xl" />

      <div className="grid grid-cols-12 items-end gap-3 sm:gap-4">
        {/* Left clay tile */}
        <div className="clay-card clay-float col-span-4 overflow-hidden rounded-[26px] pb-3.5">
          <div className="clay-orange-panel rounded-b-[24px] px-3 pb-5 pt-4 text-white">
            <Globe className="h-4 w-4 opacity-90" />
            <div className="mt-3 h-2 w-12 rounded-full bg-white/80" />
            <div className="mt-1.5 h-1.5 w-8 rounded-full bg-white/45" />
          </div>
          <div className="space-y-2.5 px-3 pt-3">
            <div className="clay-soft rounded-2xl p-2.5">
              <div className="h-1.5 w-10 rounded-full bg-[#d96b24]/35" />
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#927f6d]/25" />
            </div>
            <div className="clay-button flex h-7 items-center justify-center rounded-full">
              <span className="text-[10px] font-semibold tracking-wide text-white">
                Visit
              </span>
            </div>
          </div>
        </div>

        {/* Center featured clay tile */}
        <div className="clay-card col-span-4 -translate-y-4 overflow-hidden rounded-[28px] pb-4">
          <div className="clay-orange-panel flex flex-col items-center rounded-b-[28px] px-3 pb-6 pt-5 text-white">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#fff9f1] text-[#d96b24] shadow-md">
              <Layers className="h-5 w-5" />
            </span>
            <span className="mt-3 font-display text-sm font-bold tracking-tight">
              Buildfolio
            </span>
            <span className="mt-0.5 text-[10px] text-white/85">Live Hub</span>
          </div>
          <div className="space-y-2.5 px-3 pt-3.5">
            <div className="clay-soft flex items-center justify-between rounded-2xl px-2.5 py-2">
              <span className="h-2 w-10 rounded-full bg-[#49382c]/20" />
              <ArrowUpRight className="h-3.5 w-3.5 text-[#d96b24]" />
            </div>
            <div className="clay-soft flex items-center justify-between rounded-2xl px-2.5 py-2">
              <span className="h-2 w-12 rounded-full bg-[#49382c]/18" />
              <ArrowUpRight className="h-3.5 w-3.5 text-[#d96b24]" />
            </div>
            <div className="clay-button flex h-8 items-center justify-center rounded-full">
              <span className="text-[10px] font-semibold tracking-wide text-white">
                One Click
              </span>
            </div>
          </div>
        </div>

        {/* Right clay tile */}
        <div className="clay-card clay-float-delayed col-span-4 overflow-hidden rounded-[26px] pb-3.5">
          <div className="clay-orange-panel rounded-b-[24px] px-3 pb-5 pt-4 text-white">
            <Sparkles className="h-4 w-4 opacity-90" />
            <div className="mt-3 h-2 w-11 rounded-full bg-white/80" />
            <div className="mt-1.5 h-1.5 w-7 rounded-full bg-white/45" />
          </div>
          <div className="space-y-2.5 px-3 pt-3">
            <div className="clay-soft rounded-2xl p-2.5">
              <div className="h-1.5 w-9 rounded-full bg-[#f28c38]/40" />
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#927f6d]/25" />
            </div>
            <div className="clay-button-secondary flex h-7 items-center justify-center rounded-full">
              <span className="text-[10px] font-semibold text-[#49382c]">
                Curated
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
