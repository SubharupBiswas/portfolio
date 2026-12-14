import data from '@/data/portfolio.json';
import type { PortfolioData } from '@/types/portfolio';

// Use the same published snapshot as generateStaticParams and the sitemap.
// Old local editor drafts must never override public links or credentials.
export function usePortfolio(): PortfolioData {
  return data as PortfolioData;
}
