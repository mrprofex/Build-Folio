import type { MetadataRoute } from 'next';
import { getPublishedProjects } from '@/lib/projects';
import { getBaseUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl();
  const { projects } = await getPublishedProjects();

  const latestUpdate = projects.reduce<Date | undefined>((latest, project) => {
    if (!latest || project.updatedAt > latest) return project.updatedAt;
    return latest;
  }, undefined);

  return [
    {
      url: baseUrl,
      lastModified: latestUpdate ?? new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
  ];
}
