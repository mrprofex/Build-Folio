export function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-2xl clay-orange-panel"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={Math.round(size * 0.52)}
        height={Math.round(size * 0.52)}
        viewBox="0 0 24 24"
        fill="none"
      >
        <rect x="2" y="2" width="9" height="9" rx="3" fill="#FFF9F1" />
        <rect x="13" y="2" width="9" height="9" rx="3" fill="#FFF9F1" fillOpacity="0.72" />
        <rect x="2" y="13" width="9" height="9" rx="3" fill="#FFF9F1" fillOpacity="0.72" />
        <rect x="13" y="13" width="9" height="9" rx="3" fill="#FFF9F1" />
      </svg>
    </span>
  );
}
