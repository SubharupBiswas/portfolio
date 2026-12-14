'use client';

import { ArrowUpRight, Menu, Search, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { pages, searchPortfolio } from '@/lib/search';

export function Header() {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const results = searchPortfolio(query);

  function openSearch() {
    setExpanded(false);
    setQuery('');
    setIndex(0);
    dialog.current?.showModal();
    input.current?.focus();
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        if (document.querySelector('dialog[open]') && !dialog.current?.open) return;
        event.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else openSearch();
      }
      if (event.key === 'Escape' && expanded) {
        setExpanded(false);
        menu.current?.focus();
      }
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [expanded]);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header
        className="masthead"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(false);
        }}
      >
        <div className="section-container flex items-center justify-between">
          <Link prefetch={false} href="/" className="wordmark" onClick={() => setExpanded(false)}>
            <svg width="36" height="34" viewBox="0 0 36 34" fill="none" aria-hidden>
              <path
                d="M11 9 3 17l8 8M25 9l8 8-8 8M22 3l-8 28"
                stroke="currentColor"
                strokeWidth="3.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>
              subharup<span className="accent">.com</span>
            </span>
          </Link>
          <nav id="navigation" aria-label="Main" className={expanded ? 'links expanded' : 'links'}>
            {pages.map(({ title, href }) => (
              <Link
                prefetch={false}
                key={href}
                href={href}
                onClick={() => setExpanded(false)}
                aria-current={path === href || path.startsWith(href + '/') ? 'page' : undefined}
              >
                {title}
              </Link>
            ))}
            <a className="lg:hidden" href="/Profile.pdf">
              Resume PDF <ArrowUpRight size={16} />
            </a>
          </nav>
          <div className="flex items-center gap-0.5 sm:gap-2">
            <button
              className="nav-icon quick-find"
              onClick={openSearch}
              aria-label="Search portfolio"
              aria-keyshortcuts="Meta+k Control+k"
            >
              <Search size={17} />
              <kbd>⌘ K</kbd>
            </button>
            <ThemeToggle />
            <button
              ref={menu}
              className="nav-icon lg:hidden!"
              aria-controls="navigation"
              aria-expanded={expanded}
              aria-label={expanded ? 'Close menu' : 'Open menu'}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>
      <dialog
        ref={dialog}
        className="finder"
        aria-label="Search portfolio"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className="flex items-center gap-3 border-b border-(--border-color) p-3 pl-5">
          <Search size={20} className="accent" />
          <input
            ref={input}
            aria-label="Search portfolio"
            className="min-w-0 flex-1 outline-none!"
            placeholder="Search projects, skills, certificates…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
              dialog.current?.querySelector('ol')?.scrollTo(0, 0);
            }}
            role="combobox"
            aria-expanded="true"
            aria-controls="matches"
            aria-autocomplete="list"
            aria-activedescendant={results.length ? 'match-' + index : undefined}
            onKeyDown={(e) => {
              if (!results.length) return;
              if (e.key === 'Enter') document.getElementById('match-' + index)?.click();
              if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
              e.preventDefault();
              const next = (index + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
              setIndex(next);
              document
                .getElementById('match-' + next)
                ?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
            }}
          />
          <button aria-label="Close search" className="nav-icon" onClick={() => dialog.current?.close()}>
            <X size={19} />
          </button>
        </div>
        <ol id="matches" role="listbox" aria-label="Results">
          {results.map((item, i) => (
            <li key={item.href} role="presentation">
              <a
                id={'match-' + i}
                role="option"
                aria-selected={i === index}
                tabIndex={-1}
                onPointerMove={() => setIndex(i)}
                href={item.href}
                onClick={() => dialog.current?.close()}
              >
                {item.title}
                <small>{item.group}</small>
              </a>
            </li>
          ))}
        </ol>
        {!results.length && (
          <p role="status" className="p-6">
            No matches. Try a project name or technology.
          </p>
        )}
      </dialog>
    </>
  );
}
