import { bio, projects, skills, certificates } from '@/data/portfolio.json';

export const pages = [
  { title: 'Home', href: '/' },
  { title: 'Projects', href: '/projects' },
  { title: 'Skills', href: '/skills' },
  { title: 'Certificates', href: '/certificates' },
  { title: 'Contact', href: '/contact' },
];

const entries = [
  ...pages.map((page) => ({ ...page, group: 'Page', terms: '' })),
  { title: 'Resume', href: bio.resumeUrl, group: 'PDF', terms: 'cv download' },
  ...projects.map((p) => ({
    title: p.title,
    href: '/projects/' + p.id,
    group: 'Project',
    terms: [p.category, p.description, ...p.techStack, ...p.keyFeatures].join(' '),
  })),
  {
    title: 'Explore routes from Kolkata',
    href: '/#routes',
    group: 'Demo',
    terms: 'network globe distance latency fiber',
  },
  {
    title: 'Measure response time',
    href: '/projects/pulseping#timing',
    group: 'Demo',
    terms: 'network timing http latency cloudflare',
  },
  ...skills.map((s) => ({
    title: s.name,
    href: '/skills#' + s.id,
    group: 'Skill',
    terms: [s.category, ...s.tags].join(' '),
  })),
  ...certificates.map((c) => ({
    title: c.title,
    href: '/certificates#' + c.id,
    group: 'Certificate',
    terms: c.issuer,
  })),
];

export function searchPortfolio(query: string) {
  const words = query.toLowerCase().trim().split(/\s+/);
  return entries.filter((item) => {
    const text = [item.title, item.group, item.terms].join(' ').toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
