import type { DashboardStats } from '@/lib/projects';

interface DashboardStatsProps {
  stats: DashboardStats;
}

export function DashboardStatsGrid({ stats }: DashboardStatsProps) {
  const items = [
    {
      label: 'Total Projects',
      value: stats.total,
      note: 'Stored in Neon',
    },
    {
      label: 'Published Projects',
      value: stats.published,
      note: 'Visible publicly',
    },
    {
      label: 'Draft Projects',
      value: stats.draft,
      note: 'Hidden from visitors',
    },
    {
      label: 'Featured Projects',
      value: stats.featured,
      note: 'Highlighted entries',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="clay-card rounded-[26px] p-6">
          <p className="text-sm font-medium text-ink-soft">{item.label}</p>
          <p className="mt-3 font-display text-4xl font-extrabold tabular-nums tracking-tight text-ink-dark">
            {item.value}
          </p>
          <p className="mt-1.5 text-xs text-ink-soft">{item.note}</p>
        </div>
      ))}
    </div>
  );
}
