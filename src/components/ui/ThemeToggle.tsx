'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

export function ThemeToggle() {
  const { setTheme } = useTheme();
  return (
    <button
      className="nav-icon"
      aria-label="Toggle theme"
      title="Toggle theme"
      onClick={() => setTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark')}
    >
      <Sun size={19} className="hidden dark:block" />
      <Moon size={19} className="dark:hidden" />
    </button>
  );
}
