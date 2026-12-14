import { ArrowRight, ArrowUpRight, Award, Code2, FileText, Mail, MapPin } from 'lucide-react';
import { FiGithub, FiLinkedin } from 'react-icons/fi';
import Link from 'next/link';
import Image from 'next/image';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Globe } from '@/components/ui/Globe';
import { ProjectCard } from '@/components/ui/ProjectCard';
import { bio, skills, certificates, projects, socialLinks } from '@/data/portfolio.json';

export default function Home() {
  const [first, last] = bio.name.split(' ');
  return (
    <>
      <Header />
      <main id="main">
        <section className="intro" aria-labelledby="name">
          <div className="section-container intro-inner">
            <div className="intro-copy">
              <h1 id="name">
                {first} <span>{last}</span>
              </h1>
              <p className="role">Full-Stack Software Engineer</p>
              <div className="details">
                <span>
                  <MapPin size={15} /> Kolkata, India
                </span>
                {bio.availableForWork && (
                  <div className="availability">
                    <i />
                    Available for work
                  </div>
                )}
              </div>
              <p className="summary">
                I build web applications and distributed systems, with a focus on networking, security
                and edge computing.
              </p>
              <div className="intro-actions">
                <Link prefetch={false} href="/projects" className="btn-primary">
                  View projects <ArrowRight size={18} />
                </Link>
                <a
                  href={bio.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <FileText size={17} /> Resume <ArrowUpRight size={15} />
                </a>
              </div>
              <div className="social-row">
                <a href={socialLinks[0].url} aria-label="GitHub">
                  <FiGithub size={20} />
                </a>
                <a href={socialLinks[1].url} aria-label="LinkedIn">
                  <FiLinkedin size={20} />
                </a>
                <a href={'mailto:' + bio.email} aria-label="Email">
                  <Mail size={20} />
                </a>
              </div>
            </div>
            <Globe />
          </div>
        </section>
        <section className="section-container work">
          <div className="section-heading">
            <h2>Featured projects</h2>
            <Link prefetch={false} href="/projects">
              View all <span className="hidden sm:inline">projects</span> <ArrowRight size={17} />
            </Link>
          </div>
          <div className="highlights grid md:grid-cols-3 gap-5">
            {projects
              .filter((p) => p.featured)
              .map((p) => (
                <ProjectCard project={p} key={p.id} />
              ))}
          </div>
        </section>
        <section className="section-container profile">
          <div>
            <Image
              src={bio.avatarUrl}
              alt={bio.name}
              width={90}
              height={90}
              loading="eager"
              className="rounded-full"
            />
            <div>
              <h2>About me</h2>
              <p>
                I’m studying computer science and cyber security at Techno Main Salt Lake in Kolkata. I
                graduate in 2027 and I’m open to software engineering roles, internships and
                collaborations.
              </p>
              <Link prefetch={false} href="/contact">
                Get in touch <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>
          <div className="profile-links">
            <Link prefetch={false} href="/skills">
              <Code2 />
              Technical skills <small>{skills.length}</small>
              <ArrowRight size={18} />
            </Link>
            <Link prefetch={false} href="/certificates">
              <Award />
              Certificates <small>{certificates.length}</small>
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
