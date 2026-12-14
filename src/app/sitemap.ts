import type { MetadataRoute } from 'next';
import { projects } from '@/data/portfolio.json';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  // Only canonical HTML pages. The résumé route redirects to a PDF.
  return [
    '/',
    '/projects',
    '/certificates',
    '/skills',
    '/contact',
    ...projects.map((project) => '/projects/' + project.id),
  ].map((path) => ({ url: new URL(path, 'https://subharup.com').href }));
}
