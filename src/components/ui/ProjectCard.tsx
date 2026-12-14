import Link from 'next/link';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { FiGithub } from 'react-icons/fi';

const summaries: Record<string, string> = {
  'rupeecheck-ai':
    'A USD/INR tracker with exchange rate forecasts and alerts running on Cloudflare Workers.',
  'cidr-subnet-calculator':
    'An IPv4 calculator that shows subnet masks and usable host ranges entirely in the browser.',
  pulseping: 'An uptime monitor that checks services from multiple regions and sends webhook alerts.',
};

function ProjectArt({ id }: { id: string }) {
  const rate = id === 'rupeecheck-ai';
  const subnet = id === 'cidr-subnet-calculator';
  const ping = id === 'pulseping';
  const series = [
    118, 108, 111, 95, 99, 89, 102, 94, 82, 92, 74, 79, 68, 72, 64, 50, 58, 47, 52, 39, 44, 28, 33, 24,
    22, 13,
  ];
  return (
    <svg
      viewBox="0 0 400 168"
      className={'cover ' + id}
      role="img"
      aria-label="Project illustration with example data"
    >
      <defs>
        <pattern id={id + '-grid'} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="currentColor" opacity=".24" />
        </pattern>
      </defs>
      <path fill={'url(#' + id + '-grid)'} d="M0 0H400V168H0Z" />
      {rate ? (
        <>
          <g transform="translate(3 27)">
            {series.map((y, i) => {
              const x = i * 16;
              const down = y > series[i - 1];
              return (
                <path
                  key={i}
                  stroke={down ? '#fe8a91' : 'currentColor'}
                  opacity=".75"
                  d={`M${x} ${y - 15}v30m-3 -23h6v16h-6Z`}
                  fill={down ? '#fe8a91' : 'currentColor'}
                />
              );
            })}
          </g>
          <text x="34" y="63" fontWeight="600" fontSize="28" fill="#efffff">
            USD / INR
          </text>
        </>
      ) : subnet ? (
        <>
          <g stroke="currentColor" fill="none" strokeWidth="1.6">
            <path d="M200 56V85M70 121V85H330V121M200 85V121" />
            {[70, 200, 330].map((x) => (
              <g key={x} transform={`translate(${x},124)`}>
                <rect x="-22" y="-12" width="44" height="24" rx="5" fill="#102954" />
                <path d="M-12 0h4m5 0h4m5 0h4" strokeWidth="4" />
              </g>
            ))}
            <rect x="119" y="24" width="162" height="39" rx="7" fill="#102954" />
          </g>
          <text x="200" y="50" textAnchor="middle" fontFamily="monospace" fontSize="18" fill="#effaff">
            192.168.1.0/24
          </text>
        </>
      ) : ping ? (
        <>
          {Array.from({ length: 39 }, (_, i) => (
            <rect
              key={i}
              x={i * 11 - 10}
              y="28"
              width="7"
              height="112"
              rx="3"
              fill="currentColor"
              opacity={0.04 + 0.08 * Math.sin(i) ** 2}
            />
          ))}
          <path
            d="M0 87H67L85 70L99 94L111 86H142L157 106L182 21L207 146L231 58L245 86H274L294 74L312 87H400"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <circle cx="312" cy="87" r="5" fill="white" />
        </>
      ) : (
        <text
          x="200"
          y="103"
          textAnchor="middle"
          fontSize="58"
          fontFamily="monospace"
          fill="currentColor"
        >
          01:30:00
        </text>
      )}
    </svg>
  );
}

type CardProject = {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  liveUrl?: string;
  githubUrl?: string;
};

export function ProjectCard({
  project: p,
  heading: Heading = 'h3',
}: {
  project: CardProject;
  heading?: 'h2' | 'h3';
}) {
  return (
    <article className="project">
      <Link prefetch={false} href={'/projects/' + p.id}>
        <ProjectArt id={p.id} />
        <Heading className="project-title">
          {p.title}
          <ArrowUpRight size={20} />
        </Heading>
        <p>{summaries[p.id] || p.description}</p>
      </Link>
      <div className="project-stack">{p.techStack.slice(0, 3).join(' · ')}</div>
      <div className="project-links">
        {p.githubUrl && (
          <a href={p.githubUrl} target="_blank" rel="noopener noreferrer">
            <FiGithub /> Source
          </a>
        )}
        {p.liveUrl && (
          <a href={p.liveUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={14} /> Live demo
          </a>
        )}
        <Link prefetch={false} href={'/projects/' + p.id}>
          Case study <ArrowUpRight size={15} />
        </Link>
      </div>
    </article>
  );
}
