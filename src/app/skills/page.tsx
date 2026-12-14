'use client';

import { Code2, Search } from 'lucide-react';
import React, { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SkillChip } from '@/components/ui/SkillChip';
import { usePortfolio } from '@/context/PortfolioContext';

const SKILL_CATEGORIES = [
  'All',
  'Web Development',
  'Systems & Infrastructure',
  'Cybersecurity',
] as const;

export default function SkillsPage() {
  const { skills } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [search, setSearch] = useState('');

  React.useEffect(() => {
    function followHash() {
      const id = window.location.hash.slice(1);
      if (!id) return;
      setSelectedCategory('All');
      setSearch('');
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'center' }));
    }
    followHash();
    window.addEventListener('hashchange', followHash);
    return () => window.removeEventListener('hashchange', followHash);
  }, []);

  const filteredSkills = skills.filter((s) => {
    const catMatch =
      selectedCategory === 'All' ||
      s.category === selectedCategory ||
      (selectedCategory === 'Web Development' && s.category === 'Web Dev');

    const searchMatch =
      !search ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));

    return catMatch && searchMatch;
  });

  return (
    <>
      <Header />
      <main id="main" className="flex-1 pt-28 pb-20 bg-slate-50 dark:bg-zinc-950">
        <div className="section-container">
          {/* Header */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
              <div>
                <h1 className="section-title">Technical skills</h1>
                <p className="section-subtitle">
                  Core competencies across full-stack engineering, distributed systems, network
                  architectures, and cloud infrastructure.
                </p>
              </div>
            </div>
          </div>

          {/* Controls: Search + Category Filter Bar */}
          <div>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 pb-6 border-b border-slate-200 dark:border-zinc-800">
              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
                {SKILL_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    aria-pressed={selectedCategory === cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-sky-600 text-white border border-sky-600 shadow-xs'
                        : 'bg-slate-100 dark:bg-zinc-800/80 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700/60 hover:bg-slate-200 dark:hover:bg-zinc-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Search Bar */}
              <div className="relative min-w-[240px]">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
                <input
                  type="search"
                  aria-label="Filter skills"
                  placeholder="Filter by skill or tag..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500 text-xs focus:border-sky-500 focus:outline-none transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Skills Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {filteredSkills.map((skill) => (
              <SkillChip key={`${skill.id}-${skill.name}`} skill={skill} />
            ))}
          </div>

          {filteredSkills.length === 0 && (
            <div className="text-center py-16 card-base p-8">
              <Code2 className="w-8 h-8 text-slate-400 dark:text-zinc-600 mx-auto mb-3" />
              <p className="text-slate-700 dark:text-zinc-300 font-semibold text-sm">No skills found</p>
              <p className="text-xs text-slate-500 dark:text-zinc-500 mt-1">
                Try adjusting your filter or search query.
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
