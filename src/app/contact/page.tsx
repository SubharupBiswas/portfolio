'use client';

import { ArrowRight, Mail, MessageSquare, Send, Terminal as TerminalIcon } from 'lucide-react';
import { Turnstile } from '@/components/ui/Turnstile';
import { searchPortfolio } from '@/lib/search';
import React, { useRef, useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { usePortfolio } from '@/context/PortfolioContext';
import { useToast } from '@/hooks/useToast';
import { ToastContainer } from '@/components/ui/Toast';
import { cn } from '@/lib/utils';

interface FormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

function validate(data: FormData): FormErrors {
  const errors: FormErrors = {};
  if (!data.name.trim()) errors.name = 'Name is required';
  if (!data.email.trim()) {
    errors.email = 'Email is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Please enter a valid email';
  }
  if (!data.subject.trim()) errors.subject = 'Subject is required';
  if (!data.message.trim()) errors.message = 'Message is required';
  else if (data.message.trim().length < 15) errors.message = 'Message must be at least 15 characters';
  return errors;
}

export default function ContactPage() {
  const { bio, skills, projects, certificates } = usePortfolio();
  const { toasts, toast, dismiss } = useToast();
  const [form, setForm] = useState<FormData>({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState<FormErrors>({});
  const [sending, setSending] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string>('');
  const [started, setStarted] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Terminal state
  const [history, setHistory] = useState<Array<{ cmd: string; output: React.ReactNode }>>([
    {
      cmd: 'welcome',
      output: (
        <div className="text-zinc-400 space-y-1">
          <p className="text-sky-400 font-bold">Subharup’s portfolio terminal</p>
          <p>
            Type <span className="text-amber-400 font-semibold">help</span> or{' '}
            <span className="text-sky-400 font-semibold">ask &lt;keywords&gt;</span> to search locally.
          </p>
        </div>
      ),
    },
  ]);
  const [inputVal, setInputVal] = useState('');
  const terminalEndRef = useRef<HTMLDivElement>(null);

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = inputVal.trim();
    if (!raw) return;
    const cmd = raw.toLowerCase();
    setInputVal('');

    let output: React.ReactNode = null;

    if (cmd === 'clear') {
      setHistory([]);
      return;
    } else if (cmd === 'help') {
      output = (
        <div className="text-zinc-300 space-y-1">
          <p className="text-sky-300 font-semibold mb-1">Available Commands:</p>
          <p>
            <span className="text-amber-400 font-mono w-28 inline-block">ai &lt;query&gt;</span> Search
            the portfolio
          </p>
          <p>
            <span className="text-amber-400 font-mono w-28 inline-block">ask &lt;prompt&gt;</span> Find
            skills, certificates and work
          </p>
          <p>
            <span className="text-amber-400 font-mono w-28 inline-block">about</span> Print bio &amp;
            background
          </p>
          <p>
            <span className="text-amber-400 font-mono w-28 inline-block">skills</span> List core
            technical skills
          </p>
          <p>
            <span className="text-amber-400 font-mono w-28 inline-block">projects</span> List featured
            projects
          </p>
          <p>
            <span className="text-amber-400 font-mono w-28 inline-block">certs</span> List verified
            certifications
          </p>
          <p>
            <span className="text-amber-400 font-mono w-28 inline-block">resume</span> Open / download
            verified resume PDF
          </p>
          <p>
            <span className="text-amber-400 font-mono w-28 inline-block">contact</span> Display contact
            email
          </p>
          <p>
            <span className="text-amber-400 font-mono w-28 inline-block">clear</span> Clear terminal
            screen
          </p>
          <p>
            <span className="text-amber-400 font-mono w-28 inline-block">whoami</span> Display user
            session info
          </p>
        </div>
      );
    } else if (cmd.startsWith('ai ') || cmd.startsWith('ask ')) {
      const query = raw.substring(raw.indexOf(' ') + 1);
      const words = query.toLowerCase().match(/[a-z0-9.#+-]+/g) ?? [];
      const terms = words.filter(
        (word) =>
          ![
            'a',
            'about',
            'the',
            'me',
            'you',
            'do',
            'tell',
            'what',
            'does',
            'is',
            'use',
            'with',
            'subharup',
            'which',
            'in',
            'has',
            'his',
            'are',
          ].includes(word),
      );
      const matches = searchPortfolio(terms.join(' ')).slice(0, 6);
      output = matches.length ? (
        <ul className="space-y-2 text-sky-300">
          {matches.map((item) => (
            <li key={item.href}>
              <a href={item.href} className="underline">
                {item.title}
              </a>{' '}
              · {item.group}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-zinc-300">No match. Try “ask TypeScript” or “ask CCNA”.</p>
      );
    } else if (cmd === 'about' || cmd === 'cat bio.txt') {
      output = <p className="text-zinc-300">{bio.description}</p>;
    } else if (cmd === 'skills' || cmd === 'ls skills') {
      output = (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {skills.map((s) => (
            <span
              key={s.id}
              className="text-sky-300 bg-sky-950/60 border border-sky-500/30 px-2 py-0.5 rounded text-[11px] font-mono"
            >
              {s.name} ({s.level}/5)
            </span>
          ))}
        </div>
      );
    } else if (cmd === 'projects' || cmd === 'ls projects') {
      output = (
        <div className="space-y-1">
          {projects.map((p) => (
            <p key={p.id} className="text-zinc-300 text-xs">
              <span className="text-sky-400 font-bold">{p.title}</span> — {p.tagline || p.category}
            </p>
          ))}
        </div>
      );
    } else if (cmd === 'certs' || cmd === 'ls certs') {
      output = (
        <div className="space-y-1">
          {certificates.map((c) => (
            <p key={c.id} className="text-zinc-300 text-xs">
              <span className="text-sky-400 font-bold">{c.title}</span> ({c.issuer})
            </p>
          ))}
        </div>
      );
    } else if (cmd === 'resume' || cmd === 'cv') {
      output = (
        <div className="space-y-1">
          <p className="text-sky-300 font-semibold">Opening Subharup Biswas Resume...</p>
          <p className="text-zinc-300 text-xs">
            Direct Link:{' '}
            <a
              href="/Profile.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-400 underline font-mono"
            >
              /Profile.pdf (View / Download)
            </a>
          </p>
        </div>
      );
      if (typeof window !== 'undefined') {
        window.open('/Profile.pdf', '_blank');
      }
    } else if (cmd === 'contact' || cmd === 'email') {
      output = <p className="text-sky-400 font-mono">Email: {bio.email}</p>;
    } else if (cmd === 'whoami') {
      output = <p className="text-sky-300 font-mono">guest@subharup.com (Permission: Read-Only)</p>;
    } else if (cmd.startsWith('sudo')) {
      output = <p className="text-red-400 font-mono">sudo: Permission denied. Nice try!</p>;
    } else {
      output = (
        <p className="text-red-400">
          Command not found: &apos;{raw}&apos;. Type{' '}
          <span className="text-amber-400 font-mono">help</span> or{' '}
          <span className="text-sky-400 font-mono">ai &lt;query&gt;</span>.
        </p>
      );
    }

    setHistory((prev) => [...prev.slice(-39), { cmd: raw, output }]);
    setTimeout(() => terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((err) => ({ ...err, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validate(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    if (!turnstileToken || sending) return;
    setSending(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, turnstileToken }),
        signal: AbortSignal.timeout(22000),
      });
      if (!response.ok || (await response.json()).success !== true) throw new Error();
      toast({
        message: 'Message sent',
        description: 'Thanks for getting in touch.',
        variant: 'success',
      });
      setForm({ name: '', email: '', subject: '', message: '' });
      setErrors({});
    } catch {
      toast({
        message: 'Delivery could not be confirmed',
        description: 'Your draft is still here. Try again or email ' + bio.email + '.',
        variant: 'error',
        duration: 8000,
      });
    } finally {
      setSending(false);
      setTurnstileToken('');
      setAttempt((n) => n + 1);
    }
  };

  const inputClass = (field: keyof FormErrors) =>
    cn(
      'w-full px-4 py-3 rounded-xl bg-slate-100 dark:bg-zinc-800/80 border text-slate-900 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500 text-sm focus:outline-none transition-all duration-200',
      errors[field]
        ? 'border-red-500/60 focus:border-red-500'
        : 'border-slate-200 dark:border-zinc-700/60 focus:border-sky-500',
    );

  return (
    <>
      <Header />
      <main id="main" className="flex-1 pt-28 pb-20 bg-slate-50 dark:bg-zinc-950">
        <div className="section-container">
          {/* Header */}
          <div>
            <div className="flex flex-col gap-2 mb-12">
              <h1 className="section-title">Get in touch</h1>
              <p className="section-subtitle">
                Have a role or project in mind? Send me a message or try the terminal to explore my work.
              </p>
            </div>
          </div>

          {/* Two Column Layout */}
          <div className="grid lg:grid-cols-2 gap-10 items-start *:min-w-0">
            {/* Left Column: Form */}
            <div>
              <div className="card-base p-6 sm:p-8">
                <div className="flex items-center gap-2 mb-6">
                  <MessageSquare className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                  <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">Send a Message</h2>
                </div>

                <form
                  action="/api/contact"
                  method="post"
                  onFocus={() => setStarted(true)}
                  onSubmit={handleSubmit}
                  noValidate
                  className="flex flex-col gap-4"
                >
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="text-sm font-medium text-slate-600 dark:text-zinc-400 mb-1.5 block"
                      >
                        Your Name *
                      </label>
                      <input
                        id="contact-name"
                        autoComplete="name"
                        required
                        disabled={sending}
                        maxLength={100}
                        aria-invalid={!!errors.name}
                        aria-describedby={errors.name ? 'error-name' : undefined}
                        name="name"
                        type="text"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="John Doe"
                        className={inputClass('name')}
                      />
                      {errors.name && (
                        <p id="error-name" role="alert" className="text-xs text-red-500 mt-1">
                          {errors.name}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="text-sm font-medium text-slate-600 dark:text-zinc-400 mb-1.5 block"
                      >
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        autoComplete="email"
                        required
                        disabled={sending}
                        maxLength={254}
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? 'error-email' : undefined}
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="john@example.com"
                        className={inputClass('email')}
                      />
                      {errors.email && (
                        <p id="error-email" role="alert" className="text-xs text-red-500 mt-1">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="text-sm font-medium text-slate-600 dark:text-zinc-400 mb-1.5 block"
                    >
                      Subject *
                    </label>
                    <input
                      id="contact-subject"
                      required
                      disabled={sending}
                      maxLength={160}
                      aria-invalid={!!errors.subject}
                      aria-describedby={errors.subject ? 'error-subject' : undefined}
                      name="subject"
                      type="text"
                      value={form.subject}
                      onChange={handleChange}
                      placeholder="Engineering opportunity"
                      className={inputClass('subject')}
                    />
                    {errors.subject && (
                      <p id="error-subject" role="alert" className="text-xs text-red-500 mt-1">
                        {errors.subject}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="text-sm font-medium text-slate-600 dark:text-zinc-400 mb-1.5 block"
                    >
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      disabled={sending}
                      maxLength={4000}
                      aria-invalid={!!errors.message}
                      aria-describedby={errors.message ? 'error-message' : undefined}
                      name="message"
                      rows={5}
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Tell me about your project or idea..."
                      className={cn(inputClass('message'), 'resize-none')}
                    />
                    {errors.message && (
                      <p id="error-message" role="alert" className="text-xs text-red-500 mt-1">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  {started && <Turnstile key={attempt} onToken={setTurnstileToken} />}

                  <button
                    type="submit"
                    disabled={sending || (started && !turnstileToken)}

                    className="btn-primary w-full justify-center disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {sending ? (
                      <>
                        <span className="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        {!started || turnstileToken ? 'Send message' : 'Waiting for verification'}
                      </>
                    )}
                  </button>
                </form>
                <p className="mt-4 text-xs text-(--text-sub)">
                  Cloudflare Turnstile protects this form.{' '}
                  <a className="underline" href="https://www.cloudflare.com/privacypolicy/">
                    Privacy
                  </a>{' '}
                  ·{' '}
                  <a className="underline" href="https://www.cloudflare.com/website-terms/">
                    Terms
                  </a>
                </p>
              </div>
            </div>

            {/* Right Column: Terminal Emulator */}
            <div>
              <div className="card-base overflow-hidden border-slate-300 dark:border-zinc-800 bg-zinc-950! font-mono">
                {/* Terminal window header */}
                <div className="flex items-center justify-between px-4 py-3 bg-zinc-900 border-b border-zinc-800">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-red-500/80" />
                    <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
                    <span className="w-3 h-3 rounded-full bg-green-500/80" />
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-semibold">
                    <TerminalIcon className="w-3.5 h-3.5 text-sky-400" />
                    <span>subharup@terminal:~</span>
                  </div>
                  <span className="text-[10px] text-zinc-400">zsh</span>
                </div>

                {/* Terminal output window */}
                <div className="p-4 sm:p-6 min-h-[170px] sm:min-h-[280px] max-h-[460px] overflow-y-auto space-y-4 text-xs">
                  {history.map((h, i) => (
                    <div key={i} className="space-y-1.5 wrap-anywhere">
                      <div className="flex flex-wrap items-center gap-2 text-zinc-400">
                        <span className="text-sky-400">subharup@portfolio</span>
                        <span className="text-zinc-600">:</span>
                        <span className="text-cyan-400">~</span>
                        <span className="text-zinc-400">$</span>
                        <span className="text-zinc-100 font-bold">{h.cmd}</span>
                      </div>
                      <div className="pl-4">{h.output}</div>
                    </div>
                  ))}
                  <div ref={terminalEndRef} />
                </div>

                {/* Input prompt */}
                <form
                  onSubmit={handleCommand}
                  className="flex items-center gap-2 px-4 py-3 bg-zinc-900/90 border-t border-zinc-800"
                >
                  <span className="text-sky-400 text-xs">$</span>
                  <input
                    type="text"
                    aria-label="Terminal command"
                    maxLength={160}
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    placeholder="Type 'help' or 'ask React'..."
                    className="flex-1 min-w-0 bg-transparent text-xs text-zinc-100 placeholder-zinc-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="text-xs text-sky-400 hover:text-sky-300 font-bold px-2 py-1 cursor-pointer"
                  >
                    RUN
                  </button>
                </form>
              </div>

              {/* Direct email info card */}
              <div className="card-base p-5 mt-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/20 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-mono text-slate-500 dark:text-zinc-500">Direct Email</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-zinc-200">
                      {bio.email}
                    </p>
                  </div>
                </div>
                <a href={`mailto:${bio.email}`} className="btn-secondary text-xs px-4 py-2">
                  Compose <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <ToastContainer toasts={toasts} onDismiss={dismiss} />
    </>
  );
}
