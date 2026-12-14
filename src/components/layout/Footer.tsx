import { ArrowUp, Award, Mail } from 'lucide-react';
import { FiGithub, FiLinkedin, FiTwitter } from 'react-icons/fi';
import { bio, socialLinks } from '@/data/portfolio.json';

const icons = { Github: FiGithub, Linkedin: FiLinkedin, Twitter: FiTwitter, Mail, Award };

export function Footer() {
  return (
    <footer className="mt-auto border-t border-(--border-color) text-sm text-(--text-sub)">
      <div className="section-container flex items-center justify-between flex-wrap gap-3 py-7">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <p>
            © {new Date().getFullYear()} {bio.name}
          </p>
          <a href={bio.resumeUrl} className="hover:underline">
            Resume PDF
          </a>
        </div>
        <div className="flex items-center gap-1">
          {socialLinks.map((link) => {
            const Icon = icons[link.icon as keyof typeof icons];
            return (
              <a key={link.platform} aria-label={link.platform} className="nav-icon" href={link.url}>
                {Icon ? <Icon size={17} /> : link.platform}
              </a>
            );
          })}
          <a className="nav-icon" href="#main" aria-label="Back to top">
            <ArrowUp size={18} />
          </a>
        </div>
      </div>
    </footer>
  );
}
