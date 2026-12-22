import type { MetadataRoute } from 'next';
import { getLatestPublishedProjectUpdate } from '@/lib/projects';
import { getBaseUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl();
  const latestUpdate = await getLatestPublishedProjectUpdate();

  return [
    {
      url: baseUrl,
      lastModified: latestUpdate ?? new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
  ];
}
