import { NextResponse } from 'next/server';
import { getPublishedProjects } from '@/lib/projects';

export const dynamic = 'force-dynamic';

export async function GET() {
  const result = await getPublishedProjects();

  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  return NextResponse.json({
    projects: result.projects,
    configured: result.configured,
  });
}
